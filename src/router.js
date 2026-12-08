import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth'
import DashboardView from './views/DashboardView.vue'

const routes = [
  { path: '/login', name: 'login', component: () => import('./views/LoginView.vue'), meta: { title: 'Log in', guest: true } },
  { path: '/signup', name: 'signup', component: () => import('./views/SignupView.vue'), meta: { title: 'Sign up', guest: true } },
  { path: '/', name: 'dashboard', component: DashboardView, meta: { title: 'Today', auth: true } },
  { path: '/add', name: 'add', component: () => import('./views/HabitFormView.vue'), meta: { title: 'Add habit', auth: true } },
  { path: '/habits/:id/edit', name: 'edit', component: () => import('./views/HabitFormView.vue'), meta: { title: 'Edit habit', auth: true } },
  { path: '/history', name: 'history', component: () => import('./views/HistoryView.vue'), meta: { title: 'History', auth: true } },
  { path: '/settings', name: 'settings', component: () => import('./views/SettingsView.vue'), meta: { title: 'Account', auth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// Protect pages: logged-out users go to /login, logged-in users skip login/signup.
router.beforeEach(async (to) => {
  const auth = useAuth()
  await auth.init()
  if (to.meta.auth && !auth.isLoggedIn.value) return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} }
  if (to.meta.guest && auth.isLoggedIn.value) return { name: 'dashboard' }
})

router.afterEach((to) => {
  document.title = `${to.meta.title} · HabitFlow`
})

export default router
