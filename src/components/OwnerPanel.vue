<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  isAdmin: { type: Boolean, required: true },
  /** Servidor tem senha configurada (GET /api/rifa/state → canLogin) */
  canLogin: { type: Boolean, required: true },
  loginError: { type: String, default: '' },
})

const emit = defineEmits(['login', 'logout'])

const password = ref('')

const placeholder = computed(() =>
  props.canLogin
    ? 'Senha do organizador'
    : 'Define RIFA_ADMIN_SECRET no .env (e reinicia o servidor)'
)

function submit() {
  emit('login', password.value)
  password.value = ''
}

function onLogout() {
  emit('logout')
}
</script>

<template>
  <footer class="owner" aria-label="Controlo do organizador">
    <div class="owner__inner">
      <p class="owner__title">Organizador</p>
      <p class="owner__note">

      </p>
      <p class="owner__help">
        Coloca a senha e entra. Depois, clica nos números para
        <strong>marcar como vendido</strong>.
      </p>

      <template v-if="isAdmin">
        <p class="owner__active">
          Modo ativo — clica nos números na grade acima.
        </p>
        <button type="button" class="owner__btn" @click="onLogout">Sair</button>
      </template>

      <form v-else class="owner__form" @submit.prevent="submit">
        <input
          v-model="password"
          type="password"
          class="owner__input"
          :placeholder="placeholder"
          :disabled="!canLogin"
          autocomplete="current-password"
        />
        <button type="submit" class="owner__btn owner__btn--primary" :disabled="!canLogin">
          Entrar
        </button>
      </form>
      <p v-if="loginError" class="owner__err">{{ loginError }}</p>
    </div>
  </footer>
</template>

<style scoped>
.owner {
  margin-top: auto;
  padding: 1.25rem 1rem 2rem;
  background: linear-gradient(180deg, rgba(7, 20, 32, 0.6) 0%, rgba(5, 15, 25, 0.95) 100%);
  border-top: 1px solid rgba(72, 201, 176, 0.15);
}

.owner__inner {
  max-width: 32rem;
  margin: 0 auto;
  text-align: center;
}

.owner__title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 1.1rem;
  color: #f7dc6f;
  margin: 0 0 0.5rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.owner__note {
  font-size: 0.78rem;
  color: #8ab4c8;
  margin: 0 0 0.85rem;
  line-height: 1.5;
  text-align: left;
}

.owner__note strong {
  color: #a8d4e8;
  font-weight: 600;
}

.owner__code {
  font-size: 0.72rem;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.35);
  color: #c8e8f0;
}

.owner__help {
  font-size: 0.85rem;
  color: #7faabb;
  margin: 0 0 1rem;
  line-height: 1.45;
}

.owner__help strong {
  color: #48c9b0;
  font-weight: 600;
}

.owner__active {
  font-size: 0.9rem;
  color: #48c9b0;
  margin: 0 0 0.75rem;
}

.owner__form {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  justify-content: center;
}

.owner__input {
  min-width: 220px;
  flex: 1;
  max-width: 100%;
  padding: 0.6rem 0.85rem;
  border-radius: 10px;
  border: 1px solid rgba(72, 201, 176, 0.25);
  background: rgba(13, 33, 55, 0.8);
  color: #d4e8f0;
  font-size: 0.95rem;
  transition: border-color 0.2s;
}

.owner__input:focus {
  outline: none;
  border-color: rgba(72, 201, 176, 0.5);
}

.owner__input::placeholder {
  color: #4a6a7a;
}

.owner__btn {
  padding: 0.6rem 1.15rem;
  border-radius: 10px;
  border: 1px solid rgba(72, 201, 176, 0.3);
  background: transparent;
  color: #48c9b0;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.owner__btn:hover {
  background: rgba(72, 201, 176, 0.1);
  border-color: rgba(72, 201, 176, 0.5);
}

.owner__btn--primary {
  background: rgba(72, 201, 176, 0.15);
  font-weight: 600;
}

.owner__err {
  margin: 0.75rem 0 0;
  font-size: 0.85rem;
  color: #e8a0a0;
}
</style>
