import { initSession } from './lib/store.js'
import { initRouter, registerRoute, navigate } from './lib/router.js'
import { Snowfall, Confetti } from './effects.js'
import { FestiveAudio } from './audio.js'
import { toast } from './lib/ui.js'

// views
import Home from './views/home.js'
import Quiz from './views/quiz.js'
import Gifts from './views/gifts.js'
import Wishes from './views/wishes.js'
import MysteryBox from './views/mysteryBox.js'
import TreeDecorator from './views/treeDecorator.js'
import Rating from './views/rating.js'
import GreetingCard from './views/greetingCard.js'
import Profile from './views/profile.js'
import Admin from './views/admin.js'
import City from './views/city.js'
import Advent from './views/advent.js'
import Games from './views/games.js'
import PostOffice from './views/postOffice.js'
import Medals from './views/medals.js'
import DreamTree from './views/dreamTree.js'
import PhotoBooth from './views/photoBooth.js'
import SantaChat from './views/santaChat.js'
import GiftExchange from './views/giftExchange.js'
import DailyTask from './views/dailyTask.js'
import Stats from './views/stats.js'
import YearVideo from './views/yearVideo.js'
import SantaJourney from './views/santaJourney.js'
import MegaTree from './views/megaTree.js'
import Awards from './views/awards.js'
import Passport from './views/passport.js'
import Portals from './views/portals.js'
import Treasure from './views/treasure.js'
import Lounge from './views/lounge.js'
import WorldGreetings from './views/worldGreetings.js'
import MagicNight from './views/magicNight.js'
import Collection from './views/collection.js'
import Fireworks from './views/fireworks.js'
import Fortune from './views/fortune.js'
import SnowGlobe from './views/snowGlobe.js'
import GiftWorkshop from './views/giftWorkshop.js'
import MusicCenter from './views/musicCenter.js'

async function main() {
  // global effects
  const snowCanvas = document.getElementById('snow-canvas')
  const confettiCanvas = document.getElementById('confetti-canvas')
  window.__AKOSH_SNOW__ = new Snowfall(snowCanvas)
  window.__AKOSH_CONFETTI__ = new Confetti(confettiCanvas)

  // audio
  const audio = new FestiveAudio()
  window.__AKOSH_AUDIO__ = audio
  const musicBtn = document.getElementById('music-toggle')
  let musicOn = false
  musicBtn.addEventListener('click', () => {
    musicOn = !musicOn
    if (musicOn) { audio.start(); musicBtn.textContent = '🔊' } else { audio.stop(); musicBtn.textContent = '🔇' }
  })

  // burger
  const burger = document.getElementById('burger')
  const mobileMenu = document.getElementById('mobile-menu')
  burger.addEventListener('click', () => mobileMenu.classList.toggle('hidden'))
  mobileMenu.addEventListener('click', (e) => {
    if (e.target.dataset && e.target.dataset.nav) mobileMenu.classList.add('hidden')
  })

  // global nav delegation
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav]')
    if (btn) {
      e.preventDefault()
      navigate(btn.dataset.nav)
    }
    const back = e.target.closest('[data-back]')
    if (back) { e.preventDefault(); navigate('home') }
  })

  await initSession()

  // register routes
  const R = (name, fn) => registerRoute(name, fn)
  R('home', Home)
  R('quiz', Quiz)
  R('gifts', Gifts)
  R('wishes', Wishes)
  R('mystery-box', MysteryBox)
  R('tree-decorator', TreeDecorator)
  R('rating', Rating)
  R('greeting-card', GreetingCard)
  R('profile', Profile)
  R('admin', Admin)
  R('city', City)
  R('advent', Advent)
  R('games', Games)
  R('post-office', PostOffice)
  R('medals', Medals)
  R('dream-tree', DreamTree)
  R('photo-booth', PhotoBooth)
  R('santa-chat', SantaChat)
  R('gift-exchange', GiftExchange)
  R('daily-task', DailyTask)
  R('stats', Stats)
  R('year-video', YearVideo)
  R('santa-journey', SantaJourney)
  R('mega-tree', MegaTree)
  R('akosh-awards', Awards)
  R('winter-passport', Passport)
  R('mystery-portals', Portals)
  R('mystery-treasure', Treasure)
  R('winter-lounge', Lounge)
  R('world-greetings', WorldGreetings)
  R('magic-night', MagicNight)
  R('winter-collection', Collection)
  R('fireworks', Fireworks)
  R('fortune-2027', Fortune)
  R('snow-globe', SnowGlobe)
  R('gift-workshop', GiftWorkshop)
  R('winter-music', MusicCenter)

  initRouter()
}

main().catch(err => { console.error(err); document.getElementById('app-view').innerHTML = '<div class="error-view"><h2>Xatolik</h2><p>' + err.message + '</p></div>' })
