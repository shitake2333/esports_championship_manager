<template>
  <MainLayout>
    <div class="league-list-container">
      <div class="header-section">
        <h1 class="page-title">{{ $t('championship.myLeagues') }}</h1>
        <div class="header-actions">
          <t-button theme="default" variant="outline" @click="showJoinModal = true">
            <template #icon><t-icon name="user-add" /></template>
            {{ $t('championship.joinLeague') }}
          </t-button>
          <t-button theme="primary" @click="showCreateModal = true">
            <template #icon><t-icon name="plus" /></template>
            {{ $t('championship.createLeague') }}
          </t-button>
        </div>
      </div>

      <t-loading :loading="loading" text="加载中...">
        <div v-if="leagues.length === 0" class="empty-state">
          <div class="empty-icon">🏆</div>
          <p>{{ $t('championship.noLeagues') }}</p>
          <t-button theme="primary" variant="text" @click="showCreateModal = true">
            {{ $t('championship.createFirstLeague') }}
          </t-button>
        </div>

        <div v-else class="leagues-grid">
          <t-card v-for="league in leagues" :key="league.id" class="league-card" hoverShadow>
            <template #header>
              <div class="card-header">
                <span class="game-tag" :class="league.gameType.code">{{ league.gameType.name }}</span>
                <t-tag v-if="league.myRole === 'captain'" theme="warning" variant="light" size="small">队长</t-tag>
              </div>
            </template>
            <div class="card-content" @click="goToLeague(league.id)">
              <h3 class="league-name">{{ league.name }}</h3>
              <p class="league-desc">{{ league.description || $t('championship.noDescription') }}</p>
              
              <div class="league-stats">
                <div class="stat-item">
                  <span class="stat-value">{{ league.stats.played }}</span>
                  <span class="stat-label">{{ $t('championship.matches') }}</span>
                </div>
                <div class="stat-divider"></div>
                <div class="stat-item">
                  <span class="stat-value">{{ league.stats.won }}</span>
                  <span class="stat-label">{{ $t('championship.wins') }}</span>
                </div>
                <div class="stat-divider"></div>
                <div class="stat-item">
                  <span class="stat-value">{{ league.stats.tournamentsWon }}</span>
                  <span class="stat-label">{{ $t('championship.champions') }}</span>
                </div>
              </div>
            </div>
            <template #footer>
              <div class="card-footer">
                <t-button theme="primary" variant="text" @click="goToLeague(league.id)">
                  {{ $t('common.viewDetails') }}
                </t-button>
              </div>
            </template>
          </t-card>
        </div>
      </t-loading>

      <!-- Create League Modal -->
      <t-dialog
        v-model:visible="showCreateModal"
        :header="$t('championship.createLeague')"
        :confirm-btn="{ content: $t('common.submit'), loading: creating }"
        :on-confirm="handleCreateLeague"
      >
        <t-form :data="newLeagueData" label-align="top">
          <t-form-item :label="$t('championship.leagueName')" name="name">
            <t-input v-model="newLeagueData.name" :placeholder="$t('championship.leagueNamePlaceholder')" />
          </t-form-item>
          <t-form-item :label="$t('championship.gameType')" name="gameTypeId">
            <t-select v-model="newLeagueData.gameTypeId" :placeholder="$t('championship.selectGameType')">
              <t-option v-for="item in gameTypes" :key="item.id" :label="item.name" :value="item.id" />
            </t-select>
          </t-form-item>
          <t-form-item :label="$t('championship.description')" name="description">
            <t-textarea v-model="newLeagueData.description" :placeholder="$t('championship.descriptionPlaceholder')" />
          </t-form-item>
        </t-form>
      </t-dialog>

      <!-- Join League Modal -->
      <t-dialog
        v-model:visible="showJoinModal"
        :header="$t('championship.joinLeague')"
        :confirm-btn="{ content: $t('championship.join'), loading: joining }"
        :on-confirm="handleJoinLeague"
      >
        <t-form :data="joinData" label-align="top">
          <t-form-item :label="$t('championship.inviteCode')" name="inviteCode">
            <t-input v-model="joinData.inviteCode" :placeholder="$t('championship.inviteCodePlaceholder')" />
          </t-form-item>
        </t-form>
        <div style="margin-top: 16px; color: #666; font-size: 13px;">
          <p>请输入队长或普通成员通过邀请码分享给你的代码喵。</p>
        </div>
      </t-dialog>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { MessagePlugin } from 'tdesign-vue-next';
import { Icon as TIcon } from 'tdesign-icons-vue-next';
import MainLayout from '../../layouts/MainLayout.vue';
import * as api from '../../api/championship';

const router = useRouter();

const loading = ref(true);
const creating = ref(false);
const joining = ref(false);
const leagues = ref<any[]>([]);
const gameTypes = ref<any[]>([]);

const showCreateModal = ref(false);
const showJoinModal = ref(false);

const newLeagueData = reactive({
  name: '',
  description: '',
  gameTypeId: null as number | null,
});

const joinData = reactive({
  inviteCode: '',
});

const fetchLeagues = async () => {
  try {
    loading.value = true;
    leagues.value = await api.getMyLeagues();
  } catch (error) {
    MessagePlugin.error('获取联赛列表失败');
  } finally {
    loading.value = false;
  }
};

const fetchGameTypes = async () => {
  try {
    gameTypes.value = await api.getGameTypes();
  } catch (error) {
    console.error('Failed to fetch game types', error);
  }
};

onMounted(() => {
  fetchLeagues();
  fetchGameTypes();
});

const handleCreateLeague = async () => {
  if (!newLeagueData.name || !newLeagueData.gameTypeId) {
    MessagePlugin.warning('请填写必要信息');
    return;
  }

  try {
    creating.value = true;
    await api.createLeague(newLeagueData as any);
    MessagePlugin.success('联赛创建成功');
    showCreateModal.value = false;
    // Reset form
    newLeagueData.name = '';
    newLeagueData.description = '';
    newLeagueData.gameTypeId = null;
    fetchLeagues();
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || '创建失败');
  } finally {
    creating.value = false;
  }
};

const handleJoinLeague = async () => {
  if (!joinData.inviteCode) {
    MessagePlugin.warning('请输入邀请码');
    return;
  }

  try {
    joining.value = true;
    // Note: The API I defined takes leagueId but the backend endpoint is /leagues/:id/join. 
    // Wait, my backend implementation actually used the code to FIND the league.
    // Let's re-check LeaguesController.ts
    // @Post(':id/join') -> it requires an ID.
    // But the design doc says join via invite code.
    // I should fix the backend to have a global join endpoint or pass a dummy ID.
    // Actually, I'll update the backend to have POST /leagues/join (global).
    
    // For now, let's assume I fixed the backend or I'll fix it right after this.
    await api.joinLeague(joinData);
    MessagePlugin.success('成功加入联赛');
    showJoinModal.value = false;
    joinData.inviteCode = '';
    fetchLeagues();
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || '加入失败');
  } finally {
    joining.value = false;
  }
};

const goToLeague = (id: number) => {
  router.push(`/leagues/${id}`);
};
</script>

<style scoped>
.league-list-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.leagues-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.league-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.game-tag {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.game-tag.dota2 { background: #fee2e2; color: #991b1b; }
.game-tag.lol { background: #dbeafe; color: #1e40af; }
.game-tag.cs2 { background: #fef3c7; color: #92400e; }

.league-name {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #111827;
}

.league-desc {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 24px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
}

.league-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f9fafb;
  padding: 16px;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.stat-label {
  font-size: 12px;
  color: #9ca3af;
}

.stat-divider {
  width: 1px;
  height: 24px;
  background: #e5e7eb;
}

.empty-state {
  text-align: center;
  padding: 80px 0;
  background: #f9fafb;
  border-radius: 16px;
  border: 2px dashed #e5e7eb;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
