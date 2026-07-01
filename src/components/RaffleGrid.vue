<script setup>
import { openWhatsAppForNumber } from '../utils/whatsapp.js'

const props = defineProps({
  totalCount: { type: Number, required: true },
  isSold: { type: Function, required: true },
  isAdmin: { type: Boolean, required: true },
})

const emit = defineEmits(['toggle'])

function onCellClick(n) {
  if (props.isAdmin) {
    emit('toggle', n)
    return
  }
  if (props.isSold(n)) return
  openWhatsAppForNumber(n)
}

function cellAriaLabel(n) {
  if (props.isAdmin) {
    return props.isSold(n) ? `Número ${n}, vendido` : `Número ${n}, disponível`
  }
  if (props.isSold(n)) {
    return `Número ${n}, indisponível (vendido)`
  }
  return `Abre WhatsApp para falar sobre o número ${n} da rifa`
}
</script>

<template>
  <section class="grid-section" aria-label="Números da rifa">
    <div class="grid-section__header">
      <h2 class="grid-section__title">Escolha seu número</h2>
      <p v-if="!isAdmin" class="grid-section__hint">
        Clica num número para abrir o WhatsApp e pedir esse número. Os indisponíveis
        aparecem riscados. O organizador usa a senha embaixo para atualizar.
      </p>
      <p v-else class="grid-section__hint grid-section__hint--admin">
        Clica num número para marcar como vendido. Clica outra vez para repor.
      </p>
    </div>
    <div class="grid">
      <button
        v-for="n in totalCount"
        :key="n"
        type="button"
        class="cell"
        :class="{
          'cell--sold': isSold(n),
          'cell--admin': isAdmin,
          'cell--visitor': !isAdmin && !isSold(n),
        }"
        :aria-pressed="isAdmin ? isSold(n) : undefined"
        :aria-label="cellAriaLabel(n)"
        @click="onCellClick(n)"
      >
        {{ n }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.grid-section {
  padding: 1.5rem 1rem 2rem;
  max-width: 52rem;
  margin: 0 auto;
  flex: 1;
  width: 100%;
}

.grid-section__header {
  text-align: center;
  margin-bottom: 1.25rem;
}

.grid-section__title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 1.6rem;
  color: #f7dc6f;
  margin: 0 0 0.35rem;
  letter-spacing: 0.04em;
}

.grid-section__hint {
  font-size: 0.85rem;
  color: #7faabb;
  margin: 0;
  opacity: 0.95;
}

.grid-section__hint--admin {
  color: #48c9b0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(3.2rem, 1fr));
  gap: 0.45rem;
}

.cell {
  aspect-ratio: 1;
  min-height: 2.75rem;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border: 1px solid rgba(72, 201, 176, 0.2);
  border-radius: 10px;
  background: linear-gradient(145deg, #133347 0%, #0d2137 100%);
  color: #d4e8f0;
  cursor: default;
  transition:
    background 0.2s,
    border-color 0.2s,
    color 0.2s,
    transform 0.15s,
    box-shadow 0.2s;
}

.cell--admin {
  cursor: pointer;
}

.cell--admin:hover {
  border-color: rgba(247, 220, 111, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(72, 201, 176, 0.15);
}

.cell--visitor {
  cursor: pointer;
}

.cell--visitor:hover {
  border-color: rgba(247, 220, 111, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(72, 201, 176, 0.15);
}

.cell--sold {
  background: linear-gradient(145deg, #1a1a2e 0%, #0f0f1a 100%);
  color: #4a5568;
  border-color: rgba(74, 85, 104, 0.3);
  text-decoration: line-through;
  text-decoration-color: rgba(255, 255, 255, 0.15);
}

.cell--admin.cell--sold {
  cursor: pointer;
}

@media (min-width: 480px) {
  .grid {
    gap: 0.5rem;
  }
}
</style>
