interface ChatWithAiParams {
  messages: {
    role: 'user' | 'assistant';
    content: string;
  }[];
  isDeepThinking?: boolean;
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

export const post = async ({ data }: { data: ChatWithAiParams }) => {
  // 获取完整历史消息
  const { messages: historyMessages, isDeepThinking } = data;

  // 1. 获取API Key
  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey) {
    throw new Error('API Key is missing');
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
      ...historyMessages,
    ],
    thinking: {
      type: isDeepThinking ? 'enabled' : 'disabled',
    },
  };

  console.log('payload:', payload);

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
