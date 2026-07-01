<p align="center">
  <img src="src/assets/hero.png" alt="rifa-online — rifa online com grid e painel do organizador" width="60%">
</p>

<h1 align="center">🎟️ rifa-online</h1>
<p align="center"><strong>Rifa online (Vue 3 + Vite) com grid de números, reserva via WhatsApp e painel do organizador com sessão admin.</strong></p>

<p align="center">
  <img alt="status" src="https://img.shields.io/badge/status-produção-22D3EE?style=flat-square">
  <img alt="frontend" src="https://img.shields.io/badge/frontend-Vue%203-42B883?logo=vue.js&logoColor=white&style=flat-square">
  <img alt="bundler" src="https://img.shields.io/badge/bundler-Vite-646CFF?logo=vite&logoColor=white&style=flat-square">
  <img alt="backend" src="https://img.shields.io/badge/backend-Connect%20middleware-0E7490?style=flat-square">
  <img alt=" integração" src="https://img.shields.io/badge/integração-WhatsApp-25D366?logo=whatsapp&logoColor=white&style=flat-square">
</p>

---

## ✨ Funcionalidades

- **Grid de números** clicável (livres / reservados / vendidos).
- **Reserva via WhatsApp**: ao escolher um número, abre o WhatsApp pré-preenchido para o cliente confirmar com o organizador.
- **Painel do organizador** (`OwnerPanel`): marca números como vendidos, protegido por **sessão admin** (cookie `httpOnly`).
- **Persistência em disco** (`data/raffle-sold.json`) via middleware Connect no Vite — sem banco de dados.
- **Total configurável** e telefone do organizador em `src/config.js`.

## 🚀 Quick start

```bash
npm install
cp .env.example .env      # defina RIFA_ADMIN_SECRET
npm run dev               # http://localhost:8011
```

## 🏗️ Arquitetura

```
Browser (Vue 3) ──► Vite dev server ──► Connect middleware (server/rifa-api.js)
                       │                        ├── GET  /api/raffle        → estado atual
                       │                        ├── POST /api/admin/login  → sessão cookie
                       │                        └── POST /api/admin/mark   → marcar vendido
                       └─ data/raffle-sold.json (estado em disco)
```

## 📁 Estrutura

```
src/
├─ App.vue
├─ config.js              # total de números + WhatsApp do organizador
├─ components/
│  ├─ RaffleGrid.vue      # grid de números
│  ├─ RaffleBanner.vue
│  └─ OwnerPanel.vue      # painel admin
├─ composables/useRaffle.js
└─ utils/whatsapp.js      # deep-link wa.me
server/
└─ rifa-api.js            # middleware: estado + sessão admin (cookie httpOnly)
```

---

<sub>Projeto de cliente real — dados sensíveis (telefone, segredo admin) removidos/sanitizados.</sub>
