import { GIFTS } from '../data.js'
import { API } from '../lib/api.js'
import { toast, makePoster, downloadCanvas, shareCanvas } from '../lib/ui.js'
import { state } from '../lib/store.js'

export default async function renderGifts(view) {
  view.innerHTML = `<div class="page"><h1 class="page-title">🎁 SOVG‘ALAR BO‘LIMI</h1><p class="page-sub">Barcha sovg‘alar hozircha BEPUL.</p><div class="gifts-grid" id="gifts-grid"></div><div class="ig-box glass"><h3>📸 Instagram Direct</h3><p>Rasmni yuklab oling, so‘ng Instagram Direct orqali <b>@uzakramovv</b> ga yuboring.</p><a class="instagram-btn" href="https://ig.me/m/uzakramovv" target="_blank" rel="noopener noreferrer">Instagram Direct ochish</a></div></div>`
  const grid = document.getElementById('gifts-grid')
  grid.innerHTML = GIFTS.map(g => `<div class="gift-card glass"><div class="gift-emoji">${g.emoji}</div><h3>${g.title}</h3><div class="gift-price">${g.price.toLocaleString()} so‘m <span class="free">BEPUL</span></div><p>${g.description}</p><button class="btn-primary gift-claim" data-id="${g.id}">🎁 Sovg‘ani olish</button></div>`).join('')
  grid.querySelectorAll('.gift-claim').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id)
      const gift = GIFTS.find(g => g.id === id)
      btn.disabled = true
      try {
        await API.post('/gifts/claim', { giftId: id })
        toast('Sovg‘a olindi! Tabrik rasmi yaratilmoqda...', 'success')
        const canvas = makePoster({ name: state.nickname, lines: [gift.title, 'AKOSH YANGI YIL SOVG‘ASI', '2027 yil muborak!', 'Instagram: @uzakramovv'], footer: 'AKOSH YANGI YIL ARCHASI 2027' })
        const url = canvas.toDataURL('image/png')
        const m = document.createElement('div')
        m.className = 'modal-backdrop'
        m.innerHTML = `<div class="modal glass"><div class="modal-head"><h3>${gift.title}</h3><button class="modal-close">×</button></div><div class="modal-body"><img src="${url}" alt="tabrik" style="max-width:100%;border-radius:12px"/><div class="modal-actions"><button class="btn-primary" id="dl">⬇ Yuklab olish</button><button class="btn-secondary" id="sh">📤 Ulashish</button><a class="btn-ghost" href="https://ig.me/m/uzakramovv" target="_blank" rel="noopener">Instagram Direct</a></div></div></div>`
        document.body.appendChild(m)
        m.querySelector('.modal-close').addEventListener('click', () => m.remove())
        m.querySelector('#dl').addEventListener('click', () => downloadCanvas(canvas, `akosh-gift-${id}.png`))
        m.querySelector('#sh').addEventListener('click', () => shareCanvas(canvas, `akosh-gift-${id}.png`))
        if (window.__AKOSH_CONFETTI__) { const r = btn.getBoundingClientRect(); window.__AKOSH_CONFETTI__.burst(r.left + r.width/2, r.top + r.height/2, 60) }
      } catch (e) { toast(e.message, 'error') } finally { btn.disabled = false }
    })
  })
}
