import { makePoster, downloadCanvas, shareCanvas } from '../lib/ui.js'
import { state } from '../lib/store.js'
import { toast } from '../lib/ui.js'

export default async function renderGreetingCard(view) {
  view.innerHTML = `
    <div class="page">
      <h1 class="page-title">📸 MAXSUS TABRIKNOMA</h1>
      <div class="gc-form glass">
        <label>Ismingiz<input id="gc-name" type="text" value="${state.nickname}"></label>
        <label>Tabrik matni<textarea id="gc-text" rows="3" placeholder="Yangi yil tabrigi..."></textarea></label>
        <button class="btn-primary" id="gc-gen">🎨 Yaratish</button>
      </div>
      <div class="gc-preview glass hidden" id="gc-preview">
        <canvas id="gc-canvas" width="1080" height="1350"></canvas>
        <div class="modal-actions">
          <button class="btn-primary" id="gc-dl">⬇ Yuklab olish</button>
          <button class="btn-secondary" id="gc-sh">📤 Ulashish</button>
        </div>
      </div>
    </div>
  `
  document.getElementById('gc-gen').addEventListener('click', () => {
    const name = document.getElementById('gc-name').value.trim() || state.nickname
    const text = document.getElementById('gc-text').value.trim() || 'Yangi yilingiz muborak!'
    const canvas = makePoster({ name, lines: [text.slice(0,40), text.slice(40,80), '2027 yil muborak!'], footer: 'AKOSH YANGI YIL ARCHASI 2027' })
    const target = document.getElementById('gc-canvas')
    target.getContext('2d').drawImage(canvas, 0, 0, target.width, target.height)
    document.getElementById('gc-preview').classList.remove('hidden')
    document.getElementById('gc-dl').onclick = () => downloadCanvas(target, 'akosh-card.png')
    document.getElementById('gc-sh').onclick = () => shareCanvas(target, 'akosh-card.png')
    toast('Tabriknoma yaratildi', 'success')
  })
}
