// lib/db.js
import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'nextDemo.sqlite');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const database = new sqlite3.Database(dbPath);
let initPromise = null;

function runQuery(sql, params = []) {
    const normalizedSql = sql.trim().toLowerCase();
    const isSelectQuery = normalizedSql.startsWith('select') || normalizedSql.startsWith('pragma');

    return new Promise((resolve, reject) => {
        if (isSelectQuery) {
            database.all(sql, params, (error, rows) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(rows);
            });
            return;
        }

        database.run(sql, params, function onRun(error) {
            if (error) {
                reject(error);
                return;
            }

            resolve({
                affectedRows: this.changes,
                insertId: this.lastID,
                changes: this.changes
            });
        });
    });
}

async function initializeDatabase() {
    await runQuery(`
        CREATE TABLE IF NOT EXISTS tableList (
            table_id INTEGER PRIMARY KEY AUTOINCREMENT,
            table_name TEXT NOT NULL,
            create_time TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
        )
    `);

    await runQuery(`
        CREATE TABLE IF NOT EXISTS taskList (
            task_id INTEGER PRIMARY KEY AUTOINCREMENT,
            table_id INTEGER NOT NULL,
            task_content TEXT NOT NULL,
            deadline TEXT,
            task_status TEXT NOT NULL DEFAULT 'pending',
            FOREIGN KEY (table_id) REFERENCES tableList(table_id)
        )
    `);

    const tableRows = await runQuery('SELECT table_id FROM tableList ORDER BY table_id ASC');

    if (tableRows.length === 0) {
        await runQuery(
            `INSERT INTO tableList (table_name, create_time) VALUES
            ('默认任务清单', datetime('now', 'localtime')),
            ('工作任务', datetime('now', 'localtime'))`
        );
    }

    const taskRows = await runQuery('SELECT task_id FROM taskList LIMIT 1');
    const seededTableRows = await runQuery('SELECT table_id FROM tableList ORDER BY table_id ASC');

    if (taskRows.length === 0 && seededTableRows.length > 0) {
        const firstTableId = seededTableRows[0].table_id;
        const secondTableId = seededTableRows[1] ? seededTableRows[1].table_id : firstTableId;

        await runQuery(
            `INSERT INTO taskList (table_id, task_content, deadline, task_status) VALUES
            (?, '学习 Next.js 路由', date('now', '+7 day'), 'pending'),
            (?, '完成 Todo 页面联调', date('now', '+3 day'), 'pending')`,
            [firstTableId, secondTableId]
        );
    }
}

async function ensureInitialized() {
    if (!initPromise) {
        initPromise = initializeDatabase().catch((error) => {
            initPromise = null;
            throw error;
        });
    }

    await initPromise;
}

const pool = {
    async getConnection() {
        return {
            async execute(sql, params = []) {
                await ensureInitialized();
                const result = await runQuery(sql, params);
                return [result, []];
            },
            release() {
                // sqlite3 单连接模式下无需显式释放
            }
        };
    }
};

export default pool;