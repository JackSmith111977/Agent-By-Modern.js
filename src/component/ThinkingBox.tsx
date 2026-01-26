import { memo, useEffect, useState } from 'react';
import styles from './ThinkingBox.module.css';

interface ThinkingBoxProps {
  content: string;
  isTyping?: boolean;
}

export const ThinkingBox = memo(({ content, isTyping }: ThinkingBoxProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!content && !isTyping) return null;

  useEffect(() => {
    if (!isTyping) {
      setIsExpanded(false);
    }
  }, [isTyping]);

  return (
    <div className={styles.container}>
      {/* 头部：点击切换展开/收起 */}
      <button
        className={styles.header}
        onClick={() => setIsExpanded(!isExpanded)}
        title={isExpanded ? '点击折叠思考过程' : '点击展开思考过程'}
        type="button" // 显式声明，防止在 form 中误触提交
      >
        <span
          className={`${styles.arrow} ${isExpanded ? styles.arrowExpanded : ''}`}
        >
          ▶
        </span>

        <span>{isTyping ? '深度思考中...' : '深度思考已完成'}</span>

        {isTyping && <span className={styles.loadingIcon}>⏳</span>}
      </button>

      {/* 内容区域 */}
      {isExpanded && (
        <div className={styles.content}>
          {content}
          {/* 如果正在思考且有内容，在末尾加个闪烁的光标效果也可以在这里加 */}
        </div>
      )}
    </div>
  );
});
