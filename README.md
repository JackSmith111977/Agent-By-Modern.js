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
.
├── api/ # 后端 API 服务 <br>
│ └── lambda/ # BFF 函数 <br>
│ ├── chat.ts # AI 对话接口 <br>
│ └── messages.ts # 消息存储接口 <br>
├── src/ <br>
│ ├── component/ # React 组件 <br>
│ │ ├── AgentForm/ # 聊天输入表单 <br>
│ │ ├── ChatBubble/ # 聊天气泡 <br>
│ │ └── ThinkingBox/ # 思考过程展示框 <br>
│ ├── routes/ # 页面路由 <br>
│ │ └── page.tsx # 主页 <br>
│ └── utils/ # 工具函数 <br>
│ ├── db.ts # 数据库连接和模型 <br>
│ └── supabase.ts # Supabase 客户端 <br>
├── modern.config.ts # Modern.js 配置文件 <br>
├── package.json # 项目依赖和脚本 <br>
└── tsconfig.json # TypeScript 配置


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

### 许可证
MIT License
