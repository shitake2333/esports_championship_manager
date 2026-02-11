<template>
  <div class="auth-layout">
    <div class="auth-brand">
      <div class="brand-content">
        <h1 class="brand-title">{{ $t('common.appName') }}</h1>
        <p class="brand-slogan">{{ $t('auth.slogan') }}</p>
        <p class="brand-desc">{{ $t('auth.sloganDesc') }}</p>
        <div class="brand-features">
          <div class="feature-item">
            <div class="feature-icon">🎮</div>
            <div class="feature-text">{{ $t('home.featureMatch') }}</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">🏆</div>
            <div class="feature-text">{{ $t('home.featureTournament') }}</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">📊</div>
            <div class="feature-text">{{ $t('home.featureStats') }}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="auth-form">
      <div class="form-container">
        <div class="form-header">
          <LanguageSwitcher />
        </div>
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import LanguageSwitcher from '../components/LanguageSwitcher.vue';
</script>

<style scoped>
.auth-layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.auth-brand {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: white;
}

.brand-content {
  max-width: 600px;
}

.brand-title {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 24px;
  line-height: 1.2;
}

.brand-slogan {
  font-size: 24px;
  font-weight: 500;
  margin-bottom: 16px;
  opacity: 0.95;
}

.brand-desc {
  font-size: 18px;
  opacity: 0.85;
  margin-bottom: 48px;
  line-height: 1.6;
}

.brand-features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 24px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.feature-icon {
  font-size: 32px;
}

.feature-text {
  font-size: 16px;
  font-weight: 500;
}

.auth-form {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  background: white;
}

.form-container {
  width: 100%;
  max-width: 480px;
}

.form-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 32px;
}

@media (max-width: 1024px) {
  .auth-layout {
    flex-direction: column;
  }

  .auth-brand {
    padding: 40px 20px;
  }

  .brand-title {
    font-size: 36px;
  }

  .auth-form {
    padding: 40px 20px;
  }
}
</style>
