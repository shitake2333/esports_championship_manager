<template>
  <MainLayout>
    <div class="profile-page">
      <div class="profile-container">
        <div class="profile-header">
          <h1 class="page-title">{{ $t('profile.title') }}</h1>
        </div>
        <div class="profile-content">
          <div class="profile-card">
            <div class="avatar-section">
              <t-avatar size="120px">
                {{ authStore.user?.username?.[0]?.toUpperCase() }}
              </t-avatar>
              <t-button variant="outline" size="small" class="upload-btn">
                {{ $t('profile.avatar') }}
              </t-button>
            </div>
            <t-form :data="formData" @submit="handleUpdate" :rules="rules" ref="formRef">
              <t-form-item name="username" :label="$t('profile.username')">
                <t-input v-model="formData.username" size="large" />
              </t-form-item>
              <t-form-item name="email" :label="$t('profile.email')">
                <t-input v-model="formData.email" type="email" size="large" />
              </t-form-item>
              <t-form-item>
                <t-space>
                  <t-button theme="primary" type="submit" :loading="loading">
                    {{ $t('profile.updateProfile') }}
                  </t-button>
                  <t-button variant="outline" @click="handleReset">
                    {{ $t('common.cancel') }}
                  </t-button>
                </t-space>
              </t-form-item>
            </t-form>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { MessagePlugin } from 'tdesign-vue-next';
import { useI18n } from 'vue-i18n';
import MainLayout from '../../layouts/MainLayout.vue';
import axios from 'axios';

const authStore = useAuthStore();
const { t } = useI18n();
const loading = ref(false);

const formData = reactive({
  username: '',
  email: '',
});

const rules = {
  username: [{ required: true, message: t('auth.usernamePlaceholder'), type: 'error' }],
  email: [
    { required: true, message: t('auth.emailPlaceholder'), type: 'error' },
    { email: true, message: 'Invalid email format', type: 'error' },
  ],
};

onMounted(() => {
  if (authStore.user) {
    formData.username = authStore.user.username;
    formData.email = authStore.user.email;
  }
});

const handleUpdate = async ({ validateResult }: any) => {
  if (validateResult !== true) return;

  loading.value = true;
  try {
    const response = await axios.patch('/users/me', formData, {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    authStore.user = response.data;
    MessagePlugin.success(t('profile.updateSuccess'));
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || t('profile.updateFailed'));
  } finally {
    loading.value = false;
  }
};

const handleReset = () => {
  if (authStore.user) {
    formData.username = authStore.user.username;
    formData.email = authStore.user.email;
  }
};
</script>

<style scoped>
.profile-page {
  min-height: calc(100vh - 64px);
  padding: 40px 24px;
  background: #f5f7fa;
}

.profile-container {
  max-width: 800px;
  margin: 0 auto;
}

.profile-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
}

.profile-content {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.profile-card {
  max-width: 600px;
  margin: 0 auto;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 40px;
}

.upload-btn {
  margin-top: 8px;
}
</style>
