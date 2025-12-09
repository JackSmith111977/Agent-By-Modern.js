import { useState } from 'react';
import styles from './AgentForm.module.css';

interface Props {
  onSubmit: (message: string) => void;
  isLoading?: boolean;
}

export function AgentForm({ onSubmit, isLoading }: Props) {
  const [message, setMessage] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message) {
      onSubmit(message);
      setMessage('');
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
              disabled={isLoading}
            />
          </label>
          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? '正在处理...' : '发送'}
          </button>
        </form>
      </div>
    </div>
  );
}
