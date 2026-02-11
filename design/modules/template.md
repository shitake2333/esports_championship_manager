# [模块名称] 模块设计

## 1. 模块概述
**功能描述**: [简述该模块的核心功能和目标]
**主要特性**:
- [特性1]
- [特性2]

## 2. 数据库设计 (Database Design)
> 对应文件: `prisma/schema.prisma`

### 2.1 数据模型
```prisma
// [ModelName]
model [ModelName] {
  id        Int      @id @default(autoincrement())
  // 字段定义
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### 2.2 关联关系
- [Model A] 1:n [Model B]

## 3. 接口设计 (API Design)
> 对应文件: `server/src/modules/[module]/[module].controller.ts`

### 3.1 DTO 定义
```typescript
// Create[Item]Dto
export class Create[Item]Dto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
```

### 3.2 接口列表
| 方法 | 路径 | 描述 | 权限 |
|:---|:---|:---|:---|
| POST | /[resource] | 创建 | User |
| GET | /[resource] | 列表 | Public |
| GET | /[resource]/:id | 详情 | Public |
| PATCH | /[resource]/:id | 更新 | Owner/Admin |

## 4. 后端逻辑 (Backend Logic)
> 对应文件: `server/src/modules/[module]/[module].service.ts`

### 4.1 核心业务流程
- **创建流程**: 验证数据 -> 检查权限 -> 写入数据库 -> 返回结果
- **[特定业务]**: description

### 4.2 异常处理
- [错误情况1]: Throw `BadRequestException`
- [错误情况2]: Throw `ForbiddenException`

## 5. 前端设计 (Frontend Design)
> 对应目录: `client/src/views/[module]/`

### 5.1 页面/路由
| 路由 | 页面组件 | 说明 |
|:---|:---|:---|
| /[resource] | [Item]List.vue | 列表页 |
| /[resource]/:id | [Item]Detail.vue | 详情页 |

### 5.2 核心组件
- `[Item]Card.vue`: 展示摘要信息
- `[Item]Form.vue`: 创建/编辑表单

### 5.3 状态管理 (Pinia)
> 对应文件: `client/src/stores/[module].ts`
- **State**: `items`, `currentItem`, `loading`
- **Actions**: `fetchList`, `fetchOne`, `create`, `update`

## 6. 测试计划 (Test Plan)
- [ ] 单元测试 (Unit Tests)
- [ ] 接口测试 (E2E Tests)
