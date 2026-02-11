<template>
  <AuthLayout>
    <div class="login-page">
      <h2 class="page-title">{{ $t('auth.loginTitle') }}</h2>
      <t-form :data="formData" @submit="handleLogin" :rules="rules" ref="formRef">
        <t-form-item name="username" :label="$t('auth.username')">
          <t-input
            v-model="formData.username"
            :placeholder="$t('auth.usernamePlaceholder')"
            size="large"
          />
        </t-form-item>
        <t-form-item name="password" :label="$t('auth.password')">
          <t-input
            v-model="formData.password"
            type="password"
            :placeholder="$t('auth.passwordPlaceholder')"
            size="large"
          />
        </t-form-item>
        <t-form-item>
          <div class="form-actions">
            <t-checkbox v-model="formData.rememberMe">
              {{ $t('auth.rememberMe') }}
            </t-checkbox>
            <t-link theme="primary" hover="color">
              {{ $t('auth.forgotPassword') }}
            </t-link>
          </div>
        </t-form-item>
        <t-form-item>
          <t-button theme="primary" type="submit" block size="large" :loading="loading">
            {{ $t('common.login') }}
          </t-button>
        </t-form-item>
      </t-form>
      <div class="form-footer">
        <span>{{ $t('auth.noAccount') }}</span>
        <t-link theme="primary" :to="{ path: '/register' }" hover="color">
          {{ $t('common.register') }}
        </t-link>
      </div>
    </div>
  </AuthLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { MessagePlugin } from 'tdesign-vue-next';
import { useI18n } from 'vue-i18n';
import AuthLayout from '../../layouts/AuthLayout.vue';

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();
const loading = ref(false);

const formData = reactive({
  username: '',
  password: '',
  rememberMe: false,
});

const rules = {
  username: [{ required: true, message: t('auth.usernamePlaceholder'), type: 'error' }],
  password: [{ required: true, message: t('auth.passwordPlaceholder'), type: 'error' }],
};

const handleLogin = async ({ validateResult }: any) => {
  if (validateResult !== true) return;

  loading.value = true;
  try {
    await authStore.login(formData.username, formData.password);
    MessagePlugin.success(t('auth.loginSuccess'));
    router.push('/');
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || t('auth.loginFailed'));
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  width: 100%;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 32px;
  color: #1f2937;
  text-align: center;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.form-footer {
  margin-top: 24px;
  text-align: center;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
</style>
