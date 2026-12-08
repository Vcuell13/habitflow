import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setUnauthorizedHandler } from './api'
import { useAuth } from './composables/useAuth'
import { useHabits } from './composables/useHabits'
import './style.css'

// If the session expires while using the app, send the user back to login.
setUnauthorizedHandler(() => {
  useAuth().clearSession()
  useHabits().reset()
  router.push({ name: 'login' })
})

createApp(App).use(router).mount('#app')
