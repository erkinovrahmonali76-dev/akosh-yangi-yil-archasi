export function escapeHtml(v) {
  return String(v).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

export function toast(msg, type = 'info') {
  let c = document.getElementById('toast-container')
  if (!c) { c = document.createElement('div'); c.id = 'toast-container'; c.className = 'toast-container'; document.body.appendChild(c) }
  const t = document.createElement('div')
  t.className = 'toast toast-' + type
  t.textContent = msg
  c.appendChild(t)
  requestAnimationFrame(() => t.classList.add('show'))
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300) }, 3200)
}

export function modal(title, bodyHtml, actions = '') {
  const m = document.createElement('div')
  m.className = 'modal-backdrop'
  m.innerHTML = `<div class="modal glass"><div class="modal-head"><h3>${escapeHtml(title)}</h3><button class="modal-close" type="button" aria-label="Yopish">×</button></div><div class="modal-body">${bodyHtml}</div><div class="modal-actions">${actions}</div></div>`
  document.body.appendChild(m)
  m.querySelector('.modal-close').addEventListener('click', () => m.remove())
  m.addEventListener('click', e => { if (e.target === m) m.remove() })
  return m
}

export function sectionShell(title, subtitle, content, back = true) {
  return `<section class="section-view">
    <div class="section-head">
      ${back ? '<button class="btn-ghost back-btn" type="button" data-back>← Bosh sahifa</button>' : ''}
      <div class="section-titles">
        <h1 class="section-title">${escapeHtml(title)}</h1>
        ${subtitle ? `<p class="section-sub">${escapeHtml(subtitle)}</p>` : ''}
      </div>
    </div>
    <div class="section-content">${content}</div>
  </section>`
}

export function downloadCanvas(canvas, filename) {
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function shareCanvas(canvas, filename, title = 'AKOSH') {
  try {
    if (navigator.share && navigator.canShare) {
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'))
      const file = new File([blob], filename, { type: 'image/png' })
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title, files: [file] })
        return true
      }
    }
  } catch (e) {}
  downloadCanvas(canvas, filename)
  return false
}

export function makePoster(opts) {
  const W = 1080, H = 1350
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#071A16'); g.addColorStop(0.5, '#073B2B'); g.addColorStop(1, '#040d09')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 120; i++) {
    ctx.globalAlpha = 0.3 + Math.random() * 0.6
    ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 0, Math.PI * 2); ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 8
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.fillStyle = '#D4AF37'; ctx.font = 'bold 52px Unbounded, sans-serif'; ctx.textAlign = 'center'
  ctx.fillText('AKOSH YANGI YIL ARCHASI', W / 2, 130)
  ctx.fillStyle = '#fff'; ctx.font = 'bold 72px Unbounded, sans-serif'
  ctx.fillText('2027', W / 2, 220)
  ctx.fillStyle = '#0f5a3a'
  const cx = W / 2, base = H - 260
  for (let i = 0; i < 5; i++) {
    const w = 320 - i * 46, h = 90
    ctx.beginPath()
    ctx.moveTo(cx, base - (i + 1) * 95)
    ctx.lineTo(cx - w / 2, base - i * 95)
    ctx.lineTo(cx + w / 2, base - i * 95)
    ctx.closePath(); ctx.fill()
  }
  ctx.fillStyle = '#8B5A2B'; ctx.fillRect(cx - 24, base, 48, 60)
  ctx.fillStyle = '#FFD700'; ctx.font = 'bold 64px serif'; ctx.fillText('★', cx, base - 5 * 95 - 10)
  ctx.fillStyle = '#fff'; ctx.font = '34px Manrope, sans-serif'; ctx.textAlign = 'center'
  const lines = (opts.lines || []).slice(0, 8)
  let y = 300
  for (const l of lines) { ctx.fillText(l, W / 2, y); y += 46 }
  if (opts.footer) {
    ctx.fillStyle = '#D4AF37'; ctx.font = 'bold 30px Manrope, sans-serif'
    ctx.fillText(opts.footer, W / 2, H - 120)
  }
  if (opts.name) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 44px Unbounded, sans-serif'
    ctx.fillText(opts.name, W / 2, 270)
  }
  return c
}

export function confettiBurst(x, y, count = 80) {
  try {
    const confetti = window.__AKOSH_CONFETTI__
    if (confetti) confetti.burst(x, y, count)
  } catch (e) {}
}
