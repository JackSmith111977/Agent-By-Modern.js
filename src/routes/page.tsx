import { Helmet } from '@modern-js/runtime/head';
import './index.css';
import { post as chatWithAi } from '@api/chat';
import { useEffect, useState } from 'react';

export default function Home() {
  const [data, setData] = useState('');

  useEffect(() => {
    chatWithAi({ data: { message: '你好' } }).then(res => {
      if (res.success) {
        setData(res.reply);
      } else {
        setData(`出错了：${res.reply}`);
      }
    });
  }, []);

  return (
    <div>
      <Helmet>
        <title>Home</title>
      </Helmet>
      <div>{data}</div>
    </div>
  );
}
