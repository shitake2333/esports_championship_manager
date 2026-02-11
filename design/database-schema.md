# 数据库设计 (Database Schema)

## 1. ER Diagram

```mermaid
erDiagram
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : assigned_to
    Role ||--o{ RolePermission : has
    Permission ||--o{ RolePermission : includes
    
    User {
        int id PK
        string username
        string email
        string password_hash
        string avatar_url
        datetime created_at
    }

    GameType {
        int id PK
        string code "Unique (dota2)"
        string name
        int team_size
        string provider_key
    }

    League {
        int id PK
        string name
        int game_type_id FK
        int owner_id FK
    }

    League ||--o{ LeagueParticipant : has_members
    User ||--o{ LeagueParticipant : joins
    GameType ||--o{ League : supports

    Tournament {
        int id PK
        string title
        string stage "SETUP, RECRUITING..."
        string format "single_elimination..."
        int league_id FK
        json series_rules "{ default: 1, grand_final: 3 }" // Keys: default, round_of_8, semi_final, grand_final
    }

    League ||--o{ Tournament : organizes
    
    Team {
        int id PK
        string name
        int captain_id FK
    }

    Tournament ||--o{ Team : includes
    
    Match {
        int id PK
        int tournament_id FK
        int round
        int bo_format "1, 3, 5"
        int score_team_a
        int score_team_b
    }

    Tournament ||--o{ Match : contains
    
    MatchGame {
        int id PK
        int match_id FK
        int game_number
        json draft_data
        json stats_data
    }

    Match ||--o{ MatchGame : consists_of
```

## 2. Table Definitions

### 2.1 Identity & Access (User Module)

```prisma
model User {
  id            Int       @id @default(autoincrement())
  username      String    @unique @db.VarChar(50)
  email         String    @unique @db.VarChar(100)
  passwordHash  String    @map("password_hash") @db.VarChar(255)
  avatarUrl     String?   @map("avatar_url") @db.VarChar(255)
  isActive      Boolean   @default(true) @map("is_active")
  
  // Relations
  userRoles     UserRole[]
  leagues       LeagueParticipant[]
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  @@map("users")
}

model Role {
  id          Int      @id @default(autoincrement())
  name        String   @unique @db.VarChar(50)
  description String?  @db.VarChar(255)
  userRoles   UserRole[]
  rolePermissions RolePermission[]

  @@map("roles")
}

model Permission {
  id          Int      @id @default(autoincrement())
  resource    String   @db.VarChar(50) // e.g., 'match', 'user'
  action      String   @db.VarChar(50) // e.g., 'create', 'read'
  description String?
  rolePermissions RolePermission[]

  @@unique([resource, action])
  @@map("permissions")
}

model UserRole {
  userId Int @map("user_id")
  roleId Int @map("role_id")
  user   User @relation(fields: [userId], references: [id])
  role   Role @relation(fields: [roleId], references: [id])

  @@id([userId, roleId])
  @@map("user_roles")
}

model RolePermission {
  roleId       Int @map("role_id")
  permissionId Int @map("permission_id")
  role         Role       @relation(fields: [roleId], references: [id])
  permission   Permission @relation(fields: [permissionId], references: [id])

  @@id([roleId, permissionId])
  @@map("role_permissions")
}
```

### 2.2 System Configuration (Admin Module)

```prisma
model GameType {
  id          Int      @id @default(autoincrement())
  name        String   @unique @db.VarChar(50)
  code        String   @unique @db.VarChar(20)  // e.g., "dota2"
  teamSize    Int      @map("team_size")
  iconUrl     String?  @map("icon_url")
  officialSiteUrl String? @map("official_site_url")
  description String?
  
  // Env Config for Provider (e.g. API Keys)
  envConfig   Json?    @map("env_config") @default("{}")
  // Code Identifier for Polymorphic Provider
  providerKey String   @map("provider_key") 

  leagues     League[]

  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("game_types")
}
```

### 2.3 Championship Module

```prisma
// === League ===
model League {
  id          Int      @id @default(autoincrement())
  name        String   @db.VarChar(100)
  description String?
  ownerId     Int      @map("owner_id")
  
  gameTypeId  Int      @map("game_type_id")
  gameType    GameType @relation(fields: [gameTypeId], references: [id])
  
  inviteCodeCaptain String @unique @map("invite_code_captain") @default(uuid())
  inviteCodePlayer  String @unique @map("invite_code_player") @default(uuid())

  participants LeagueParticipant[]
  tournaments  Tournament[]

  @@map("leagues")
}

model LeagueParticipant {
  id        Int      @id @default(autoincrement())
  leagueId  Int      @map("league_id")
  userId    Int      @map("user_id")
  role      String   // 'captain', 'player'
  
  matchesPlayed  Int @default(0)
  matchesWon     Int @default(0)
  tournamentsWon Int @default(0)
  
  league League @relation(fields: [leagueId], references: [id])
  user   User   @relation(fields: [userId], references: [id])

  @@unique([leagueId, userId])
  @@map("league_participants")
}

// === Tournament ===
model Tournament {
  id          Int      @id @default(autoincrement())
  leagueId    Int      @map("league_id")
  title       String   
  
  stage       String   // 'SETUP', 'RECRUITING', 'PLAYER_DRAFT', 'PAIRING', 'MATCHES_ONGOING', 'ROUND_FINISHED', 'FINISHED'
  currentRound Int     @default(0) @map("current_round")
  
  format      String   // 'single_elimination', 'double_elimination'
  pairingMethod String // 'random', 'captain_pick'
  
  // Rules for BOx (Best Of) per stage
  // Keys: 'default', 'round_of_8', 'semi_final', 'grand_final'
  // e.g. { "default": 1, "grand_final": 3 }
  seriesRules Json?    @map("series_rules")
  
  startDate   DateTime @map("start_date")
  winnerTeamId Int?    @map("winner_team_id")

  league      League   @relation(fields: [leagueId], references: [id])
  teams       Team[]
  matches     Match[]
  
  @@map("tournaments")
}

// === Team (Temporary / Pickup Cup) ===
// NOTE: This model represents a temporary roster for a single tournament.
// It is NOT a persistent organization or clan.
model Team {
  id           Int      @id @default(autoincrement())
  tournamentId Int      @map("tournament_id")
  name         String
  captainId    Int      @map("captain_id")
  
  members      TeamMember[]
  tournament   Tournament @relation(fields: [tournamentId], references: [id])
  
  @@map("teams")
}

model TeamMember {
  teamId Int
  userId Int
  team   Team @relation(fields: [teamId], references: [id])
  user   User @relation(fields: [userId], references: [id])
  
  @@id([teamId, userId])
  @@map("team_members")
}

// === Match (Series) ===
model Match {
  id            Int      @id @default(autoincrement())
  tournamentId  Int      @map("tournament_id")
  
  teamAId       Int?     @map("team_a_id") 
  teamBId       Int?     @map("team_b_id")
  winnerTeamId  Int?     @map("winner_team_id")
  
  round         Int      
  bracketPos    Int      
  nextMatchId   Int?     @map("next_match_id") 
  loserMatchId  Int?     @map("loser_match_id") 
  
  status        String   // 'pending', 'ongoing', 'finished'
  startTime     DateTime?

  // Series Info
  boFormat      Int      @default(1) @map("bo_format")
  scoreTeamA    Int      @default(0) @map("score_team_a")
  scoreTeamB    Int      @default(0) @map("score_team_b")

  games         MatchGame[]
  tournament    Tournament @relation(fields: [tournamentId], references: [id])

  @@map("matches")
}

// === MatchGame (Individual Game) ===
model MatchGame {
  id            Int      @id @default(autoincrement())
  matchId       Int      @map("match_id")
  
  gameNumber    Int      @map("game_number") 
  winnerTeamId  Int?     @map("winner_team_id")
  
  status        String   // 'pending', 'drafting', 'ongoing', 'finished'
  startTime     DateTime?
  endTime       DateTime?
  
  // Provider Specific Data
  draftData     Json?    @map("draft_data") 
  statsData     Json?    @map("stats_data")
  
  match Match @relation(fields: [matchId], references: [id])

  @@map("match_games")
}
```
