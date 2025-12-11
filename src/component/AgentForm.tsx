import type React from 'react';
import { useState } from 'react';
import styles from './AgentForm.module.css';

interface Props {
  onSubmit: (message: string, isDeepThinking: boolean) => void;
  isLoading?: boolean;
}

export function AgentForm({ onSubmit, isLoading }: Props) {
  const [message, setMessage] = useState('');
  const [isDeepThinking, setIsDeepThinking] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message) {
      onSubmit(message, isDeepThinking);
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
            {/* 开关组件 */}
            <label className={styles.toggleLabel} title="深度思考">
              <input
                type="checkbox"
                className={styles.toggleInput}
                checked={isDeepThinking}
                onChange={e => setIsDeepThinking(e.target.checked)}
              />
              <span className={styles.toggleTrack} />
              <span>深度思考 (R1)</span>
            </label>
            <button
              type="submit"
              className={styles.button}
              disabled={isLoading}
            >
              {isLoading ? '正在处理...' : '发送'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
