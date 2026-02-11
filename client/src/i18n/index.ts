import { createI18n } from 'vue-i18n';
import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

const messages = {
    'zh-CN': zhCN,
    'en-US': enUS,
};

// Get saved language or use browser language
const savedLocale = localStorage.getItem('locale');
const browserLocale = navigator.language;
const defaultLocale = savedLocale || (browserLocale.startsWith('zh') ? 'zh-CN' : 'en-US');

const i18n = createI18n({
    legacy: false,
    locale: defaultLocale,
    fallbackLocale: 'zh-CN',
    messages,
    globalInjection: true,
});

export default i18n;
