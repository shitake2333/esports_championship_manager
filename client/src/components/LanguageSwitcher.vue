<template>
  <t-dropdown :options="languageOptions" @click="handleLanguageChange">
    <t-button variant="text" shape="square">
      <template #icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M2 12h20M12 2a15.3 15.3 15.3 0 0 1 4 10 15.3 15.3 15.3 0 0 1-4 10 15.3 15.3 15.3 0 0 1-4-10 15.3 15.3 15.3 0 0 1 4-10z"/>
        </svg>
      </template>
      {{ currentLanguageLabel }}
    </t-button>
  </t-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { locale } = useI18n();

const languageOptions = [
  { content: '简体中文', value: 'zh-CN' },
  { content: 'English', value: 'en-US' },
];

const currentLanguageLabel = computed(() => {
  return locale.value === 'zh-CN' ? '简体中文' : 'English';
});

const handleLanguageChange = (data: any) => {
  const newLocale = data.value;
  locale.value = newLocale;
  localStorage.setItem('locale', newLocale);
};
</script>
