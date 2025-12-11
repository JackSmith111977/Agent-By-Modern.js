import { Helmet } from '@modern-js/runtime/head';
import './index.css';
import { AgentForm } from '@/component/AgentForm';
import { ChatBubble } from '@/component/ChatBubble';
import { ThinkingBox } from '@/component/ThinkingBox';
import { post as addMessage, get as getMessages } from '@api/messages';
import { useEffect, useRef, useState } from 'react';
import homeStyles from './Home.module.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
}

interface MongoMessage {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
}

const generateId = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

// 定义 LocalStorage 的键名
const STORAGE_KEY = 'chat_history_v2'; // 升级 Key 避免旧数据冲突

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: '你好~喵! 我是你的专属教练 (已启用本地缓存加速)',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  // 新增状态：防止初始空数据覆盖缓存
  const [isInitialized, setIsInitialized] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- 1. 初始化逻辑 ---
  useEffect(() => {
    const initData = async () => {
      // 1. 先读本地 (Cache First)
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          // 只有当缓存有效且有内容时才使用
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            setTimeout(
              () => messagesEndRef.current?.scrollIntoView({ block: 'end' }),
              50,
            );
          }
        } catch (e) {
          console.error('Cache parse error', e);
        }
      }

      // 允许后续的 Effect 进行写入操作
      setIsInitialized(true);

      // 2. 再读云端 (Network Only)
      try {
        const dbData = await getMessages();
        if (Array.isArray(dbData) && dbData.length > 0) {
          const formatted = dbData.map((item: MongoMessage) => ({
            id: item._id,
            role: item.role,
            content: item.content,
            reasoning: item.reasoning || '',
          }));
          // 这里更新 State 后，下方的 useEffect 会自动更新 LocalStorage
          setMessages(formatted);
        }
      } catch (err) {
        console.error('Fetch DB error', err);
        // 如果云端失败，用户至少还能看到本地缓存的数据
      }
    };

    initData();
  }, []);

  // --- 2. 自动同步逻辑 ---
  useEffect(() => {
    // 只有初始化过后（读过本地了），才允许写入
    // 这样避免了 refresh 瞬间，默认 state 把本地数据清空的 bug
    if (isInitialized) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages, isInitialized]);

  // --- 3. 滚动逻辑 ---
  useEffect(() => {
    if (messages.length === 0) return;
    if (isLoading) console.log('1');
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }, 100); // 稍微增加延时确保渲染完成
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // DB 保存函数 (不变)
  const saveMessageToDB = async (
    role: 'user' | 'assistant',
    content: string,
    reasoning?: string,
  ) => {
    try {
      await addMessage({ data: { role, content, reasoning } });
    } catch (err) {
      console.error(`DB Save Error (${role}):`, err);
    }
  };

  // 对话逻辑
  const streamChat = async (
    userMessage: string,
    useDeepThinking: boolean,
    useWebSearch: boolean,
  ) => {
    if (isLoading) return;
    setIsLoading(true);

    const newHistory: Message[] = [
      ...messages,
      { id: generateId(), role: 'user', content: userMessage },
    ];
    setMessages(newHistory); // 触发 useEffect 保存本地

    try {
      // 1. 存云端
      saveMessageToDB('user', userMessage);

      // 2. 请求 AI
      const historyPayload = newHistory.map(({ role, content }) => ({
        role,
        content,
      }));
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          isDeepThinking: useDeepThinking,
          isWebSearch: useWebSearch,
        }),
      });

      if (!response.ok || !response.body) throw new Error(response.statusText);

      setMessages(prev => [
        ...prev,
        { id: generateId(), role: 'assistant', content: '', reasoning: '' },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullContent = '';
      let fullReasoning = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6).trim();
              if (jsonStr === '[DONE]') break;
              try {
                const parsed = JSON.parse(jsonStr);

                const delta = parsed.choices?.[0]?.delta;

                const deltaContent = delta?.content || '';
                const deltaReasoning = delta?.reasoning_content || '';

                if (deltaContent || deltaReasoning) {
                  fullContent += deltaContent;
                  fullReasoning += deltaReasoning;
                  // 流式更新 State -> 触发 useEffect 实时保存本地
                  setMessages(prev => {
                    const lastMsg = prev[prev.length - 1];
                    const newMsgs = prev.slice(0, -1);
                    return [
                      ...newMsgs,
                      {
                        ...lastMsg,
                        content: lastMsg.content + deltaContent,
                        reasoning: (lastMsg.reasoning || '') + deltaReasoning,
                      },
                    ];
                  });
                }
              } catch (e) {
                console.log(e);
              }
            }
          }
        }
      }

      if (fullContent || fullReasoning) {
        saveMessageToDB('assistant', fullContent, fullReasoning);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [
        ...prev,
        { id: generateId(), role: 'assistant', content: '出错了~喵' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (
    msg: string,
    isDeepThinking: boolean,
    isWebSearch: boolean,
  ) => streamChat(msg, isDeepThinking, isWebSearch);

  return (
    <div className={homeStyles.pageContainer}>
      <Helmet>
        <title>Global AI Chat</title>
      </Helmet>

      {/* 状态指示器 */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 20,
          zIndex: 10,
          fontSize: '12px',
          color: '#999',
          textAlign: 'right',
        }}
      >
        <div>☁️ 数据库已连接</div>
        <div>💾 本地缓存已启用</div>
      </div>

      <div className={homeStyles.chatList}>
        <div className={homeStyles.chatContent}>
          {messages.map((msg, index) => {
            const isLastMsg = index === messages.length - 1;
            return (
              <div key={msg.id} style={{ marginBottom: '16px' }}>
                {/* 1. 思考框: 仅当是助手消息且有思考内容时显示 */}
                {msg.role === 'assistant' && msg.reasoning && (
                  <div style={{ marginLeft: '48px', marginRight: '16px' }}>
                    <ThinkingBox
                      content={msg.reasoning}
                      // 只有当是最后一条，正在加载，且正文还没出来时，才显示 Loading 状态
                      isTyping={isLastMsg && isLoading && !msg.content}
                    />
                  </div>
                )}

                {/* 2. 气泡: 如果有正文，或者思考结束了但没正文(防止空)时显示 */}
                {(msg.content ||
                  (!msg.reasoning && msg.role === 'assistant')) && (
                  <ChatBubble
                    role={msg.role}
                    content={msg.content}
                    isTyping={
                      isLastMsg && isLoading && !msg.reasoning // 如果思考还在继续，气泡就不显示光标，等思考完了气泡再打字
                    }
                  />
                )}
              </div>
            );
          })}

          {/* 垫片：防止被表单遮挡 */}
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
