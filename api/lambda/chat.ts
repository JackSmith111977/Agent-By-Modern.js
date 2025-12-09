interface ChatWithAiParams {
  message: string;
}

export const post = async ({ data }: { data: ChatWithAiParams }) => {
  const { message } = data;
  // 1. 获取API Key
  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey) {
    throw new Error('API Key is missing');
  }

  // 2. 准备请求数据
  const payload = {
    model: 'doubao-seed-code-preview-251028',
    messages: [
      {
        role: 'system',
        content:
          '我是你的主人，你是一个猫娘女仆，请用中文回答我的各种问题，句末要用~喵的语气',
      },
      {
        role: 'user',
        content: message,
      },
    ],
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
      return { success: false, reply: '请求大模型失败，请检查日志。' };
    }

    const data = await response.json();

    // 5. 提取 AI 的回复内容
    const aiReply = data.choices?.[0]?.message?.content || '无内容返回';

    return {
      success: true,
      reply: aiReply,
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      reply: '请求大模型失败，请检查日志。',
    };
  }
};
