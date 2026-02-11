<template>
  <div class="dota2-stats">
    <t-card :bordered="false" class="stats-card">
      <div class="stats-header">
        <t-tag theme="primary" variant="light">Dota 2 Match Data</t-tag>
        <span class="duration">时长: {{ formatDuration(data.duration) }}</span>
      </div>

      <t-table
        :data="data.players"
        :columns="columns"
        row-key="player_slot"
        size="small"
        :pagination="null"
      >
        <template #hero="{ row }">
          <div class="hero-cell">
            <t-avatar size="32px" shape="round" :alt="`Hero ${row.hero_id}`">
              {{ row.hero_id }}
            </t-avatar>
            <span class="side-indicator" :class="row.player_slot < 128 ? 'radiant' : 'dire'"></span>
          </div>
        </template>
        <template #kda="{ row }">
          <span class="kda">
            {{ row.kills }} / <span class="death">{{ row.deaths }}</span> / {{ row.assists }}
          </span>
        </template>
      </t-table>
    </t-card>
  </div>
</template>

<script setup lang="ts">
import {  } from 'vue';

const props = defineProps<{
  data: any;
}>();

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const columns = [
  { colKey: 'hero', title: '英雄', cell: 'hero', width: 100 },
  { colKey: 'kda', title: 'K/D/A', cell: 'kda' },
  { colKey: 'gpm', title: 'GPM', width: 80 },
  { colKey: 'xpm', title: 'XPM', width: 80 },
];
</script>

<style scoped>
.dota2-stats {
  margin-top: 20px;
}

.stats-card {
  background: #f9fafb;
  border-radius: 12px;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.duration {
  font-size: 14px;
  color: #6b7280;
}

.hero-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.side-indicator {
  width: 4px;
  height: 20px;
  border-radius: 2px;
}

.radiant {
  background-color: #22c55e;
}

.dire {
  background-color: #ef4444;
}

.kda {
  font-weight: 600;
}

.death {
  color: #ef4444;
}
</style>
