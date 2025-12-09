import { Helmet } from '@modern-js/runtime/head';
import './index.css';
import { AgentForm } from '@/component/AgentForm';
import { post as chatWithAi } from '@api/chat';
import { useEffect, useState } from 'react';
import homeStyles from './Home.module.css';

export default function Home() {
  const [data, setData] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    chatWithAi({ data: { message: '你好' } }).then(res => {
      if (res.success) {
        setData(res.reply);
      } else {
        setData(`出错了：${res.reply}`);
      }
    });
  }, []);

  const handleSubmit = async (message: string) => {
    setIsLoading(true);

    try {
      const res = await chatWithAi({ data: { message: message } });

      if (res.success) {
        setData(res.reply);
      } else {
        setData(`出错了：${res.reply}`);
      }
    } catch (e) {
      setData(`出错了：${e}`);
      console.log(e);
    } finally {
      setIsLoading(false);
      setMessage('');
    }
  };

  return (
    <div className={homeStyles.pageContainer}>
      <Helmet>
        <title>My AI Assistant</title>
      </Helmet>

      {/* 中间限制区域 */}
      <div className={homeStyles.contentWrapper}>
        {!data ? (
          <div>
            <h1 className={homeStyles.welcomeTitle}>你好~喵</h1>
            <h2 className={homeStyles.welcomeSubtitle}>今天我能帮你做些什么</h2>
          </div>
        ) : (
          <div className={homeStyles.aiResponse}>{data}</div>
        )}
      </div>

      <AgentForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
