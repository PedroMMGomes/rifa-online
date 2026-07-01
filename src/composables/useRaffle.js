import { ref, computed, onMounted, onUnmounted } from 'vue'

/**
 * Estado no servidor (ficheiro JSON via /api/rifa) — todos os visitantes veem o mesmo.
 * Sessão admin: cookie httpOnly definido pelo servidor após login.
 */
export function useRaffle(totalCount) {
  const sold = ref([])
  const isAdmin = ref(false)
  const canLogin = ref(false)
  const loadError = ref(null)

  let pollTimer = null

  function normalize() {
    const set = new Set(
      sold.value.filter((n) => Number.isInteger(n) && n >= 1 && n <= totalCount)
    )
    sold.value = [...set].sort((a, b) => a - b)
  }

  async function fetchState() {
    try {
      const r = await fetch('/api/rifa/state', { credentials: 'include' })
      if (!r.ok) {
        loadError.value = `Estado indisponível (${r.status})`
        return
      }
      loadError.value = null
      const j = await r.json()
      sold.value = Array.isArray(j.sold) ? j.sold : []
      normalize()
      canLogin.value = Boolean(j.canLogin)
      isAdmin.value = Boolean(j.admin)
    } catch (e) {
      console.error('[rifa]', e)
      loadError.value = 'Sem ligação ao servidor (corre npm run dev ou preview).'
    }
  }

  onMounted(() => {
    fetchState()
    pollTimer = window.setInterval(fetchState, 2500)
  })

  onUnmounted(() => {
    if (pollTimer != null) window.clearInterval(pollTimer)
  })

  /**
   * @returns {Promise<string|null>}
   */
  async function login(password) {
    const r = await fetch('/api/rifa/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ password }),
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) return j.error || 'Não foi possível entrar.'
    await fetchState()
    return null
  }

  async function logout() {
    await fetch('/api/rifa/logout', {
      method: 'POST',
      credentials: 'include',
    })
    await fetchState()
  }

  async function toggle(num) {
    if (!isAdmin.value) return
    const r = await fetch('/api/rifa/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ num }),
    })
    if (r.status === 401) {
      isAdmin.value = false
      await fetchState()
      return
    }
    if (!r.ok) return
    const j = await r.json()
    if (Array.isArray(j.sold)) sold.value = j.sold
    normalize()
  }

  function isSold(num) {
    return sold.value.includes(num)
  }

  const soldCount = computed(() => sold.value.length)
  const availableCount = computed(() => totalCount - soldCount.value)

  return {
    sold,
    isAdmin,
    canLogin,
    loadError,
    soldCount,
    availableCount,
    login,
    logout,
    toggle,
    isSold,
    refresh: fetchState,
  }
}
