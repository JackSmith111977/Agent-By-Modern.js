// src/utils/supabase.ts
import { createClient } from '@supabase/supabase-js';

// 1. 读取环境变量
const supabaseUrl = process.env.MODERN_SUPABASE_URL;
const supabaseKey = process.env.MODERN_SUPABASE_ANON_KEY;

// 2. 检查变量是否存在 (TypeScript 检查)
if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase 环境变量未设置！请检查 .env 文件。');
}

// 3. 创建并导出客户端实例
export const supabase = createClient(supabaseUrl, supabaseKey);
