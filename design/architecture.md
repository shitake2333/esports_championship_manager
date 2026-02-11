# 电竞比赛管理系统 - 架构设计文档

## 1. 系统概述

### 1.1 项目简介
电竞比赛管理系统是一个用于管理 DOTA2/LOL 等电竞游戏比赛和杯赛的全栈 Web 应用。系统支持用户注册、比赛创建、选人记录、杯赛组织和权限管理等功能。

### 1.2 核心功能
- ✅ JWT 认证系统
- ✅ 基于 RBAC 的权限控制
- ✅ 比赛管理（创建、选人、记录结果）
- ✅ 杯赛管理（创建、报名、对阵、晋级）
- ✅ 公开浏览、登录参与的访问控制

### 1.3 目标用户
- 电竞爱好者
- 战队队长
- 赛事组织者
- 观众

---

## 2. 技术栈

### 2.1 前端技术栈

| 技术 | 版本 | 用途 | 选型理由 |
|------|------|------|----------|
| Vue | 3.4+ | UI 框架 | 渐进式框架,易上手,生态成熟 |
| TypeScript | 5.3+ | 类型系统 | 类型安全,提升代码质量 |
| Vite | 5.0+ | 构建工具 | 快速的开发体验,ESM 原生支持 |
| Vue Router | 4.0+ | 路由管理 | Vue 官方路由方案 |
| Pinia | 2.1+ | 状态管理 | Vue 3 官方推荐,轻量级 |
| Axios | 1.6+ | HTTP 客户端 | 成熟的请求库,拦截器支持 |
| TDesign Vue Next | 1.9+ | UI 组件库 | 企业级设计体系,组件丰富 |

**UI 方案**: TDesign Vue 3 组件库 + 自定义样式

### 2.2 后端技术栈

| 技术 | 版本 | 用途 | 选型理由 |
|------|------|------|----------|
| Node.js | 20+ | 运行时 | LTS 版本,性能稳定 |
| TypeScript | 5.3+ | 类型系统 | 类型安全,提升代码质量 |
| NestJS | 10.0+ | Web 框架 | 模块化架构,装饰器语法,开箱即用 |
| PostgreSQL | 16+ | 数据库 | 成熟的关系型数据库,性能优秀 |
| Prisma | 5.0+ | ORM 工具 | 类型安全,自动生成类型,迁移方便 |
| @nestjs/jwt | 10.0+ | JWT 认证 | NestJS 官方 JWT 模块 |
| @nestjs/passport | 10.0+ | 认证策略 | NestJS 官方认证模块 |
| bcryptjs | 2.4+ | 密码加密 | 密码哈希加密 |
| class-validator | 0.14+ | 数据验证 | 装饰器风格验证 |
| class-transformer | 0.5+ | 数据转换 | DTO 转换 |

### 2.3 开发工具

| 工具 | 用途 |
|------|------|
| pnpm | 包管理器(快速、节省磁盘空间) |
| tsx | TypeScript 开发热重载 |
| concurrently | 并行运行多个脚本 |
| Docker | 容器化部署 |
| Git | 版本控制 |
| Prisma Studio | 数据库可视化管理 |

---

## 3. 编码规范

### 3.1 命名规范

```typescript
// 文件命名
- PascalCase.vue       // Vue 组件
- camelCase.ts         // 普通 TypeScript 文件
- kebab-case.css       // 样式文件
- *.module.ts          // NestJS 模块
- *.service.ts         // NestJS 服务
- *.controller.ts      // NestJS 控制器

// 代码命名
- camelCase            // 变量、函数、方法
- PascalCase           // 类型、接口、类、组件、模块
- UPPER_SNAKE_CASE     // 常量
- kebab-case           // CSS 类名
```

### 3.2 目录结构

#### 前端结构 (Vue 3)
```
client/
├── src/
│   ├── components/     # 可复用组件
│   ├── views/          # 页面视图组件
│   ├── stores/         # Pinia 状态管理
│   ├── router/         # Vue Router 配置
│   ├── composables/    # 组合式函数
│   ├── utils/          # 工具函数
│   ├── api/            # API 请求封装
│   ├── types/          # TypeScript 类型定义
│   ├── assets/         # 静态资源
│   ├── App.vue         # 应用根组件
│   └── main.ts         # 应用入口
├── public/             # 公共静态资源
└── index.html          # HTML 模板
```

#### 后端结构 (NestJS)
```
server/
├── src/
│   ├── modules/        # 业务模块
│   │   ├── auth/       # 认证模块
│   │   ├── users/      # 用户模块
│   │   ├── matches/    # 比赛模块
│   │   └── tournaments/# 杯赛模块
│   ├── common/         # 公共模块
│   │   ├── guards/     # 守卫
│   │   ├── decorators/ # 装饰器
│   │   ├── filters/    # 异常过滤器
│   │   └── interceptors/# 拦截器
│   ├── prisma/         # Prisma 配置
│   ├── config/         # 配置文件
│   ├── app.module.ts   # 根模块
│   └── main.ts         # 应用入口
├── prisma/
│   ├── schema.prisma   # Prisma Schema 定义
│   └── migrations/     # 数据库迁移文件
└── .env                # 环境变量
```

### 3.3 代码风格

```typescript
// Vue 组件规范
- 使用 Composition API + <script setup>
- 单文件组件 (SFC)
- Props 和 Emits 使用 TypeScript 类型定义
- 组合式函数命名以 use 开头

// NestJS 规范
- 模块化组织代码
- 使用装饰器定义路由、依赖注入
- DTO 使用 class-validator 验证
- Service 层处理业务逻辑
- Controller 层只负责请求响应

// API 规范
- RESTful 风格
- 统一错误响应格式: { statusCode, message, error }
- 统一成功响应格式: 直接返回数据或使用拦截器包装

// 异步处理
- 使用 async/await
- NestJS 自动处理异常(使用 Exception Filters)
```

---

## 4. 系统架构

### 4.1 整体架构图

```mermaid
graph TB
    A[用户浏览器] --> B[Vue 3 前端应用]
    B --> C[Vite 开发服务器/Nginx]
    C --> D[Axios HTTP 客户端]
    D --> E[NestJS 后端 API]
    E --> F[Guards/Interceptors]
    F --> G[Controllers]
    G --> H[Services 业务逻辑层]
    H --> I[Prisma ORM]
    I --> J[PostgreSQL 数据库]
    
    F --> F1[JWT Guard]
    F --> F2[Roles Guard]
    F --> F3[Throttler Guard]
    
    style B fill:#42b883
    style E fill:#e0234e
    style J fill:#336791
```

### 4.2 分层架构

```mermaid
graph LR
    A[表现层<br/>Presentation] --> B[业务逻辑层<br/>Business Logic]
    B --> C[数据访问层<br/>Data Access]
    
    A1[Vue 组件<br/>Views] -.-> A
    A2[Pinia Store] -.-> A
    
    B1[NestJS Services] -.-> B
    B2[Guards/Interceptors] -.-> B
    
    C1[Prisma Client] -.-> C
    C2[PostgreSQL] -.-> C
    
    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#f0f0f0
```

### 4.3 核心模块划分

```mermaid
graph TB
    A[电竞比赛管理系统]
    
    A --> B[认证模块]
    A --> C[权限模块]
    A --> D[用户模块]
    A --> E[比赛模块]
    A --> F[杯赛模块]
    
    B --> B1[注册/登录]
    B --> B2[JWT 令牌管理]
    
    C --> C1[RBAC 权限系统]
    C --> C2[角色管理]
    C --> C3[权限分配]
    
    E --> E1[比赛创建]
    E --> E2[选人记录 BP]
    E --> E3[比赛结果]
    
    F --> F1[杯赛创建]
    F --> F2[队伍报名]
    F --> F3[对阵生成]
    F --> F4[晋级管理]
    
    style B fill:#ffcccb
    style C fill:#add8e6
    style E fill:#90ee90
    style F fill:#ffd700
```

### 4.4 数据流设计

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as Vue 组件
    participant S as Pinia Store
    participant A as Axios
    participant G as NestJS Guards
    participant CT as Controller
    participant SV as Service
    participant P as Prisma
    participant D as PostgreSQL
    
    U->>C: 用户操作
    C->>S: 调用 Store Action
    S->>A: HTTP 请求
    A->>G: API 调用
    G->>G: JWT 验证/权限检查
    G->>CT: 通过验证
    CT->>SV: 调用业务逻辑
    SV->>P: Prisma 查询
    P->>D: SQL 执行
    D-->>P: 返回数据
    P-->>SV: 返回模型数据
    SV-->>CT: 返回处理结果
    CT-->>A: HTTP 响应
    A-->>S: 更新状态
    S-->>C: 触发响应式更新
    C-->>U: 显示结果
```

### 4.5 权限系统流程

```mermaid
graph TD
    A[用户请求] --> B{已登录?}
    B -->|否| C[返回 401 未认证]
    B -->|是| D[验证 JWT Token]
    D -->|无效| C
    D -->|有效| E{需要权限检查?}
    E -->|否| F[执行请求]
    E -->|是| G[检查用户权限]
    G -->|无权限| H[返回 403 禁止访问]
    G -->|有权限| F
    F --> I[返回结果]
    
    style C fill:#ffcccb
    style H fill:#ffcccb
    style I fill:#90ee90
```

---

## 5. 数据库设计

### 5.1 核心数据表

```
核心表:
- users               # 用户表
- roles               # 角色表
- permissions         # 权限表
- role_permissions    # 角色权限关联表
- user_permissions    # 用户自定义权限表

业务表:
- matches             # 比赛表
- draft_picks         # 选人记录表
- match_results       # 比赛结果表
- tournaments         # 杯赛表
- tournament_teams    # 杯赛队伍表
- tournament_matches  # 杯赛对阵表
```

### 5.2 数据库选型说明

**选择 PostgreSQL 的原因**:
- ✅ 成熟的关系型数据库，功能强大
- ✅ 优秀的 JSON 支持
- ✅ 强大的并发处理能力
- ✅ 活跃的社区和丰富的插件

**ORM 工具**:
- 使用 **Prisma** 作为 ORM，提供类型安全的数据库访问。

---

## 6. 核心设计决策

### 6.1 技术选型理由

**前端选择 Vue 3 + Pinia**:
- ✅ 渐进式框架，易于上手且功能强大
- ✅ 组合式 API (Composition API) 提供更好的逻辑复用
- ✅ Pinia 相比 Vuex 更轻量，TS 支持更好
- ✅ TDesign 组件库提供完善的企业级 UI 解决方案

**后端选择 NestJS**:
- ✅ 模块化架构，易于维护和扩展
- ✅ 优秀的 TypeScript 支持
- ✅ 依赖注入系统提高代码解耦
- ✅ 丰富的生态系统 (Guards, Interceptors, Pipes)

**认证选择 JWT**:
- ✅ 无状态认证，适合前后端分离
- ✅ 易于扩展到多端
- ✅ 标准化的安全机制

### 6.2 架构权衡

| 决策 | 优势 | 劣势 | 权衡考虑 |
|------|------|------|----------|
| 单体架构 | 简单、易维护、开发快 | 扩展性受限 | 适合初期,后续可拆分微服务 |
| PostgreSQL | 性能强、功能多 | 需要独立部署 | 使用 Docker 简化部署 |
| NestJS | 架构清晰、功能完善 | 学习曲线稍陡 | 长期收益大于学习成本 |
| Prisma | 类型安全、开发快 | 复杂查询有限制 | 可结合原生 SQL 补充 |
| RESTful API | 标准化、易理解 | 无实时性 | 后续可引入 WebSocket |

### 6.3 待优化项

- [ ] 前端状态管理优化
- [ ] 数据库连接池
- [ ] 日志系统
- [ ] 错误监控
- [ ] 性能监控
- [ ] 自动化测试
- [ ] CI/CD 流程

---

## 7. 部署方案

### 7.1 开发环境
```bash
# 安装依赖
pnpm install

# 数据库准备
cd server
pnpm prisma migrate dev
pnpm prisma generate

# 启动开发服务器
pnpm run dev
# 前端: http://localhost:5173
# 后端: http://localhost:3000
```

### 7.2 生产部署
```bash
# 构建
pnpm run build

# Docker Compose 部署
docker-compose up -d

# 数据库迁移
docker exec -it server pnpm prisma migrate deploy

# 访问
http://localhost        # 前端 (Nginx)
http://localhost:3000   # 后端 API
```

### 7.3 部署架构
```
[用户] --> [Nginx:80] --> [Vue SPA 静态文件]
                      --> [NestJS API:3000]
                      
[NestJS] --> [PostgreSQL:5432]
```

---

## 8. 安全考虑

- ✅ JWT Token 认证
- ✅ 密码 bcrypt 加密
- ✅ CORS 跨域控制
- ✅ Helmet 安全头部
- ✅ 请求频率限制
- ✅ SQL 注入防护（参数化查询）
- ✅ XSS 防护（输入验证）
- ⚠️ CSRF 防护（待添加）

---

## 9. 可扩展性

### 9.1 水平扩展
- 前端：CDN + 多实例部署
- 后端：负载均衡 + 多实例
- 数据库：迁移到 PostgreSQL 主从复制

### 9.2 功能扩展点
- WebSocket 实时通信（选人阶段）
- 消息队列（异步任务）
- Redis 缓存（热点数据）
- 文件存储（比赛截图、视频）
- 统计分析（数据可视化）

---

## 附录

### 版本历史
- v1.0.0 (2026-01-31): 初始架构文档

### 维护者
- 待补充

### 相关文档
- [功能设计文档](./modules/) - 待创建
- [API 文档](./api.md) - 待实现
- [数据库文档](./database-schema.md) - 待实现
