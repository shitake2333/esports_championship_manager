<template>
  <MainLayout>
    <div class="league-detail-container">
      <t-loading :loading="loading">
        <div v-if="league" class="league-header">
          <div class="header-main">
            <t-button variant="text" @click="router.back()" class="back-btn">
              <template #icon><t-icon name="arrow-left" /></template>
              返回
            </t-button>
            <h1 class="league-title">{{ league.name }}</h1>
            <p class="league-game">{{ league.gameType.name }}</p>
          </div>
          
          <div class="invite-section">
            <t-popup content="点击复制邀请码(队长)">
              <t-tag theme="warning" variant="light" class="invite-tag" @click="copyCode(league.inviteCodeCaptain)">
                队长邀请码: {{ league.inviteCodeCaptain }}
              </t-tag>
            </t-popup>
            <t-popup content="点击复制邀请码(队员)">
              <t-tag theme="primary" variant="light" class="invite-tag" @click="copyCode(league.inviteCodePlayer)">
                队员邀请码: {{ league.inviteCodePlayer }}
              </t-tag>
            </t-popup>
          </div>
        </div>

        <t-tabs v-model="activeTab" class="league-tabs">
          <t-tab-panel value="tournaments" label="杯赛">
            <div class="tab-content">
              <div class="content-header">
                <h3>正在进行的杯赛</h3>
                <t-button size="small" theme="primary" @click="showCreateTournament = true">创建杯赛</t-button>
              </div>
              
              <t-list v-if="league?.tournaments.length">
                <t-list-item v-for="t in league.tournaments" :key="t.id">
                  <t-list-item-meta :title="t.title" :description="`赛制: ${formatter.format(t.format)} | 状态: ${t.stage}`" />
                  <template #action>
                    <t-button variant="text" theme="primary" @click="router.push(`/tournaments/${t.id}`)">详情</t-button>
                  </template>
                </t-list-item>
              </t-list>
              <div v-else class="empty-list">暂无杯赛</div>
            </div>
          </t-tab-panel>
          <t-tab-panel value="members" label="成员">
             <div class="tab-content">
              <t-table
                row-key="id"
                :data="league?.participants"
                :columns="memberColumns"
              >
                <template #user="{ row }">
                  <div class="user-info">
                    <t-avatar :image="row.user.avatarUrl">{{ row.user.username[0] }}</t-avatar>
                    <span>{{ row.user.username }}</span>
                  </div>
                </template>
              </t-table>
            </div>
          </t-tab-panel>
        </t-tabs>
      </t-loading>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MessagePlugin } from 'tdesign-vue-next';
import { Icon as TIcon } from 'tdesign-icons-vue-next';
import MainLayout from '../../layouts/MainLayout.vue';
import * as api from '../../api/championship';

const route = useRoute();
const router = useRouter();
const leagueId = Number(route.params.id);

const loading = ref(true);
const league = ref<any>(null);
const activeTab = ref('tournaments');
const showCreateTournament = ref(false);

const fetchDetails = async () => {
  try {
    loading.value = true;
    league.value = await api.getLeagueDetails(leagueId);
  } catch (error) {
    MessagePlugin.error('获取详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDetails);

const copyCode = (code: string) => {
  navigator.clipboard.writeText(code);
  MessagePlugin.success('邀请码已复制到剪贴板');
};

const memberColumns = [
  { colKey: 'user', title: '成员', width: 200 },
  { colKey: 'role', title: '角色', cell: (_: any, { row }: any) => row.role === 'captain' ? '队长' : '队员' },
  { colKey: 'matchesPlayed', title: '场次' },
  { colKey: 'matchesWon', title: '胜场' },
];

const formatter = {
  format: (f: string) => {
    const map: any = {
      'single_elimination': '单败淘汰',
      'double_elimination': '双败淘汰',
      'swiss': '瑞士轮'
    };
    return map[f] || f;
  }
};
</script>

<style scoped>
.league-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.league-header {
  background: white;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.back-btn {
  margin-bottom: 16px;
  padding-left: 0;
}

.league-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
}

.league-game {
  color: #666;
  margin-top: 4px;
}

.invite-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.invite-tag {
  cursor: pointer;
  padding: 8px 12px;
}

.league-tabs {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.tab-content {
  padding-top: 24px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.empty-list {
  text-align: center;
  padding: 40px;
  color: #999;
}
</style>
