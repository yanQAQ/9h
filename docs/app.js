import { themes, artPath, backgroundPath, screen } from './display.js'

const $ = selector => document.querySelector(selector)
const gallery = $('#gallery')
const hero = $('.hero')
const preview = $('#preview')
const about = $('#about')
const stage = $('#stage')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let featured = 0
let requested = 0
let selected = 0
let galleryMode = 'dash'
let previewMode = 'dash'
let animation
let coverRequest = 0

function press(group, value) {
  for (const button of group.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', button.dataset.mode === value)
  }
}

function feature(index) {
  requested = index
  const theme = themes[index]
  const request = ++coverRequest
  const img = new Image()
  img.alt = ''
  img.className = 'cover'
  img.style.setProperty('--mobile', theme.mobile + '%')
  img.onload = () => {
    if (request !== coverRequest) return
    featured = index
    const old = $('.cover.current')
    document.documentElement.style.setProperty('--accent', theme.color)
    $('.scenery').append(img)
    img.getBoundingClientRect()
    img.classList.add('current')
    old.classList.remove('current')
    setTimeout(() => old.remove(), 550)
    $('h1').textContent = theme.name
    $('.title-block .en').textContent = theme.en
    $('.counter b').textContent = String(featured + 1).padStart(2, '0')
    $('.track').style.setProperty('--progress', (featured + 1) / themes.length * 100 + '%')
    if (!reduced.matches) $('.title-block').animate(
      [{ transform: 'translateX(-10px)', opacity: .25 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 350, easing: 'ease-out' }
    )
  }
  img.src = artPath(theme)
}

function populate(mode) {
  galleryMode = mode
  press($('.collection-head'), mode)
  gallery.innerHTML = themes.map((theme, index) => `
    <button class="card" style="--accent:${theme.color};--focus:${theme.focus}%" data-index="${index}"
      aria-haspopup="dialog" aria-label="预览${theme.name}${mode === 'art' ? '原画' : '仪表'}">
      ${screen(theme, mode)}
      <span class="card-info">
        <span class="chip"></span><strong>${theme.name}</strong>
        <span class="en">${theme.en}</span>
        <svg class="icon" aria-hidden="true"><use href="#full"/></svg>
      </span>
    </button>`).join('')
}

function animateSpeed(target) {
  if (reduced.matches) return
  const element = stage.querySelector('.speed')
  const start = performance.now()
  function tick(time) {
    const t = Math.min(1, (time - start) / 1550)
    const speed = Math.round(target * (1 - Math.pow(1 - t, 3)))
    if (speed <= target) element.textContent = speed
    if (t < 1) animation = requestAnimationFrame(tick)
  }
  tick(start)
}

function show(index, mode) {
  cancelAnimationFrame(animation)
  selected = index
  previewMode = mode
  const theme = themes[selected]
  preview.style.setProperty('--accent', theme.color)
  $('#work-name').textContent = theme.name
  $('#work-en').textContent = theme.en
  press($('.preview-controls'), mode)
  stage.innerHTML = screen(theme, mode) +
    '<button class="exit-screen round" aria-label="退出全屏"><svg class="icon"><use href="#close"/></svg></button>'
  $('#hint').textContent = mode === 'art'
    ? '全景原画 · 保存的是 854 × 480 仪表背景'
    : 'D2X 5 寸 · 854 × 480 · 数据为模拟展示'
  const link = $('.download')
  link.href = backgroundPath(theme)
  link.download = 'YanQAQ-' + theme.name + '-854x480.jpg'
  if (!preview.open) preview.showModal()
  if (mode === 'dash') animateSpeed(theme.speed)
}

function shift(direction) {
  const next = value => (value + direction + themes.length) % themes.length
  if (preview.open) show(next(selected), previewMode)
  else if (!about.open) feature(next(requested))
}

function exitScreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  stage.classList.remove('expanded')
  $('#expand').focus({ preventScroll: true })
}

$('#expand').onclick = async () => {
  if (stage.requestFullscreen) {
    try {
      await stage.requestFullscreen()
      return
    } catch { /* The embedded or mobile viewer may only support CSS fullscreen. */ }
  }
  stage.classList.add('expanded')
  $('.exit-screen').focus()
}
stage.onclick = event => {
  if (event.target.closest('.exit-screen')) exitScreen()
}
preview.oncancel = event => {
  if (stage.classList.contains('expanded')) {
    event.preventDefault()
    exitScreen()
  }
}
preview.onclose = () => {
  cancelAnimationFrame(animation)
  stage.classList.remove('expanded')
}

for (const dialog of [preview, about]) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
}

$('#open-display').onclick = () => show(featured, 'dash')
$('#open-art').onclick = () => show(featured, 'art')
$('#open-about').onclick = () => about.showModal()
for (const button of document.querySelectorAll('[data-shift]')) {
  button.onclick = () => shift(Number(button.dataset.shift))
}
for (const button of document.querySelectorAll('[data-mode]')) {
  button.onclick = () => preview.open ? show(selected, button.dataset.mode) : populate(button.dataset.mode)
}
gallery.addEventListener('click', event => {
  const button = event.target.closest('[data-index]')
  if (button) show(Number(button.dataset.index), galleryMode)
})
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || about.open) return
  if (!preview.open && hero.getBoundingClientRect().bottom < 200) return
  if (event.key === 'ArrowLeft') shift(-1)
  if (event.key === 'ArrowRight') shift(1)
})

for (const area of [hero, stage]) {
  let origin
  area.addEventListener('touchstart', event => {
    origin = event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  area.addEventListener('touchend', event => {
    if (!origin) return
    const end = event.changedTouches[0]
    const dx = end.clientX - origin.clientX
    const dy = end.clientY - origin.clientY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) shift(dx > 0 ? -1 : 1)
    origin = null
  }, { passive: true })
}

function markSection() {
  const atGallery = $('#collection').getBoundingClientRect().top < innerHeight * .38 ||
    (scrollY > 80 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
  const active = atGallery ? '#collection' : '#home'
  for (const item of document.querySelectorAll('nav a')) {
    if (item.hash === active) item.setAttribute('aria-current', 'page')
    else item.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', markSection, { passive:true })
populate('dash')
markSection()
