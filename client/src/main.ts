import { createApp } from 'vue';
import { createPinia } from 'pinia';
import TDesign from 'tdesign-vue-next';
import axios from 'axios';
import router from './router';
import i18n from './i18n';
import App from './App.vue';

axios.defaults.baseURL = 'http://localhost:3000';

// Import TDesign styles
import 'tdesign-vue-next/es/style/index.css';
import './style.css';

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(i18n);
app.use(TDesign);

app.mount('#app');
