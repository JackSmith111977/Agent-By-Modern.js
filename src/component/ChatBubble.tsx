import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import styles from './ChatBubble.module.css';
import 'highlight.js/styles/atom-one-dark.css';
import { memo } from 'react';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  isTyping?: boolean;
}

export const ChatBubble = memo(
  ({ role, content, isTyping }: ChatBubbleProps) => {
    const isUser = role === 'user';

    return (
      <div
        className={`${styles.container} ${isUser ? styles.user : styles.ai}`}
      >
        {/* 头像 */}
        <div className={styles.avatar}>{isUser ? '🧑‍💻' : '🐱'}</div>

        {/* 气泡内容 */}
        <div className={styles.bubble}>
          {isUser ? (
            content
          ) : (
            <div className={styles.markdownBody}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}

          {/* 光标跟随 */}
          {isTyping && <span className={styles.cursor} />}
        </div>
      </div>
    );
  },
);
