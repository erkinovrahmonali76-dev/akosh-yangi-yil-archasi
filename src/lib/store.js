import { API } from './api.js'

export const state = {
  user: null,
  adminToken: localStorage.getItem('akosh_admin_token') || null,
  sectionEnabled: {},
  ready: false,
  route: 'home',
  nickname: localStorage.getItem('akosh_nickname') || 'Mehmon',
  avatar: localStorage.getItem('akosh_avatar') || '🎄',
}

export async function initSession() {
  try {
    const r = await API.post('/session', { nickname: state.nickname, avatar: state.avatar })
    state.user = r.user
  } catch (e) {
    state.user = { id: API.deviceId(), nickname: state.nickname, avatar: state.avatar, xp: 0, visits: 0 }
  }
  state.ready = true
  return state.user
}

export function setNickname(n) {
  state.nickname = n
  localStorage.setItem('akosh_nickname', n)
  if (state.user) state.user.nickname = n
}

export function setAvatar(a) {
  state.avatar = a
  localStorage.setItem('akosh_avatar', a)
  if (state.user) state.user.avatar = a
}
