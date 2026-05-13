function IndexPage({ existingProp, newPropFromServer }) {
    return (
      <div>
        <p>Existing Prop: {existingProp}</p>
        <p>New Prop from Server: {newPropFromServer}</p>
      </div>
    );
  }
  IndexPage.defaultProps = {
    existingProp: 'This is an existing prop'
  };
  export async function getServerSideProps() {
    console.log("开始执行getServerSideProps");
    setTimeout(() => {
        console.log("宏任务中的代码");
    }, 0);
    console.log("继续执行getServerSideProps");

    const newPropFromServer = 'This is a new prop from the server';
    return {
      props: {
        newPropFromServer
      }
    };
  }
  export default IndexPage;
  