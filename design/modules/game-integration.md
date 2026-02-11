# 游戏集成模块设计 (Game Integration Design)

## 1. 模块概述
**功能描述**: 提供通用的游戏接入层，通过**多态 (Polymorphism)** 机制支持不同游戏的差异化逻辑。
**核心思想**: 每个游戏 (Dota2, LoL) 都有一个对应的后端 `Provider` 类和前端组件集，系统通过统一接口与这些 Provider 交互。

## 2. 架构设计

### 2.1 类图设计 (Class Diagram)

```mermaid
classDiagram
    class GameService {
        +getProvider(gameCode: string): IGameProvider
    }

    class IGameProvider {
        <<interface>>
        +getMetadata(): GameMetadata
        +verifyPlayer(identity: string): Promise<boolean>
        +syncMatchResult(matchGameId: string): Promise<MatchResultData>
        +parseMatchStats(statsData: any): GameSpecificStats 
        +getStatComponent(): string // Return Vue component name
    }

    class Dota2GameProvider {
        +getMetadata()
        +verifyPlayer()
        +syncMatchResult()
        -fetchSteamApi()
    }

    class LoLGameProvider {
        +getMetadata()
        +verifyPlayer()
        +syncMatchResult()
        -fetchRiotApi()
    }

    GameService --> IGameProvider
    IGameProvider <|.. Dota2GameProvider
    IGameProvider <|.. LoLGameProvider
```

### 2.2 数据接口定义

```typescript
// 1. 游戏元数据
interface GameMetadata {
  roles: string[];      // e.g. ['Carry', 'Support']
  statKeys: string[];   // e.g. ['kda', 'gpm', 'cs']
}

// 2. 比赛结果数据 (Generic Wrapper)
interface MatchResultData {
  winner: 'unknown' | 'team_a' | 'team_b';
  durationSeconds: number;
  
  // 原始数据 (存储在 MatchGame.statsData)
  // 由 GameProvider.parseMatchStats() 解析
  statsData: Record<string, any>;
}

// 3. 游戏特定统计接口 (Example)
interface Dota2MatchStats {
  radiant_win: boolean;
  players: Array<{
    hero_id: number;
    kills: number;
    deaths: number;
    assists: number;
    gpm: number;
    items: number[];
  }>;
}
```

## 3. 接口设计 (API Design)
> 对应文件: `server/src/modules/games/games.controller.ts`

| 方法 | 路径 | 描述 |
|:---|:---|:---|
| GET | /games/:code/metadata | 获取游戏元数据 (角色, 统计项) |
| POST | /games/:code/verify-player | 验证玩家账号有效性 |
| POST | /games/:code/sync-match/:matchId | (Admin) 手动触发结果同步 |

## 4. 前端集成 (Frontend Integration)

### 4.1 动态组件加载
在比赛详情页 (`MatchDetail.vue`)，根据 `gameType.code` 动态渲染统计组件。

```html
<template>
  <div class="match-stats">
    <!-- 动态加载具体的统计组件 -->
    <component 
      :is="gameStatComponent" 
      :data="match.draftData" 
    />
  </div>
</template>

<script setup>
const gameStatComponent = computed(() => {
  switch (props.gameCode) {
    case 'dota2': return defineAsyncComponent(() => import('@/games/dota2/MatchStats.vue'));
    case 'lol': return defineAsyncComponent(() => import('@/games/lol/MatchStats.vue'));
    default: return DefaultMatchStats;
  }
});
</script>
```

### 4.2 游戏组件库
每个接入的游戏需要在前端维护一个目录：
- `client/src/games/dota2/`
    - `MatchStats.vue`: 局内数据展示 (KDA, GPM, 装备栏)。
    - `PlayerProfile.vue`: 个人英雄数据展示。
    - `DraftPanel.vue`: BP 模拟器。

## 5. 扩展流程 (How to add a new game)
1. **后端**:
    - 在 `server/src/games/providers/` 下创建 `NewGameProvider.ts`。
    - 实现 `IGameProvider` 接口。
    - 在 `GameService` 中注册。
2. **前端**:
    - 在 `client/src/games/` 下创建组件目录。
    - 实现必要的 Vue 组件。
3. **配置**:
    - 在 Admin 面板添加该游戏，设置 `code` 与 Provider 对应。
