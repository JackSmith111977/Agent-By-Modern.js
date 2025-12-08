import { Helmet } from '@modern-js/runtime/head';
import './index.css';
import { post } from '@api/hello';
import { useEffect, useState } from 'react';

export default function Home() {
  const [data, setData] = useState('');

  useEffect(() => {
    post().then(res => {
      setData(res.message);
    });
  });

  return (
    <div>
      <Helmet>
        <title>Home</title>
      </Helmet>
      <div>{data}</div>
    </div>
  );
}
