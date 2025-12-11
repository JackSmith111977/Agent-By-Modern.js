import { MessageModel, connectToDB } from '../../src/utils/db';

// 定义一个全局固定的 ID
const GLOBAL_ID = 'global_master_user';

// 定义 POST 请求的数据类型
interface CreateMessageData {
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
}

/**
 * GET 请求处理函数
 * 用于获取历史消息列表
 */
export const get = async () => {
  try {
    await connectToDB();

    // 直接查询全局 ID 的消息
    const messages = await MessageModel.find({ userId: GLOBAL_ID }).sort({
      createdAt: 1,
    });

    // 在 BFF 函数中，直接返回对象/数组，框架会自动将其转换为 JSON 响应 (HTTP 200)
    return messages;
  } catch (e) {
    console.error('Database Error:', e);
    // 如果出错，可以返回标准的 Response 对象来定义状态码
    return new Response(JSON.stringify({ error: 'Error fetching messages' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/**
 * POST 请求处理函数
 * 用于保存新消息
 * Modern.js 会自动把前端 post 的 body 放入 data 参数中
 */
export const post = async ({ data }: { data: CreateMessageData }) => {
  try {
    await connectToDB();

    const { role, content, reasoning } = data;

    // 简单校验
    if (!content) {
      return new Response(JSON.stringify({ error: 'Missing content' }), {
        status: 400,
      });
    }

    // 强制使用 GLOBAL_ID 保存
    const newMessage = await MessageModel.create({
      userId: GLOBAL_ID,
      role,
      content,
      reasoning,
    });

    // 直接返回创建成功的对象
    return newMessage;
  } catch (e) {
    console.error('Database Error:', e);
    return new Response(JSON.stringify({ error: 'Error saving message' }), {
      status: 500,
    });
  }
};
