# 用户与认证模块设计 (User & Auth Design)

## 1. 模块概述
**功能描述**: 负责系统的用户注册、登录认证、个人信息管理以及基于角色的权限控制 (RBAC)。
**主要特性**:
- JWT 无状态认证
- 用户注册与登录
- 密码加密存储 (bcrypt)
- 角色与权限管理 (RBAC)
- 个人资料管理 (头像、昵称)

## 2. 数据库设计 (Database Design)
> 对应文件: `prisma/schema.prisma`

### 2.1 数据模型

```prisma
// 用户模型
model User {
  id            Int       @id @default(autoincrement())
  username      String    @unique @db.VarChar(50)
  email         String    @unique @db.VarChar(100)
  passwordHash  String    @map("password_hash") @db.VarChar(255)
  avatarUrl     String?   @map("avatar_url") @db.VarChar(255)
  isActive      Boolean   @default(true) @map("is_active")
  
  // 关联
  userRoles     UserRole[]
  createdMatches Match[]
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  @@map("users")
}

// 角色模型
model Role {
  id          Int       @id @default(autoincrement())
  name        String    @unique @db.VarChar(50) // e.g. 'admin', 'user'
  description String?   @db.VarChar(255)
  
  // 关联
  userRoles       UserRole[]
  rolePermissions RolePermission[]

  @@map("roles")
}

// 权限模型
model Permission {
  id          Int       @id @default(autoincrement())
  resource    String    @db.VarChar(50)  // e.g. 'match', 'user'
  action      String    @db.VarChar(50)  // e.g. 'create', 'read'
  description String?   @db.VarChar(255)

  // 关联
  rolePermissions RolePermission[]

  @@unique([resource, action])
  @@map("permissions")
}

// 用户角色关联
model UserRole {
  userId Int @map("user_id")
  roleId Int @map("role_id")
  
  user User @relation(fields: [userId], references: [id])
  role Role @relation(fields: [roleId], references: [id])

  @@id([userId, roleId])
  @@map("user_roles")
}

// 角色权限关联
model RolePermission {
  roleId       Int @map("role_id")
  permissionId Int @map("permission_id")
  
  role       Role       @relation(fields: [roleId], references: [id])
  permission Permission @relation(fields: [permissionId], references: [id])

  @@id([roleId, permissionId])
  @@map("role_permissions")
}
```

## 3. 接口设计 (API Design)

### 3.1 Auth 模块
> 对应文件: `server/src/modules/auth/auth.controller.ts`

**DTO 定义**:
```typescript
export class RegisterDto {
    @IsString() @MinLength(3) username: string;
    @IsEmail() email: string;
    @IsString() @MinLength(6) password: string;
}

export class LoginDto {
    @IsString() username: string;
    @IsString() password: string;
}
```

**接口列表**:
| 方法 | 路径 | 描述 | 权限 |
|:---|:---|:---|:---|
| POST | /auth/register | 用户注册 | Public |
| POST | /auth/login | 用户登录 | Public |
| GET | /auth/profile | 获取当前用户信息 | Authenticated |
| POST | /auth/refresh | 刷新 Token (可选) | Authenticated |

### 3.2 Users 模块
> 对应文件: `server/src/modules/users/users.controller.ts`

**DTO 定义**:
```typescript
export class UpdateUserDto {
    @IsOptional() @IsString() avatarUrl?: string;
    @IsOptional() @IsString() oldPassword?: string;
    @IsOptional() @IsString() newPassword?: string;
}
```

**接口列表**:
| 方法 | 路径 | 描述 | 权限 |
|:---|:---|:---|:---|
| GET | /users | 获取用户列表 | Admin |
| GET | /users/:id | 获取特定用户信息 | Public |
| PATCH | /users/:id | 更新用户信息 | Self/Admin |
| DELETE | /users/:id | 删除/禁用用户 | Admin |
| POST | /users/:id/roles | 分配角色 | Admin |

## 4. 后端逻辑 (Backend Logic)

### 4.1 认证流程 (`AuthService`)
1. **Login**: 接收 `LoginDto` -> `validateUser` (查库 + bcrypt.compare) -> 生成 JWT -> 返回 Access Token。
2. **Register**: 接收 `RegisterDto` -> 检查唯一性 -> bcrypt.hash 密码 -> 创建 User -> 分配默认 Role ('user') -> 返回 User 信息。

### 4.2 权限控制 (`Guards`)
- **JwtAuthGuard**: 验证 Header 中的 Bearer Token，将解码后的 user 挂载到 request 对象。
- **RolesGuard**: 读取 Controller 方法上的 `@Roles()` 装饰器，检查 `request.user.roles` 是否匹配。
- **PermissionsGuard** (高级): 读取 `@Permissions()` 装饰器，检查用户是否拥有特定资源的操作权限。

## 5. 前端设计 (Frontend Design)
> 对应目录: `client/src/views/auth/`, `client/src/views/user/`

### 5.1 页面/路由
| 路由 | 页面组件 | 说明 |
|:---|:---|:---|
| /login | `views/auth/LoginPage.vue` | 登录页 |
| /register | `views/auth/RegisterPage.vue` | 注册页 |
| /profile | `views/user/ProfilePage.vue` | 个人中心 |
| /admin/users | `views/admin/UserManagement.vue` | 用户管理(管理员) |

### 5.2 状态管理 (`stores/auth.ts`)
- **State**:
    - `token`: string | null
    - `user`: UserInfo | null
    - `isAuthenticated`: boolean
- **Actions**:
    - `login(credentials)`: 调用 API，保存 token 到 localStorage，设置 user 状态。
    - `logout()`: 清除 token 和 user 状态，重定向到登录页。
    - `fetchProfile()`: 使用当前 token 获取最新用户信息。

### 5.3 核心组件
- `LoginForm.vue`: 用户名密码输入，验证规则。
- `RegisterForm.vue`: 注册表单。
- `UserAvatar.vue`: 头像展示组件，支持回退显示默认头像。

## 6. 测试计划 (Test Plan)
- [ ] **Unit Tests**:
    - `AuthService.validateUser`: 测试密码正确/错误情况。
    - `UsersService.create`: 测试重复用户名的错误处理。
- [ ] **E2E Tests**:
    - 完整注册流程: 注册 -> 登录 -> 获取 Profile。
    - 权限测试: 普通用户尝试访问 `/admin/users` 应返回 403。
