import { state } from './store.js'

const routes = new Map()
let currentCleanup = null

export function registerRoute(name, renderFn) {
  routes.set(name, renderFn)
}

export function navigate(name, params = {}) {
  if (!routes.has(name)) name = 'home'
  state.route = name
  state.routeParams = params
  const hash = params && Object.keys(params).length ? `#/${name}?${new URLSearchParams(params)}` : `#/${name}`
  if (location.hash !== hash) location.hash = hash
  else renderCurrent()
}

export function currentRoute() {
  const h = location.hash.replace(/^#\/?/, '')
  const [name, qs] = h.split('?')
  const params = qs ? Object.fromEntries(new URLSearchParams(qs)) : {}
  state.route = name || 'home'
  state.routeParams = params
  return state.route
}

export async function renderCurrent() {
  const name = currentRoute()
  const fn = routes.get(name) || routes.get('home')
  const view = document.getElementById('app-view')
  if (currentCleanup) { try { currentCleanup() } catch (e) {} currentCleanup = null }
  view.innerHTML = '<div class="loading-view"><span class="spinner"></span><span>Yuklanmoqda...</span></div>'
  window.scrollTo({ top: 0, behavior: 'auto' })
  try {
    const res = await fn(view, state.routeParams || {})
    if (typeof res === 'function') currentCleanup = res
  } catch (err) {
    console.error(err)
    view.innerHTML = `<div class="error-view"><h2>Xatolik</h2><p>${err.message}</p><button class="btn-primary" onclick="location.hash='#/home'">Bosh sahifa</button></div>`
  }
  // update nav active
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === name)
  })
}

export function initRouter() {
  window.addEventListener('hashchange', () => renderCurrent())
  if (!location.hash) location.hash = '#/home'
  renderCurrent()
}
