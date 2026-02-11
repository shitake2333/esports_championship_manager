<template>
  <MainLayout>
    <div class="tournament-detail-container">
      <t-loading :loading="loading">
        <div v-if="tournament" class="tournament-content">
          <div class="header">
            <t-button variant="text" @click="router.back()">返回</t-button>
            <h1>{{ tournament.title }}</h1>
            <t-tag :theme="getStatusTheme(tournament.stage)">{{ tournament.stage }}</t-tag>
          </div>

          <t-tabs v-model="activeTab">
            <t-tab-panel value="bracket" label="对局表">
               <div class="bracket-view">
                  <div v-if="tournament.matches.length" class="matches-list">
                     <t-list>
                        <t-list-item v-for="match in tournament.matches" :key="match.id">
                           <div class="match-item" @click="router.push(`/matches/${match.id}`)">
                              <span class="round">R{{ match.round }}</span>
                              <div class="teams">
                                 <span :class="{ winner: match.winnerTeamId === match.teamAId }">{{ match.teamA?.name || '待定' }}</span>
                                 <span class="vs">VS</span>
                                 <span :class="{ winner: match.winnerTeamId === match.teamBId }">{{ match.teamB?.name || '待定' }}</span>
                              </div>
                              <span class="score">{{ match.scoreTeamA }} : {{ match.scoreTeamB }}</span>
                           </div>
                        </t-list-item>
                     </t-list>
                  </div>
                  <div v-else class="empty-bracket">赛程尚未生成</div>
               </div>
            </t-tab-panel>
            <t-tab-panel value="teams" label="参赛队伍">
               <div class="teams-tab">
                  <div class="content-header">
                     <h3>战队列表 ({{ tournament.teams.length }})</h3>
                     <t-button v-if="tournament.stage === 'SETUP'" size="small" @click="showAddTeam = true">添加战队</t-button>
                  </div>
                  <t-list>
                     <t-list-item v-for="team in tournament.teams" :key="team.id">
                        {{ team.name }} (队长: {{ team.captainId }})
                     </t-list-item>
                  </t-list>
               </div>
            </t-tab-panel>
          </t-tabs>
          
          <div v-if="tournament.stage === 'SETUP'" class="actions">
            <t-button theme="primary" @click="handleStart">启动比赛</t-button>
          </div>
        </div>
      </t-loading>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MessagePlugin } from 'tdesign-vue-next';
import MainLayout from '../../layouts/MainLayout.vue';
import * as api from '../../api/championship';

const route = useRoute();
const router = useRouter();
const tournamentId = Number(route.params.id);

const loading = ref(true);
const tournament = ref<any>(null);
const activeTab = ref('bracket');
const showAddTeam = ref(false);

const fetchDetails = async () => {
  try {
    loading.value = true;
    tournament.value = await api.getTournamentDetails(tournamentId);
  } catch (error) {
    MessagePlugin.error('获取详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDetails);

const handleStart = async () => {
   try {
      await api.startTournament(tournamentId);
      MessagePlugin.success('比赛已启动');
      fetchDetails();
   } catch (error: any) {
      MessagePlugin.error(error.response?.data?.message || '启动失败');
   }
};

const getStatusTheme = (stage: string): any => {
   const map: any = {
      'SETUP': 'default',
      'MATCHES_ONGOING': 'primary',
      'FINISHED': 'success'
   };
   return map[stage] || 'default';
};
</script>

<style scoped>
.tournament-detail-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 24px;
}

.match-item {
   display: flex;
   width: 100%;
   align-items: center;
   gap: 24px;
   padding: 12px;
   cursor: pointer;
}

.teams {
   flex: 1;
   display: flex;
   justify-content: center;
   gap: 16px;
   font-weight: 600;
}

.winner {
   color: #ed7b2f;
}

.vs {
   color: #999;
   font-size: 12px;
}

.score {
   font-family: monospace;
   font-size: 18px;
   font-weight: 700;
}

.actions {
   margin-top: 32px;
   display: flex;
   justify-content: center;
}
</style>
