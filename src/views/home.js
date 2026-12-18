import { state } from '../lib/store.js'
import { sectionShell } from '../lib/ui.js'
import { API } from '../lib/api.js'
import { Snowfall, Confetti } from '../effects.js'

let snow = null, confetti = null

export default async function renderHome(view) {
  view.innerHTML = `
    <div class="home">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow">✨ AKOSH UCHUN MAXSUS YANGI YIL LOYIHASI</div>
          <h1 class="hero-title">AKOSH'NING <span class="grad">YANGI YIL</span> ARCHASI</h1>
          <p class="tagline">AKOSH HAQIDA QANCHALIK BILASIZ?</p>
          <p class="lead">20 ta savol, 4 ta variant va bitta sehrli archa. Har bir to‘g‘ri javob archangizni yanada ulug‘vor qiladi — oxirida sizni yulduzli cho‘qqi va katta bayram kutmoqda.</p>
          <div class="cta-row">
            <button class="btn-primary" data-nav="quiz"><span class="btn-play">▶</span> VIKTORINANI BOSHLASH</button>
            <button class="btn-secondary" data-nav="gifts"><span>🎁</span> SOVG‘ALAR BO‘LIMI</button>
          </div>
          <div class="feature-chips">
            <span class="chip">⚡ 20 ta savol</span>
            <span class="chip">🎄 Jonli 3D archa</span>
            <span class="chip">🎵 Bayramona musiqa</span>
          </div>
        </div>
        <div class="hero-tree">
          <div class="tree-stage mini-stage" id="home-tree-stage">
            <div class="stage-glow"></div>
            <div class="mini-tree">🎄</div>
          </div>
        </div>
      </section>

      <section class="countdown-section glass">
        <h2>⏳ 2027-YILGACHA QOLGAN VAQT</h2>
        <div class="countdown" id="home-countdown">
          <div class="cd-box"><b id="cd-d">0</b><span>KUN</span></div>
          <div class="cd-box"><b id="cd-h">0</b><span>SOAT</span></div>
          <div class="cd-box"><b id="cd-m">0</b><span>DAQIQA</span></div>
          <div class="cd-box"><b id="cd-s">0</b><span>SONIYA</span></div>
        </div>
        <p id="cd-msg" class="cd-msg"></p>
      </section>

      <section class="stats-section">
        <h2>📊 SAYT STATISTIKASI</h2>
        <div class="stats-grid" id="home-stats">
          <div class="stat-card"><span>Foydalanuvchilar</span><b id="st-users">0</b></div>
          <div class="stat-card"><span>Viktorinalar</span><b id="st-quizzes">0</b></div>
          <div class="stat-card"><span>Tabriklar</span><b id="st-greetings">0</b></div>
          <div class="stat-card"><span>Sovg‘alar</span><b id="st-gifts">0</b></div>
          <div class="stat-card"><span>O‘yinlar</span><b id="st-games">0</b></div>
          <div class="stat-card"><span>Bugungi tashriflar</span><b id="st-visits">0</b></div>
        </div>
      </section>

      <section class="sections-grid-section">
        <h2>🎮 BARCHA BO‘LIMLAR</h2>
        <div class="sections-grid" id="sections-grid"></div>
      </section>
    </div>
  `

  // countdown
  function tick() {
    const target = new Date('2027-01-01T00:00:00+05:00').getTime()
    const now = Date.now()
    const diff = target - now
    if (diff <= 0) {
      document.getElementById('cd-msg').textContent = '🎉 Yangi yil bayrami muborak!'
      document.getElementById('cd-d').textContent = '0'; document.getElementById('cd-h').textContent = '0'
      document.getElementById('cd-m').textContent = '0'; document.getElementById('cd-s').textContent = '0'
      return
    }
    const d = Math.floor(diff / 86400000)
    const h = Math.floor((diff % 86400000) / 3600000)
    const m = Math.floor((diff % 3600000) / 60000)
    const s = Math.floor((diff % 60000) / 1000)
    document.getElementById('cd-d').textContent = d
    document.getElementById('cd-h').textContent = h
    document.getElementById('cd-m').textContent = m
    document.getElementById('cd-s').textContent = s
  }
  tick()
  const cdTimer = setInterval(tick, 1000)

  // stats
  try {
    await API.post('/visit', {})
    const s = await API.get('/stats')
    document.getElementById('st-users').textContent = s.users
    document.getElementById('st-quizzes').textContent = s.quizzes
    document.getElementById('st-greetings').textContent = s.greetings
    document.getElementById('st-gifts').textContent = s.gifts
    document.getElementById('st-games').textContent = s.games
    document.getElementById('st-visits').textContent = s.visitsToday
  } catch (e) {}

  // section cards from server
  let sections = []
  try {
    const r = await API.get('/admin/sections') // may fail for non-admin; fallback
    sections = r.rows || []
  } catch (e) {
    // use public list via settings? fallback hardcoded
    sections = []
  }
  // fallback hardcoded section list
  const list = [
    { id: 'quiz', title: 'AKOSH viktorinasi', emoji: '🎯' },
    { id: 'gifts', title: 'Sovg‘alar', emoji: '🎁' },
    { id: 'wishes', title: 'Tilaklar generatori', emoji: '🎅' },
    { id: 'mystery-box', title: 'Sirli sovg‘a qutisi', emoji: '🎁' },
    { id: 'tree-decorator', title: 'Archa bezash', emoji: '🎄' },
    { id: 'rating', title: 'Reyting', emoji: '🏆' },
    { id: 'greeting-card', title: 'Tabriknoma', emoji: '📸' },
    { id: 'city', title: 'Yangi yil shaharchasi', emoji: '🏘️' },
    { id: 'advent', title: 'Advent kalendar', emoji: '📅' },
    { id: 'games', title: 'Mini-o‘yinlar', emoji: '🎮' },
    { id: 'post-office', title: 'Yangi yil pochtasi', emoji: '💌' },
    { id: 'medals', title: 'Medallar', emoji: '🏅' },
    { id: 'dream-tree', title: 'Orzular daraxti', emoji: '✨' },
    { id: 'photo-booth', title: 'Virtual fotoboodka', emoji: '🤳' },
    { id: 'santa-chat', title: 'Qorbobo chatbot', emoji: '🎅' },
    { id: 'gift-exchange', title: 'Sovg‘a almashish', emoji: '🎁' },
    { id: 'daily-task', title: 'Kun topshirig‘i', emoji: '🔥' },
    { id: 'stats', title: 'Statistika', emoji: '🌍' },
    { id: 'year-video', title: 'Yil yakuni videosi', emoji: '🎬' },
    { id: 'profile', title: 'Profil', emoji: '👤' },
    { id: 'santa-journey', title: 'Qorbobo sayohati', emoji: '🎅' },
    { id: 'mega-tree', title: 'Umumiy ulkan archa', emoji: '🎄' },
    { id: 'akosh-awards', title: 'AKOSH Awards', emoji: '🏆' },
    { id: 'winter-passport', title: 'Yangi yil pasporti', emoji: '📘' },
    { id: 'mystery-portals', title: 'Sirli portallar', emoji: '🌀' },
    { id: 'mystery-treasure', title: 'Sirli xazina', emoji: '🔐' },
    { id: 'winter-lounge', title: 'Qishki dam olish xonasi', emoji: '🔥' },
    { id: 'world-greetings', title: 'Dunyo bo‘ylab tabriklar', emoji: '🌍' },
    { id: 'magic-night', title: 'Sehrli tun', emoji: '🌌' },
    { id: 'winter-collection', title: 'Kolleksiya', emoji: '🃏' },
    { id: 'fireworks', title: 'Feyerverk shousi', emoji: '🎆' },
    { id: 'fortune-2027', title: '2027 bashorati', emoji: '🔮' },
    { id: 'snow-globe', title: 'Shaxsiy qor shari', emoji: '❄️' },
    { id: 'gift-workshop', title: 'Sovg‘a o‘rash ustaxonasi', emoji: '🎀' },
    { id: 'winter-music', title: 'Musiqa markazi', emoji: '🎵' },
    { id: 'admin', title: 'Admin panel', emoji: '🛡️' },
  ]
  const grid = document.getElementById('sections-grid')
  grid.innerHTML = list.map(s => `<button class="section-card glass" data-nav="${s.id}"><span class="sc-emoji">${s.emoji}</span><span class="sc-title">${s.title}</span></button>`).join('')

  view.querySelectorAll('[data-nav]').forEach(b => {
    b.addEventListener('click', () => { location.hash = '#/' + b.dataset.nav })
  })

  return () => { clearInterval(cdTimer) }
}
