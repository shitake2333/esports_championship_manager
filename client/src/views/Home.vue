<template>
  <MainLayout>
    <div class="home-page">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">{{ $t('home.heroTitle') }}</h1>
          <p class="hero-subtitle">{{ $t('home.heroSubtitle') }}</p>
          <div class="hero-actions">
            <t-button theme="primary" size="large" :to="{ path: '/register' }" tag="a" :href="'/register'">
              {{ $t('home.getStarted') }}
            </t-button>
            <t-button variant="outline" size="large">
              {{ $t('home.learnMore') }}
            </t-button>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="section-container">
          <h2 class="section-title">{{ $t('home.features') }}</h2>
          <div class="features-grid">
            <div class="feature-card">
              <div class="feature-icon">🎮</div>
              <h3 class="feature-title">{{ $t('home.featureMatch') }}</h3>
              <p class="feature-desc">{{ $t('home.featureMatchDesc') }}</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">🏆</div>
              <h3 class="feature-title">{{ $t('home.featureTournament') }}</h3>
              <p class="feature-desc">{{ $t('home.featureTournamentDesc') }}</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">👥</div>
              <h3 class="feature-title">{{ $t('home.featureTeam') }}</h3>
              <p class="feature-desc">{{ $t('home.featureTeamDesc') }}</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">📊</div>
              <h3 class="feature-title">{{ $t('home.featureStats') }}</h3>
              <p class="feature-desc">{{ $t('home.featureStatsDesc') }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import MainLayout from '../layouts/MainLayout.vue';
</script>

<style scoped>
.home-page {
  min-height: calc(100vh - 64px);
}

.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 120px 24px;
  text-align: center;
}

.hero-content {
  max-width: 900px;
  margin: 0 auto;
}

.hero-title {
  font-size: 56px;
  font-weight: 700;
  margin-bottom: 24px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 24px;
  margin-bottom: 48px;
  opacity: 0.95;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.features-section {
  padding: 80px 24px;
  background: white;
}

.section-container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-title {
  font-size: 40px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 64px;
  color: #1f2937;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 32px;
}

.feature-card {
  padding: 40px;
  background: #f9fafb;
  border-radius: 16px;
  text-align: center;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.feature-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.feature-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1f2937;
}

.feature-desc {
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 40px;
  }

  .hero-subtitle {
    font-size: 18px;
  }

  .section-title {
    font-size: 32px;
  }
}
</style>
