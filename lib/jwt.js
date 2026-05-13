const secretKey = process.env.JWT_SECRET || 'nextjs-sample-jwt-secret-key';

// Keep this aligned with pages/api/login.js jwt.sign options.
export const JWT_EXPIRES_IN = '1h';

export default secretKey;
