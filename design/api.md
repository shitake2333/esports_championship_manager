# API 接口设计 (API Design)

## 1. 通用规范
- **Base URL**: `/api` (后端服务默认路径)
- **API Documentation (Swagger)**: `/api/docs`
- **Response Format**:
  ```json
  {
    "statusCode": 200,
    "message": "success",
    "data": { ... }
  }
  ```
- **Authentication**: Bearer Token (JWT)
- **Timezone**: UTC

## 2. 公共模块 (Common)

### POST /common/upload
- **Desc**: 上传文件 (图片/图标)
- **Body**: `Multipart/Form-Data` { file }
- **Response**: `{ url: "..." }`

## 3. 认证模块 (Auth)

### POST /auth/register
- **Desc**: 用户注册
- **Body**: `{ username, email, password }`

### POST /auth/login
- **Desc**: 用户登录，返回 JWT
- **Body**: `{ username, password }`

### GET /auth/profile
- **Desc**: 获取当前用户信息 (需要 Auth)

### POST /auth/refresh
- **Desc**: 刷新 Token (可选)

## 3. 用户管理 (Users)

### GET /users
- **Desc**: 获取用户列表 (Admin Only)

### GET /users/:id
- **Desc**: 获取特定用户信息

### PATCH /users/:id
- **Desc**: 更新用户信息 (Avatar, Password)
- **Body**: `{ avatarUrl, oldPassword, newPassword }`

### POST /users/:id/roles
- **Desc**: 分配角色 (Admin Only)
- **Body**: `{ roleId: 1 }`

## 4. 后台管理 (Admin)

### GET /admin/games
- **Desc**: 获取系统支持的所有游戏类型
- **Permission**: Public

### POST /admin/games
- **Desc**: 添加新游戏 (Admin Only)
- **Body**: `{ name, code, teamSize, providerKey, officialSiteUrl }`

### PATCH /admin/games/:id
- **Desc**: 更新游戏配置
- **Body**: `{ envConfig, ... }`

## 5. 游戏集成 (Game Integration)

### GET /games/:code/metadata
- **Desc**: 获取指定游戏 (e.g. 'dota2') 的元数据 (角色列表, 统计字段)
- **Response**: `{ roles: [], statKeys: [] }`

### POST /games/:code/verify-player
- **Desc**: 验证玩家账号
- **Body**: `{ identity: "steam_id_123" }`

### POST /games/:code/sync-match/:matchGameId
- **Desc**: (Admin/System) 触发同步指定小局的比赛结果
- **Body**: `{}`

## 6. 联赛 (League)

### POST /leagues
- **Desc**: 创建联赛
- **Body**: `{ name, gameTypeId, description }`

### POST /leagues/:id/join
- **Desc**: 加入联赛
- **Body**: `{ inviteCode: "..." }`

### GET /leagues/:id
- **Desc**: 获取联赛详情 (包含成员列表、赛事列表)

## 7. 锦标赛 (Tournament)

### POST /leagues/:id/tournaments
- **Desc**: 在联赛中创建锦标赛
- **Body**: 
  ```json
  {
    "title": "Season 1",
    "format": "single_elimination",
    "pairingMethod": "captain_pick",
    "format": "single_elimination",
    "pairingMethod": "captain_pick",
    "seriesRules": { "default": 1, "grand_final": 3 },
    "startDate": "..."
  }
  ```

### POST /tournaments/:id/draft/pick
- **Desc**: (Captain) 组队阶段选人
- **Body**: `{ pickedUserId: 123 }`

### POST /tournaments/:id/start
- **Desc**: (Admin) 结束组队，生成首轮对阵
- **Body**: `{}`

## 8. 比赛 (Match & Series)

### GET /tournaments/:id/bracket
- **Desc**: 获取对阵图数据 (包含所有 Matches 和 MatchGames)

### POST /matches/:matchGameId/draft
- **Desc**: (Captain) 提交 MatchGame 的 BP 数据
- **Body**: `{ draftData: {...} }`

### POST /matches/:matchGameId/result
- **Desc**: (System/Admin) 提交 MatchGame 的比赛结果 (如果不走 API 自动同步)
- **Desc**: (System/Admin) 提交 MatchGame 的比赛结果 (如果不走 API 自动同步)
- **Body**: `{ winnerTeamId, statsData }`

### POST /matches/:matchId/force-result
- **Desc**: (Admin Only) 强制设置比赛结果/结束比赛
- **Body**: `{ winnerTeamId, endSeries: true }`


## 9. WebSocket Events (Example)
- `match_update`: 推送比分、BP 实时变更
- `tournament_stage_change`: 推送锦标赛阶段变更
