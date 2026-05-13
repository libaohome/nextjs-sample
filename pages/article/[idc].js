import React from 'react';  
import { useRouter } from 'next/router';  
  
export default function Post() {  
  const router = useRouter();  
  console.log(router);
  const { idc } = router.query;  
  
  return <div>Post ID: {idc} &nbsp;</div>;  
}