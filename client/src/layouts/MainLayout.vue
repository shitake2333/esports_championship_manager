<template>
  <t-layout class="main-layout">
    <t-header class="main-header">
      <div class="header-content">
        <div class="header-left">
          <router-link to="/" class="logo">
            <span class="logo-icon">🎮</span>
            <span class="logo-text">{{ $t('common.appName') }}</span>
          </router-link>
        </div>
        <div class="header-center">
          <t-menu mode="horizontal" :value="currentRoute" class="main-nav">
            <t-menu-item value="/" :to="{ path: '/' }">
              {{ $t('common.home') }}
            </t-menu-item>
            <t-menu-item value="/leagues" :to="{ path: '/leagues' }">
              {{ $t('nav.leagues') }}
            </t-menu-item>
            <t-menu-item value="/matches" :to="{ path: '/matches' }">
              {{ $t('nav.matches') }}
            </t-menu-item>
            <t-menu-item value="/tournaments" :to="{ path: '/tournaments' }">
              {{ $t('nav.tournaments') }}
            </t-menu-item>
            <t-menu-item value="/teams" :to="{ path: '/teams' }">
              {{ $t('nav.teams') }}
            </t-menu-item>
          </t-menu>
        </div>
        <div class="header-right">
          <LanguageSwitcher />
          <t-dropdown v-if="authStore.isAuthenticated" :options="userMenuOptions" @click="handleUserMenuClick">
            <t-button variant="text" shape="circle">
              <template #icon>
                <t-avatar size="32px">{{ authStore.user?.username?.[0]?.toUpperCase() }}</t-avatar>
              </template>
            </t-button>
          </t-dropdown>
          <t-space v-else>
            <t-button variant="outline" :to="{ path: '/login' }" tag="a" :href="'/login'">
              {{ $t('common.login') }}
            </t-button>
            <t-button theme="primary" :to="{ path: '/register' }" tag="a" :href="'/register'">
              {{ $t('common.register') }}
            </t-button>
          </t-space>
        </div>
      </div>
    </t-header>
    <t-content class="main-content">
      <slot></slot>
    </t-content>
  </t-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useI18n } from 'vue-i18n';
import LanguageSwitcher from '../components/LanguageSwitcher.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();

const currentRoute = computed(() => route.path);

const userMenuOptions = computed(() => [
  { content: t('common.profile'), value: 'profile' },
  { content: t('common.logout'), value: 'logout' },
]);

const handleUserMenuClick = (data: any) => {
  if (data.value === 'profile') {
    router.push('/profile');
  } else if (data.value === 'logout') {
    authStore.logout();
    router.push('/login');
  }
};
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
  background: #f5f7fa;
}

.main-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 0;
  height: 64px;
  line-height: 64px;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.header-left {
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
  font-size: 20px;
  font-weight: 600;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.main-nav {
  border-bottom: none;
}

.header-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 16px;
}

.main-content {
  padding: 0;
}

@media (max-width: 768px) {
  .header-center {
    display: none;
  }
}
</style>
