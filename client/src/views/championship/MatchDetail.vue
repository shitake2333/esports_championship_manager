<template>
  <MainLayout>
    <div class="match-detail-container">
      <t-loading :loading="loading">
        <div v-if="match" class="match-content">
          <t-button variant="text" @click="router.back()">返回</t-button>
          
          <div class="match-header">
            <div class="team team-a">
              <t-avatar size="120px" :alt="match.teamA?.name">{{ match.teamA?.name?.[0] || 'A' }}</t-avatar>
              <h2>{{ match.teamA?.name || '待定' }}</h2>
            </div>
            
            <div class="score-board">
              <div class="match-vs">VS</div>
              <div class="score">{{ match.scoreTeamA }} : {{ match.scoreTeamB }}</div>
              <div class="bo-info">BO{{ match.boFormat }}</div>
              <t-tag :theme="match.status === 'finished' ? 'success' : 'primary'">{{ match.status }}</t-tag>
            </div>

            <div class="team team-b">
              <t-avatar size="120px" :alt="match.teamB?.name">{{ match.teamB?.name?.[0] || 'B' }}</t-avatar>
              <h2>{{ match.teamB?.name || '待定' }}</h2>
            </div>
          </div>

          <div class="games-section">
            <h3>单局对局 (Games)</h3>
            <t-list>
              <t-list-item v-for="game in match.games" :key="game.id">
                <template #header>Game {{ game.gameNumber }}</template>
                <div class="game-info">
                   <span v-if="game.status === 'finished'">胜者: {{ getTeamName(game.winnerTeamId) }}</span>
                   <span v-else>正在进行/等待开始</span>
                   
                   <!-- 动态加载具体的统计组件 -->
                   <div v-if="game.statsData" class="game-stats-container">
                      <component 
                        :is="getGameComponent(match.tournament.league.gameType.code)" 
                        :data="game.statsData" 
                      />
                   </div>
                </div>
                <template #action>
                  <t-space>
                    <t-button v-if="game.status !== 'finished'" size="small" @click="openResultModal(game)">录入结果</t-button>
                    <t-button v-if="game.externalMatchId" variant="outline" size="small" @click="handleSync(game.id)">同步数据</t-button>
                  </t-space>
                </template>
              </t-list-item>
            </t-list>
          </div>
        </div>
      </t-loading>

      <t-dialog
        v-model:visible="showModal"
        header="录入单局结果"
        :on-confirm="submitResult"
      >
        <t-form :data="resultData">
          <t-form-item label="获胜队伍">
            <t-radio-group v-model="resultData.winnerTeamId">
              <t-radio :value="match?.teamAId">{{ match?.teamA?.name }}</t-radio>
              <t-radio :value="match?.teamBId">{{ match?.teamB?.name }}</t-radio>
            </t-radio-group>
          </t-form-item>
        </t-form>
      </t-dialog>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, defineAsyncComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MessagePlugin } from 'tdesign-vue-next';
import MainLayout from '../../layouts/MainLayout.vue';
import * as api from '../../api/championship';
import * as gamesApi from '../../api/games';

const route = useRoute();
const router = useRouter();
const matchId = Number(route.params.id);

const loading = ref(true);
const match = ref<any>(null);
const showModal = ref(false);
const currentId = ref<number | null>(null);

const resultData = reactive({
  winnerTeamId: null as number | null,
});

const fetchDetails = async () => {
  try {
    loading.value = true;
    match.value = await api.getMatchDetails(matchId);
  } catch (error) {
    MessagePlugin.error('获取详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDetails);

const getTeamName = (id: number) => {
   if (id === match.value.teamAId) return match.value.teamA?.name;
   if (id === match.value.teamBId) return match.value.teamB?.name;
   return '未知';
};

const openResultModal = (game: any) => {
   currentId.value = game.id;
   showModal.value = true;
};

const submitResult = async () => {
   if (!resultData.winnerTeamId || !currentId.value) return;
   try {
      await api.submitGameResult(currentId.value, resultData as any);
      MessagePlugin.success('结果已保存');
      showModal.value = false;
      fetchDetails();
   } catch (error: any) {
      MessagePlugin.error(error.response?.data?.message || '保存失败');
   }
};

const handleSync = async (gameId: number) => {
  try {
    await gamesApi.syncMatchResult(gameId);
    MessagePlugin.success('数据同步成功');
    fetchDetails();
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || '同步失败');
  }
};

const getGameComponent = (code: string) => {
  if (code === 'dota2') {
    return defineAsyncComponent(() => import('../../games/dota2/MatchStats.vue'));
  }
  return null;
};
</script>

<style scoped>
.match-detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 24px;
}

.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 40px 0;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.06);
}

.team {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.score-board {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.match-vs {
  font-size: 24px;
  font-weight: 800;
  color: #9ca3af;
}

.score {
  font-size: 64px;
  font-weight: 900;
  color: #111827;
  line-height: 1;
  margin: 12px 0;
}

.bo-info {
  font-size: 16px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 8px;
}

.games-section {
  background: white;
  padding: 32px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
</style>
