import { state } from '../lib/store.js'
import { API } from '../lib/api.js'

export default async function renderGiftWorkshop(view) {
  const title = "Sovg'a orash ustaxonasi"
  const emoji = "🎀"
  view.innerHTML = `
    <div class="section-view">
      <button class="btn-secondary" data-back type="button">← Bosh sahifa</button>
      <div class="glass" style="margin-top:16px;padding:24px;text-align:center">
        <div style="font-size:48px">${emoji}</div>
        <h2 style="margin:8px 0">${title}</h2>
        <p style="opacity:.8">Bu bo'lim tez orada to'liq ishga tushadi. Hozircha demo ko'rinish.</p>
      </div>
    </div>
  `
  view.querySelectorAll('[data-back],[data-nav]').forEach(b => b.addEventListener('click', () => { location.hash = '#/home' }))
  return () => {}
}
