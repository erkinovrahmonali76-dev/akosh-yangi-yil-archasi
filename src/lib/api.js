const BASE = '/api'

function deviceId() {
  let id = localStorage.getItem('akosh_device_id')
  if (!id) {
    id = 'dev-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem('akosh_device_id', id)
  }
  return id
}

export const API = {
  async call(path, { method = 'GET', body, token } = {}) {
    const headers = { 'Content-Type': 'application/json', 'x-device-id': deviceId() }
    if (token) headers['Authorization'] = 'Bearer ' + token
    const opts = { method, headers }
    if (body !== undefined) opts.body = JSON.stringify(body)
    const res = await fetch(BASE + path, opts)
    let data = {}
    try { data = await res.json() } catch (e) { data = { ok: false, error: 'Bad JSON' } }
    if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status))
    return data
  },
  get: (p, o) => API.call(p, { ...o, method: 'GET' }),
  post: (p, b, o) => API.call(p, { ...o, method: 'POST', body: b }),
  patch: (p, b, o) => API.call(p, { ...o, method: 'PATCH', body: b }),
  deviceId,
}
