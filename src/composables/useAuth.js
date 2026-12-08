import { ref, computed } from 'vue'
import { api, getToken, setToken } from '../api'

const user = ref(null)
let initPromise = null

export function useAuth() {
  const isLoggedIn = computed(() => !!user.value)

  // Runs once on app start: if a token is saved, ask the server who it belongs to.
  function init() {
    if (!initPromise) {
      initPromise = (async () => {
        if (!getToken()) return
        try {
          user.value = (await api('/me')).user
        } catch {
          setToken(null)
        }
      })()
    }
    return initPromise
  }

  async function login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    setToken(data.token)
    user.value = data.user
  }

  async function signup(name, email, password) {
    const data = await api('/auth/signup', { method: 'POST', body: { name, email, password } })
    setToken(data.token)
    user.value = data.user
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      /* ignore – we clear the local session anyway */
    }
    clearSession()
  }

  function clearSession() {
    setToken(null)
    user.value = null
  }

  return { user, isLoggedIn, init, login, signup, logout, clearSession }
}
