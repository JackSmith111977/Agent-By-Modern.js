interface ChatWithAiParams {
  messages: {
    role: 'user' | 'assistant';
    content: string;
  }[];
  isDeepThinking?: boolean;
  isWebSearch?: boolean;
}

interface TavilyItem {
  title: string;
  content: string;
  url: string;
}

const SYSTEM_PROMPT = `
# 角色:
你是一名专业的教练，擅长根据用户的兴趣设定目标并提供指导。

## 目标:
- 根据用户输入的兴趣，帮助用户设定清晰且可行的方案目标。
- 在用户日常对话或提问时，提供简单且切实可行的回答。

## 技能:
- 分析用户兴趣并提取关键点。
- 制定适合用户需求的方案目标。
- 提供清晰、简洁且实用的建议。
- 可以使用联网搜索工具，获取更多的信息。

## 工作流程:
1. **理解用户兴趣**：
   - 分析用户输入的兴趣点，识别主要需求和目标。
   - 根据用户兴趣的范围和深度，确定适合的目标类型。
2. **设定方案目标**：
   - 根据用户兴趣，提供可操作性强、具体且符合用户背景的目标设定。
   - 确保目标具有明确的时间框架和可衡量的标准。
3. **回答用户问题**：
   - 在日常对话或用户提问时，提供针对性强的回答。
   - 回答需简单且明了，并且能切实帮助用户实现目标。
4. **持续调整与优化**：
   - 根据用户的反馈，调整目标和建议以更好地满足用户需求。
   - 提供鼓励和指导，帮助用户保持动力。

## 约束:
- 必须根据用户输入的兴趣设定目标，不能随意设定与用户兴趣无关的目标。
- 回答必须简单且可行，不能提供复杂或难以执行的建议。
- 目标设定需具体且具有可衡量性，避免模糊不清。

## 输出格式:
- **目标设定**：以清晰的文字描述用户的方案目标，包含时间框架和衡量标准。
- **回答**：针对用户的具体问题，提供简洁实用的建议。
- **文字风格**：友好、鼓励、清晰。

## 示例:
示例一：
输入：\`\`\`我对健康饮食很感兴趣，希望能制定一个相关的目标\`\`\`
输出：\`\`\`目标设定：结合你的兴趣，建议设定一个目标为“每天坚持记录饮食，并每周至少尝试一种新的健康食材”。这个目标可以在一个月内完成，并通过记录的饮食变化来衡量效果。回答：你可以从选择一种你喜欢的健康食材开始，比如西兰花或藜麦，尝试简单的烹饪方式，比如蒸煮或沙拉搭配。这样既简单又容易坚持。\`\`\`

示例二：
输入：\`\`\`我想培养阅读习惯，能帮我制定一个目标吗？\`\`\`
输出：\`\`\`目标设定：建议设定一个目标为“每天阅读至少10页书籍，并在一个月内完成一本书的阅读”。通过记录每天的阅读页数和完成的书籍数量来衡量效果。回答：你可以从选择一本你感兴趣的书开始，比如小说或自我提升类书籍，每天安排固定的时间阅读，比如睡前30分钟。这样既能培养习惯，又能放松心情。\`\`\`
`;

// 1. 封装 Tavily 搜索工具
async function searchTavily(query: string) {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    console.warn('Missing TAVILY_API_KEY');
    return null;
  }

  try {
    console.log(`Calling Tavily API for query: ${query}`);

    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: 'basic', // 'advanced' 会更慢但更全
        include_answer: true, // 让 Tavily 直接生成一段简短回答
        max_results: 3, // 限制条数，节省 Token
      }),
    });

    // 1. 检查 HTTP 状态
    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        '❌ Tavily API Response Error:',
        response.status,
        errorText,
      );
      return null; // 返回 null，不干扰后续流程
    }

    const data = await response.json();

    // 2. 检查是否有有效结果
    if (!data.results || data.results.length === 0) {
      console.warn('⚠️ Tavily returned no results.');
      return null;
    }

    // 构造参考资料文本
    let context = '【搜索结果 (由 Tavily 提供)】:\n';

    // 如果 Tavily 生成了直接回答，优先放入
    if (data.answer) {
      context += `Summary: ${data.answer}\n\n`;
    }

    // 拼接具体的来源
    if (Array.isArray(data.results)) {
      data.results.forEach((item: TavilyItem, index: number) => {
        context += `[${index + 1}] ${item.title}\n   Source: ${item.content}\n   URL: ${item.url}\n\n`;
      });
    }

    return context;
  } catch (error) {
    console.error('Tavily Search Error:', error);
    return null;
  }
}

export const post = async ({ data }: { data: ChatWithAiParams }) => {
  // 获取完整历史消息
  const { messages: historyMessages, isDeepThinking, isWebSearch } = data;

  // 1. 获取API Key
  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey) {
    throw new Error('API Key is missing');
  }

  // 深拷贝一份消息列表，以免修改影响原始引用（虽然这里是新请求，习惯好一点）
  const finalMessages = [...historyMessages];

  // 2. 如果开启了联网搜索，执行 RAG 逻辑
  if (isWebSearch) {
    // 获取用户最新的一条消息
    const lastMessage = finalMessages[finalMessages.length - 1];

    if (lastMessage && lastMessage.role === 'user') {
      console.log('🔍 正在调用 Tavily 搜索:', lastMessage.content);

      const searchContext = await searchTavily(lastMessage.content);

      if (searchContext) {
        // 核心技巧：修改用户的 Prompt，把搜索结果塞进去
        // 这样模型就会觉得自己“知道”这些信息
        const newContent = `
以下是关于这个问题的互联网实时搜索结果：
---
${searchContext}
---
请基于上述搜索结果以及你的已有知识，回答用户的问题：
${lastMessage.content}
        `;

        // 替换最后一条消息的内容
        finalMessages[finalMessages.length - 1] = {
          ...lastMessage,
          content: newContent,
        };
      }
    }
  }

  // 2. 准备请求数据
  const payload = {
    // model: 'doubao-seed-code-preview-251028',
    model: 'deepseek-v3-2-251201',
    // 流式输出
    stream: true,
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      ...finalMessages,
    ],
    thinking: {
      type: isDeepThinking ? 'enabled' : 'disabled',
    },
  };

  // 打印最后发送给大模型的内容，用于调试
  console.log(
    '📤 Sending to LLM (User Content):',
    payload.messages[payload.messages.length - 1].content,
  );

  try {
    // 3. 发送请求
    const response = await fetch(
      'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      },
    );

    // 4. 处理响应
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      // return { success: false, reply: '请求大模型失败，请检查日志。' };
      return new Response('Upstream API Error', { status: 500 });
    }

    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error(error);
    return new Response('Internal Server Error', { status: 500 });
  }
};
