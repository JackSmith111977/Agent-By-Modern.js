# Global AI Chat Application

一个基于 Modern.js 构建的全栈 AI 聊天应用，支持深度思考模式、联网搜索功能和云端数据库存储。

## 项目概述

这是一个智能聊天应用，集成了 AI 对话功能，具有以下特色功能：
- 与 AI 助手进行实时对话
- 深度思考模式，可以看到 AI 的思考过程
- 联网搜索功能，可以获取实时网络信息
- 本地缓存加速和云端数据库持久化存储
- Markdown 格式消息支持和代码高亮显示
- 响应式设计，适配不同设备屏幕

## 技术栈

- **前端框架**: React + TypeScript
- **构建工具**: Modern.js
- **后端框架**: Modern.js BFF (Backend for Frontend)
- **数据库**: MongoDB (通过 Mongoose)
- **AI 集成**: DeepSeek API
- **搜索引擎集成**: Tavily API
- **样式**: CSS Modules
- **代码规范**: Biome

## 项目结构
~~~
├── api/ # 后端 API 服务
│ └── lambda/ # BFF 函数
│ ├── chat.ts # AI 对话接口
│ └── messages.ts # 消息存储接口
├── src/
│ ├── component/ # React 组件
│ │ ├── AgentForm/ # 聊天输入表单
│ │ ├── ChatBubble/ # 聊天气泡
│ │ └── ThinkingBox/ # 思考过程展示框
│ ├── routes/ # 页面路由
│ │ └── page.tsx # 主页
│ └── utils/ # 工具函数
│ ├── db.ts # 数据库连接和模型
│ └── supabase.ts # Supabase 客户端
├── modern.config.ts # Modern.js 配置文件
├── package.json # 项目依赖和脚本
└── tsconfig.json # TypeScript 配置
~~~


## 核心功能

### 1. AI 对话系统
- 集成 DeepSeek AI 模型
- 支持流式响应，实现实时打字机效果
- 提供深度思考模式，可查看 AI 的推理过程
- 提供联网搜索功能，可获取实时网络信息

### 2. 消息管理
- 本地缓存：使用 localStorage 实现快速访问
- 云端存储：通过 MongoDB 持久化保存对话历史
- 自动同步：优先加载本地缓存，后台同步云端数据

### 3. 用户界面
- 双角色显示：区分用户消息和 AI 助手消息
- Markdown 渲染：支持富文本格式消息
- 代码高亮：对代码块进行语法高亮显示
- 响应式设计：适配桌面和移动设备

## 环境变量配置

在项目根目录创建 `.env` 文件并配置以下环境变量：

```bash
# MongoDB 连接字符串
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority

# AI API 密钥
ARK_API_KEY=your_api_key_here

# Tavily 搜索 API 密钥
TAVILY_API_KEY=your_tavily_api_key_here
```

## 开发指南

### 安装依赖

```bash
pnpm install
```

### 启动项目

```bash
pnpm dev
```

## 部署

该项目可以部署到支持 Node.js 的任何平台上，例如 Vercel、Netlify 或自己的服务器。

部署前请确保设置了所需的环境变量。

## 组件说明
### AgentForm
聊天输入组件，包含文本输入框、深度思考开关和联网搜索开关。

### ChatBubble
聊天气泡组件，根据角色（用户/助手）显示不同的样式和头像。

### ThinkingBox
思考过程展示组件，可展开/折叠查看 AI 的推理过程。

## API 接口
### /api/chat
与 AI 进行对话的接口，支持流式响应、深度思考模式和联网搜索功能。

### /api/messages
管理对话历史的接口，支持获取和保存消息。

## 数据模型
### Message 模型
~~~typescript
{
  userId: string,     // 用户标识
  role: string,       // 角色 ('user' | 'assistant')
  content: string,    // 消息内容
  reasoning: string,  // 推理过程（仅助手消息）
  createdAt: Date
}
~~~

## 项目难点与解决过程
### 问题 1：数据库连接失败 (500 Internal Server Error)
- 现象：启动应用后，访问 /api/messages 接口响应时间极长（约 3000ms），最终报 500 错误。
- 原因：MongoDB Atlas 的安全白名单机制拦截了本地开发环境的连接请求。
- 解决方案：
  1. 登录 MongoDB Atlas 控制台。
  2. 进入 Network Access。
  3. 将当前开发机的公网 IP 添加到白名单 (Whitelist)。
### 问题 2：Lint 报错 Unexpected any
- 现象：Biome 代码检查工具报错，提示不能使用 any 类型。
- 原因：在定义请求 Payload 和外部 API 返回结果时图省事使用了 any。
- 解决方案：
  - 定义严格的 TypeScript 接口：ChatRequestPayload, TavilyResponse, TavilyItem。
### 问题 3：输入框遮挡消息列表
- 现象：页面底部的固定输入框 (fixed) 遮挡了最后一条聊天消息。
- 原因：消息列表底部的“垫片”容器 (div) 高度不足 (100px)，小于输入框组件的实际高度。
- 解决方案：
  - 将垫片高度调整为 320px，确保最后一条消息能被“顶”到可视区域内。
### 问题 4：模型产生幻觉，称“无法获取日期”或“搜索结果是Bug”
- 现象：开启联网搜索后，模型回答“搜索结果显示是 Bug 报告”，无法回答“今天是几号”。
- 原因：Tavily 调用失败但未处理。API Key 错误或网络问题导致 Tavily 返回错误，但代码没有检查 response.ok，强行解析空结果并传给了大模型。
- 解决方案：
  - 增加健壮的错误处理：
~~~javascript
if (!response.ok || !data.results) return null;
~~~

### 许可证
MIT License
