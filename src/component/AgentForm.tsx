import type React from 'react';
import { useState } from 'react';
import styles from './AgentForm.module.css';

interface Props {
  onSubmit: (
    message: string,
    isDeepThinking: boolean,
    isWebSearch: boolean,
  ) => void;
  isLoading?: boolean;
}

export function AgentForm({ onSubmit, isLoading }: Props) {
  const [message, setMessage] = useState('');
  const [isDeepThinking, setIsDeepThinking] = useState(false);
  const [isWebSearch, setIsWebSearch] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message) {
      onSubmit(message, isDeepThinking, isWebSearch);
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    // 外层固定容器
    <div className={styles.fixedFooterContainer}>
      {/* 内层卡片容器 */}
      <div className={styles.card}>
        <form onSubmit={handleSubmit}>
          <label className={styles.label}>
            输入
            <textarea
              className={styles.textarea}
              placeholder="Ask me anything"
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
          </label>

          {/* 底部操作栏 */}
          <div className={styles.footerRow}>
            {/* 左侧放置两个开关，用 flex 布局排开 */}
            <div style={{ display: 'flex', gap: '16px' }}>
              {/* 开关 1: 联网搜索 */}
              <label
                className={styles.toggleLabel}
                title="启用 Tavily 联网搜索"
              >
                <input
                  type="checkbox"
                  className={styles.toggleInput}
                  checked={isWebSearch}
                  onChange={e => setIsWebSearch(e.target.checked)}
                />
                {/* 可以给这个 track 加个特定颜色类名来区分，这里暂时复用样式 */}
                <span
                  className={styles.toggleTrack}
                  style={isWebSearch ? { backgroundColor: '#3b82f6' } : {}}
                />
                <span>联网 🌐</span>
              </label>

              {/* 开关 2: 深度思考 */}
              <label
                className={styles.toggleLabel}
                title="启用 DeepSeek R1 深度思考"
              >
                <input
                  type="checkbox"
                  className={styles.toggleInput}
                  checked={isDeepThinking}
                  onChange={e => setIsDeepThinking(e.target.checked)}
                />
                <span className={styles.toggleTrack} />
                <span>深度思考 🧠</span>
              </label>
            </div>

            <button
              type="submit"
              className={styles.button}
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : '发送'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
