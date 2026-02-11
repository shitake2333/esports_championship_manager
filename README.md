# 电竞比赛管理系统

一个用于管理 DOTA2/LOL 等电竞游戏比赛和杯赛的全栈 Web 应用。

## 技术栈

- **前端**: Vue 3 + TypeScript + TDesign + Pinia + Vue Router
- **后端**: NestJS + TypeScript + Prisma + PostgreSQL
- **包管理**: pnpm

## 快速开始

### 前置要求

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- PostgreSQL >= 16.0

### 安装依赖

```bash
pnpm install
```

### 配置环境变量

```bash
# 复制环境变量模板
cp server/.env.example server/.env

# 编辑环境变量
# DATABASE_URL="postgresql://user:password@localhost:5432/esports_cup"
# JWT_SECRET="your-secret-key"
```

### 初始化数据库

```bash
cd server
pnpm prisma migrate dev
pnpm prisma generate
```

### 启动开发服务器

```bash
# 同时启动前后端
pnpm run dev

# 前端: http://localhost:5173
# 后端: http://localhost:3000
```

## 项目结构

```
esports_championship_manager/
├── client/          # Vue 3 前端应用
├── server/          # NestJS 后端应用
├── design/          # 设计文档
├── package.json     # 根配置文件(统一管理脚本)
└── .vscode/         # VSCode 工作区配置
```

## 可用命令

```bash
# 开发
pnpm run dev                # 同时启动前后端开发服务器

# 单独启动
pnpm run dev:server         # 仅启动后端
pnpm run dev:client         # 仅启动前端

# 构建
pnpm run build              # 构建前后端

# 数据库
pnpm run prisma:studio      # 打开 Prisma Studio
pnpm run prisma:migrate     # 运行数据库迁移
pnpm run prisma:generate    # 生成 Prisma Client

# 测试
pnpm run test               # 运行所有测试

# 代码质量
pnpm run lint               # 运行 ESLint

# 启动生产环境
pnpm run start
```

## 核心功能

- ✅ JWT 认证系统
- ✅ 基于 RBAC 的权限控制
- ✅ 比赛管理（创建、选人、记录结果）
- ✅ 杯赛管理（创建、报名、对阵、晋级）
- ✅ 公开浏览、登录参与的访问控制

## 文档

- [架构设计文档](./design/architecture.md)

## License

MIT
