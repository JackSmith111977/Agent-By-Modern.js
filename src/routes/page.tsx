import { Helmet } from '@modern-js/runtime/head';
import './index.css';
import { AgentForm } from '@/component/AgentForm';
import { ChatBubble } from '@/component/ChatBubble';
import { post as chatWithAi } from '@api/chat';
import { useEffect, useRef, useState } from 'react';
import homeStyles from './Home.module.css';

// 定义消息类型
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

// 生成随机id
const generateId = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: '你好~喵! 我是你的专属教练，有什么我可以帮你的吗？',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // 用于自动滚动到底部
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 每次消息更新，自动滚动到底部
  useEffect(() => {
    if (messages.length === 0) return;
    // 这里加一点点延时，确保 DOM 已经渲染完，能滚到底
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }, 50);

    // 清理定时器（虽然在这个场景下不清理也问题不大，但这是好习惯）
    return () => clearTimeout(timer);
  }, [messages]);

  const streamChat = async (userMessage: string) => {
    if (isLoading) return;
    setIsLoading(true);

    const userMsgId = generateId();
    const newHistory: Message[] = [
      ...messages,
      {
        id: userMsgId,
        role: 'user',
        content: userMessage,
      },
    ];
    setMessages(newHistory);

    try {
      const historyPayload = newHistory.map(({ role, content }) => ({
        role,
        content,
      }));
      // 1. 发起请求
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: historyPayload }),
      });

      if (!response.ok || !response.body) {
        throw new Error(response.statusText);
      }

      setMessages(prev => [
        ...prev,
        { id: generateId(), role: 'assistant', content: '' },
      ]);

      // 2. 获取读取器
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      // 3. 循环流读取
      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;

        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6).trim(); // 去掉'data: '

              if (jsonStr === '[DONE]') {
                break;
              }

              try {
                const parsed = JSON.parse(jsonStr);
                const deltaContent = parsed.choices?.[0]?.delta?.content || '';

                if (deltaContent) {
                  setMessages(prev => {
                    const lastMsg = prev[prev.length - 1];
                    // 创建一个新的数组副本，保持前面的消息不变，只修改最后一条
                    const newMsgs = prev.slice(0, -1);
                    return [
                      ...newMsgs,
                      { ...lastMsg, content: lastMsg.content + deltaContent },
                    ];
                  });
                }
              } catch (e) {
                console.log('JSON 解析错误:', e);
              }
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: '出错了~喵，请稍后再试',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (message: string) => {
    streamChat(message);
  };

  return (
    <div className={homeStyles.pageContainer}>
      <Helmet>
        <title>My AI Assistant</title>
      </Helmet>

      {/* 消息列表区域 */}
      <div className={homeStyles.chatList}>
        <div className={homeStyles.chatContent}>
          {messages.map((msg, index) => {
            const isLastMsg = index === messages.length - 1;
            const showCursor =
              isLastMsg && isLoading && msg.role === 'assistant';
            return (
              <ChatBubble
                key={msg.id}
                role={msg.role}
                content={msg.content}
                isTyping={showCursor}
              />
            );
          })}

          {/* 占位div用于滚动 */}
          <div
            ref={messagesEndRef}
            style={{ height: '320px', flexShrink: 0 }}
          />
        </div>
      </div>

      <AgentForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
