<script setup>
import { ref } from 'vue'
import RaffleBanner from './components/RaffleBanner.vue'
import RaffleGrid from './components/RaffleGrid.vue'
import OwnerPanel from './components/OwnerPanel.vue'
import { useRaffle } from './composables/useRaffle.js'
import { RIFA_TOTAL_NUMBERS } from './config.js'

const {
  isAdmin,
  canLogin,
  loadError,
  availableCount,
  login,
  logout,
  toggle,
  isSold,
} = useRaffle(RIFA_TOTAL_NUMBERS)

const loginError = ref('')

async function onLogin(password) {
  loginError.value = ''
  const err = await login(password)
  if (err) loginError.value = err
}

async function onLogout() {
  loginError.value = ''
  await logout()
}
</script>

<template>
  <div class="app">
    <p v-if="loadError" class="app__load-err">{{ loadError }}</p>
    <RaffleBanner
      :available-count="availableCount"
      :total-count="RIFA_TOTAL_NUMBERS"
    />
    <RaffleGrid
      :total-count="RIFA_TOTAL_NUMBERS"
      :is-sold="isSold"
      :is-admin="isAdmin"
      @toggle="toggle"
    />
    <OwnerPanel
      :is-admin="isAdmin"
      :can-login="canLogin"
      :login-error="loginError"
      @login="onLogin"
      @logout="onLogout"
    />
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
}

.app {
  font-family: 'Source Sans 3', system-ui, sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #0d2137 0%, #0a1a2e 40%, #071420 100%);
  color: #d4e8f0;
}

.app__load-err {
  margin: 0;
  padding: 0.65rem 1rem;
  text-align: center;
  font-size: 0.85rem;
  color: #f0c674;
  background: rgba(60, 40, 10, 0.45);
  border-bottom: 1px solid rgba(240, 198, 116, 0.2);
}
</style>
