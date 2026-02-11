# 后台管理模块设计 (Admin Design)

## 1. 模块概述
**功能描述**: 负责系统的全局配置管理，核心是**游戏类型配置 (Game Configuration)**，为赛事模块提供基础数据。
**主要特性**:
- 游戏类型管理 (添加/编辑支持的游戏，如 DOTA2, LOL)
- 系统级参数配置

## 2. 数据库设计 (Database Design)
> 对应文件: `prisma/schema.prisma`

### 2.1 数据模型

```prisma
// 游戏类型模型
model GameType {
  id          Int      @id @default(autoincrement())
  name        String   @unique @db.VarChar(50)  // e.g., "DOTA2"
  code        String   @unique @db.VarChar(20)  // e.g., "dota2"
  teamSize    Int      @map("team_size")        // e.g., 5
  iconUrl     String?  @map("icon_url")
  officialSiteUrl String? @map("official_site_url")
  description String?
  
  // 扩展配置 (Env Vars)
  // 仅存储环境参数，如: { "apiKey": "..." }
  // 具体逻辑由 Provider 类实现
  envConfig   Json?    @map("env_config") @default("{}")

  // Provider 标识
  providerKey String   @map("provider_key") // e.g. "dota2_v1"

  // 关联
  leagues     League[]

  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("game_types")
}
```

### 2.2 关联关系
- `GameType` 1:n `League` (一个游戏类型被多个联赛使用)

## 3. 接口设计 (API Design)
> 对应文件: `server/src/modules/admin/game-type.controller.ts`

### 3.1 DTO 定义

```typescript
export class CreateGameTypeDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() code: string;
  @IsInt() @Min(1) teamSize: number;
  @IsOptional() @IsUrl() iconUrl?: string;
}

export class UpdateGameTypeDto extends PartialType(CreateGameTypeDto) {}
```

### 3.2 接口列表
| 方法 | 路径 | 描述 | 权限 |
|:---|:---|:---|:---|
| POST | /admin/games | 添加游戏类型 | Admin |
| GET | /admin/games | 获取所有游戏类型 | Public/Admin |
| PATCH | /admin/games/:id | 更新游戏配置 | Admin |
| DELETE | /admin/games/:id | 删除/停用游戏 | Admin |

## 4. 后端逻辑 (Backend Logic)
> 对应文件: `server/src/modules/admin/game-type.service.ts`

### 4.1 核心业务流程
- **创建游戏**: 校验 code 唯一性 -> 存入数据库。

### 4.2 游戏接入 (Game Provider)
Admin 模块仅负责管理 `GameType` 的基础信息和环境参数。
具体的业务逻辑（如账号验证、数据抓取）已委托给 `GameService` 和各游戏的 `Provider` 实现类。
详见 [Game Integration Design](./game-integration.md)。

## 5. 前端设计 (Frontend Design)
> 对应目录: `client/src/views/admin/`

### 5.1 页面/路由
| 路由 | 页面组件 | 说明 |
|:---|:---|:---|
| /admin/games | `GameTypeManagement.vue` | 游戏列表与编辑表单 |

### 5.2 核心组件
- `GameTypeForm.vue`: 模态框表单，用于添加/编辑游戏。
- `GameTypeForm.vue`: 模态框表单，用于添加/编辑游戏。
- `GameIconUpload.vue`: 游戏图标上传组件 (使用 `/api/v1/common/upload`)。

## 6. 测试计划 (Test Plan)
- [ ] **Unit Tests**:
    - 验证 `teamSize` 必须大于 0。
    - 验证重复 `code` 报错。
