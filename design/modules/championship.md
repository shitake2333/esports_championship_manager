# 赛事与比赛模块设计 (Championship & Match Design)

## 1. 模块概述
**功能描述**: 系统的核心模块，负责管理 **联赛 (League)**、**锦标赛 (Tournament)** 和 **比赛 (Match)**。
**主要特性**:
- **联赛体系**: 长期运营的社区，支持成员邀请制。
- **多赛制支持**: 单败淘汰、双败淘汰、瑞士轮。
- **路人杯模式 (Pickup Cup)**: 战队为锦标赛临时组建，不支持长期战队/公会功能。
- **选人组队 (Draft)**: 队长选人模式 (Captain Draft)，临赛组建队伍。
- **电竞流程**: 完整的 BP (Ban/Pick) 和比分录入。
- **数据统计**: 联赛维度的积分和胜率统计。

## 2. 数据库设计 (Database Design)
> 对应文件: `prisma/schema.prisma`

### 2.1 数据模型

```prisma
// === 联赛层 (League Layer) ===

model League {
  id          Int      @id @default(autoincrement())
  name        String   @db.VarChar(100)
  description String?
  ownerId     Int      @map("owner_id") // 盟主
  
  // 关联配置
  gameTypeId  Int      @map("game_type_id")
  gameType    GameType @relation(fields: [gameTypeId], references: [id])
  
  // 邀请码
  inviteCodeCaptain String @unique @map("invite_code_captain") @default(uuid())
  inviteCodePlayer  String @unique @map("invite_code_player") @default(uuid())

  // 关联
  participants LeagueParticipant[]
  tournaments  Tournament[]

  @@map("leagues")
}

model LeagueParticipant {
  id        Int      @id @default(autoincrement())
  leagueId  Int      @map("league_id")
  userId    Int      @map("user_id")
  role      String   // 'captain', 'player'
  
  // 统计数据
  matchesPlayed  Int @default(0)
  matchesWon     Int @default(0)
  tournamentsWon Int @default(0)
  
  league League @relation(fields: [leagueId], references: [id])
  user   User   @relation(fields: [userId], references: [id])

  @@unique([leagueId, userId])
  @@map("league_participants")
}

// === 锦标赛层 (Tournament Layer) ===

model Tournament {
  id          Int      @id @default(autoincrement())
  leagueId    Int      @map("league_id")
  title       String   
  status      String   // DEPRECATED: use 'stage' instead
  stage       String   // 'SETUP', 'RECRUITING', 'PLAYER_DRAFT', 'PAIRING', 'MATCHES_ONGOING', 'ROUND_FINISHED', 'FINISHED'
  currentRound Int     @default(0) @map("current_round")
  
  format      String   // 'single_elimination', 'double_elimination', 'swiss'
  pairingMethod String // 'random', 'captain_pick', 'seed_optimized'
  
  // 赛制规则 (JSON)
  // Keys: 'default', 'round_of_8', 'semi_final', 'grand_final'
  // 定义不同阶段的 BO 规则，如: { "default": 1, "grand_final": 3 }
  seriesRules Json?    @map("series_rules")
  
  startDate   DateTime @map("start_date")
  winnerTeamId Int?    @map("winner_team_id")

  // 关联
  league      League   @relation(fields: [leagueId], references: [id])
  teams       Team[]
  matches     Match[]
  
  @@map("tournaments")
}

// 临时战队 (仅在单次锦标赛有效 - Pickup Cup Model)
model Team {
  id           Int      @id @default(autoincrement())
  tournamentId Int      @map("tournament_id")
  name         String
  captainId    Int      @map("captain_id") // 关联 LeagueParticipant 或 User
  
  // 队员 (JSON 数组存储 id 列表，或创建 TeamMember 关联表)
  // 简单起见，这里假设使用关联表
  members      TeamMember[]
  
  @@map("teams")
}

model TeamMember {
  teamId Int
  userId Int
  @@id([teamId, userId])
  @@map("team_members")
}

// === 比赛层 (Match Layer) ===

model Match {
  id            Int      @id @default(autoincrement())
  tournamentId  Int      @map("tournament_id")
  
  // 对阵信息
  teamAId       Int?     @map("team_a_id") 
  teamBId       Int?     @map("team_b_id")
  winnerTeamId  Int?     @map("winner_team_id")
  
  // 赛程位置
  round         Int      
  bracketPos    Int      
  nextMatchId   Int?     @map("next_match_id") 
  loserMatchId  Int?     @map("loser_match_id") 
  
  status        String   // 'pending', 'ongoing', 'finished'
  startTime     DateTime?

  // Series (番战) 信息
  boFormat      Int      @default(1) @map("bo_format") // 1, 3, 5, 7
  scoreTeamA    Int      @default(0) @map("score_team_a")
  scoreTeamB    Int      @default(0) @map("score_team_b")

  // 关联小局
  games         MatchGame[]

  @@map("matches")
}

model MatchGame {
  id            Int      @id @default(autoincrement())
  matchId       Int      @map("match_id")
  
  gameNumber    Int      @map("game_number") // 第几局 (1, 2, 3...)
  winnerTeamId  Int?     @map("winner_team_id")
  
  status        String   // 'pending', 'drafting', 'ongoing', 'finished'
  startTime     DateTime?
  endTime       DateTime?
  
  // BP 数据 (JSON)
  draftData     Json?    @map("draft_data") 
  
  // 比赛统计数据 (JSON)
  statsData     Json?    @map("stats_data")
  
  match Match @relation(fields: [matchId], references: [id])

  @@map("match_games")
}
```

## 3. 接口设计 (API Design)

### 3.1 联赛 API
| 方法 | 路径 | 描述 |
|:---|:---|:---|
| POST | /leagues | 创建联赛 |
| POST | /leagues/:id/join | 通过 code 加入联赛 |
| GET | /leagues/:id/stats | 获取积分榜 |

### 3.2 锦标赛 API
| 方法 | 路径 | 描述 |
|:---|:---|:---|
| POST | /leagues/:id/tournaments | 开启新赛程 |
| POST | /tournaments/:id/draft/pool | 获取可选人员池 |
| POST | /tournaments/:id/draft/pick | 队长选人接口 |
| POST | /tournaments/:id/start | 结束组队，生成对阵 |

### 3.3 比赛 API
| 方法 | 路径 | 描述 |
|:---|:---|:---|
| GET | /tournaments/:id/bracket | 获取对阵图数据 |
| POST | /matches/:id/draft/action | 提交 BP 操作 |
| POST | /matches/:id/draft/action | 提交 BP 操作 |
| POST | /matches/:id/result | 提交比分 |
| POST | /matches/:id/force-result | (Admin) 强制判胜/结束比赛 |

## 4. 核心逻辑 (Core Logic)

### 4.1 选人流程 (Captain Draft)
1.  **初始化**: 只有联赛中的 `captain` 角色可以成为 Team Leader。
2.  **选人**: 轮询制 (Snake Draft: 1-2-2-1 或 Fixed: 1-2-1-2)。
3.  **限制**: 队伍人数达到 `GameType.teamSize` 时停止选人。

### 4.2 对阵生成 (Bracket & Pairing)
- **Pairing Method 控制**:
    - **Random**: 系统根据种子循序或随机洗牌生成对阵树，一次性生成所有轮次（Single Elimination）。
    - **Captain Pick (Dynamic)**: 每一轮比赛开始前，增加 **对手挑选环节 (Opponent Draft)**。
        - **Round 1**: 所有队伍进入池中，种子顺位高的队长(或上轮表现好的)优先挑选对手。
        - **Round N**: 上一轮晋级的队伍重新进入池中，再次进行挑选。
        - **轮空处理**: 若队伍数为奇数，挑选剩下的最后一只队伍自动轮空 (Bye)。

### 4.3 核心流程状态机
1. **组队阶段 (Team Draft)**: 队长选人。
2. **对阵阶段 (Pairing)**:
    - If `pairingMethod == 'random'`: 系统生成 Bracket，进入比赛。
    - If `pairingMethod == 'captain_pick'`: 进入 **Opponent Draft** 房间 -> 挑选完成 -> 生成本轮 Matches -> 比赛 -> 本轮结束 -> 回到 Pairing。

### 4.4 锦标赛状态机 (Tournament State Machine)
锦标赛的生命周期由严格的状态机驱动，决定了**当前状态页面 (Status Page)** 的展示内容。

| 阶段 (Stage) | 描述 | 状态页展示 | 流转触发 (Trigger) |
|:---|:---|:---|:---|
| **SETUP** | 初始状态，管理员配置参数 | 等待配置 | **手动**: 管理员点击 [发布/开启报名] |
| **RECRUITING** | 报名阶段，玩家加入 | 报名列表 & 邀请码 | **手动**: 管理员点击 [锁定名单 & 开始选人] |
| **PLAYER_DRAFT** | 队长挑选队员 | 选人房 (Draft Board) | **手动/自动**: 所有战队满员 OR 管理员点击 [结束选人] |
| **PAIRING** | 对阵生成/对手挑选 | 倒计时 / 挑选对手界面 | **手动**: 对阵生成完毕，管理员点击 [开启本轮] |
| **MATCHES_ONGOING** | 比赛进行中，录入比分 | 实时比分板 & 对阵图 | **自动**: 本轮所有 Match 均决出胜者 |
| **ROUND_FINISHED** | 本轮结束，展示晋级结果 | 晋级动画 / 休息倒计时 | **手动/自动**: 管理员点击 [下一轮] OR 倒计时结束 |
| **FINISHED** | 锦标赛结束 | 冠军展示 / 颁奖台 | - |

> **注意**:
> - `MATCHES_ONGOING` -> `ROUND_FINISHED` 的跳转通常是自动的，但管理员可以强制干预。
> - `ROUND_FINISHED` -> `PAIRING` (Next Round) 需要判断是否是最后一轮，如果是则跳转 `FINISHED`。

## 5. 前端设计 (Frontend Design)

### 5.1 页面结构
- **LeagueHome**: 联赛主页，显示积分榜 `LeagueRankTable`。
- **TournamentDetail**:
    - Tabs: `DraftRoom` (选人), `Bracket` (对阵), `Matches` (列表)。
- **MatchRoom**:
    - BP 阶段: `BanPickUI` (Dota2 风格).
    - 结算阶段: `ResultForm`.

### 5.2 状态管理 (`useTournamentStore`)
- 该 Store 需要处理复杂的 WebSocket 消息，同步 Draft 和 Match 状态。

## 6. 测试计划
- [ ] **Data Integrity**: 确保删掉 Tournament 不会删掉 User。
- [ ] **Algorithm**: 单元测试 5/6/7/8 支队伍时的对阵树生成是否正确。
