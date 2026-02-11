<template>
  <AuthLayout>
    <div class="register-page">
      <h2 class="page-title">{{ $t('auth.registerTitle') }}</h2>
      <t-form :data="formData" @submit="handleRegister" :rules="rules" ref="formRef">
        <t-form-item name="username" :label="$t('auth.username')">
          <t-input
            v-model="formData.username"
            :placeholder="$t('auth.usernamePlaceholder')"
            size="large"
          />
        </t-form-item>
        <t-form-item name="email" :label="$t('auth.email')">
          <t-input
            v-model="formData.email"
            type="email"
            :placeholder="$t('auth.emailPlaceholder')"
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
        <t-form-item name="confirmPassword" :label="$t('auth.confirmPassword')">
          <t-input
            v-model="formData.confirmPassword"
            type="password"
            :placeholder="$t('auth.confirmPassword')"
            size="large"
          />
        </t-form-item>
        <t-form-item>
          <t-button theme="primary" type="submit" block size="large" :loading="loading">
            {{ $t('common.register') }}
          </t-button>
        </t-form-item>
      </t-form>
      <div class="form-footer">
        <span>{{ $t('auth.hasAccount') }}</span>
        <t-link theme="primary" :to="{ path: '/login' }" hover="color">
          {{ $t('common.login') }}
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
  email: '',
  password: '',
  confirmPassword: '',
});

const rules = {
  username: [{ required: true, message: t('auth.usernamePlaceholder'), type: 'error' }],
  email: [
    { required: true, message: t('auth.emailPlaceholder'), type: 'error' },
    { email: true, message: 'Invalid email format', type: 'error' },
  ],
  password: [
    { required: true, message: t('auth.passwordPlaceholder'), type: 'error' },
    { min: 6, message: 'Password must be at least 6 characters', type: 'error' },
  ],
  confirmPassword: [
    { required: true, message: t('auth.confirmPassword'), type: 'error' },
    {
      validator: (val: string) => val === formData.password,
      message: 'Passwords do not match',
      type: 'error',
    },
  ],
};

const handleRegister = async ({ validateResult }: any) => {
  if (validateResult !== true) return;

  loading.value = true;
  try {
    await authStore.register(formData.username, formData.email, formData.password);
    MessagePlugin.success(t('auth.registerSuccess'));
    router.push('/login');
  } catch (error: any) {
    MessagePlugin.error(error.response?.data?.message || t('auth.registerFailed'));
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.register-page {
  width: 100%;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 32px;
  color: #1f2937;
  text-align: center;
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
