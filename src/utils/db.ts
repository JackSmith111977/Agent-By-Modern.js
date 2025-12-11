import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

/**
 * 修复点总结：
 * 1. 使用 const (因为引用地址不变)
 * 2. 使用 || 保证 cached 不为空
 */
const cached: MongooseCache = global._mongooseCache || {
  conn: null,
  promise: null,
};

if (!global._mongooseCache) {
  global._mongooseCache = cached;
}

export async function connectToDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    /**
     * 修复点：
     * 把 MONGODB_URI! 改为 MONGODB_URI as string
     * Biome 接受这种类型转换，但不接受 ! 断言。
     */
    cached.promise = mongoose
      .connect(MONGODB_URI as string, opts)
      .then(mongooseInstance => {
        return mongooseInstance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export const MessageModel =
  mongoose.models.Message ||
  mongoose.model(
    'Message',
    new mongoose.Schema({
      userId: { type: String, required: true, index: true },
      role: { type: String, required: true },
      content: { type: String, required: true },
      reasoning: { type: String, required: false },
      createdAt: { type: Date, default: Date.now },
    }),
  );
