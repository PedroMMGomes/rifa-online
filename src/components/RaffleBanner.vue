<script setup>
import { ref } from 'vue'
import bannerFlyer from '../assets/rifa1.jpeg'

defineProps({
  availableCount: { type: Number, required: true },
  totalCount: { type: Number, required: true },
})

const bannerSrc = ref(bannerFlyer)
const fallbackSrc = '/banner-rifa.svg'

function onImgError() {
  bannerSrc.value = fallbackSrc
}
</script>

<template>
  <header class="banner">
    <div class="banner__wave-top"></div>

    <div class="banner__visual">
      <img
        :src="bannerSrc"
        alt="Sorteio especial — Pousada La Foca da Croa, Barra de Catuama"
        class="banner__photo"
        decoding="async"
        @error="onImgError"
      />
    </div>

    <div class="banner__stats-bar">
      <div class="banner__stats-inner">
        <span class="banner__stats-icon">🎟️</span>
        <span class="banner__stats-text">
          <strong>{{ availableCount }}</strong> números disponíveis de
          <strong>{{ totalCount }}</strong>
        </span>
      </div>
      <div class="banner__progress">
        <div
          class="banner__progress-fill"
          :style="{ width: ((totalCount - availableCount) / totalCount * 100) + '%' }"
        ></div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.banner {
  position: relative;
  background: linear-gradient(180deg, #0a3d5c 0%, #0d2137 100%);
}

.banner__wave-top {
  height: 6px;
  background: linear-gradient(90deg, #1a8fa8, #48c9b0, #f7dc6f, #f0b27a, #1a8fa8);
  background-size: 200% 100%;
  animation: shimmer 4s ease infinite;
}

@keyframes shimmer {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.banner__visual {
  width: 100%;
  display: flex;
  justify-content: center;
  background: #0d2137;
}

.banner__photo {
  display: block;
  width: 100%;
  max-width: 520px;
  height: auto;
  object-fit: contain;
}

.banner__stats-bar {
  padding: 1rem 1.25rem 1.25rem;
  background: linear-gradient(180deg, rgba(10, 61, 92, 0.95) 0%, rgba(13, 33, 55, 0.98) 100%);
  text-align: center;
}

.banner__stats-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.banner__stats-icon {
  font-size: 1.3rem;
}

.banner__stats-text {
  font-size: 1rem;
  color: #d4e8f0;
  letter-spacing: 0.02em;
}

.banner__stats-text strong {
  color: #f7dc6f;
  font-weight: 700;
  font-size: 1.1rem;
}

.banner__progress {
  max-width: 22rem;
  margin: 0 auto;
  height: 8px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 4px;
  overflow: hidden;
}

.banner__progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #48c9b0, #f7dc6f);
  border-radius: 4px;
  transition: width 0.6s ease;
}

@media (min-width: 600px) {
  .banner__photo {
    max-width: 560px;
  }
}

@media (min-width: 900px) {
  .banner__photo {
    max-width: 620px;
  }
}
</style>
