// Primary-screen design coordinates follow the D2X 5-inch canvas.
export const themes = [
  { id: 'emerald', name: '翡翠幻影', en: 'Emerald Phantom', color: '#52ff91', focus: 30, mobile: 66, speed: 36, description: '银发绿瞳的骑手身着墨绿机甲，回望身后的绿色光轨' },
  { id: 'violet', name: '紫电夜行', en: 'Violet Drive', color: '#ce83ff', focus: 34, mobile: 68, speed: 42, description: '紫发骑手在霓虹雨夜里轻扶机械兔耳耳机' },
  { id: 'crimson', name: '赤焰风暴', en: 'Crimson Storm', color: '#ff5062', focus: 34, mobile: 70, speed: 48, description: '红色日轮与火星映亮黑发骑手的绯红装甲' },
  { id: 'glacier', name: '冰川回响', en: 'Glacier Echo', color: '#5cceff', focus: 16, mobile: 62, speed: 32, description: '冰蓝色长发的骑手披着白色机甲掠过雪峰' },
  { id: 'amber', name: '落日超频', en: 'Solar Boost', color: '#ffa847', focus: 45, mobile: 72, speed: 45, description: '橙甲金发的骑手在日落时的机库里露出笑容' },
  { id: 'sakura', name: '绯樱信号', en: 'Sakura Signal', color: '#ff79bf', focus: 39, mobile: 69, speed: 28, description: '粉发骑手在飘落的樱花中回望灯火通明的街道' },
]

export const artPath = theme => './art/' + theme.id + '.webp'
export const backgroundPath = theme => './themes/' + theme.id + '.jpg'
export const wallpaperPath = (theme, art) => './live/' + theme.id + (art ? '' : '-854x480') + '.mp4'

const fixed = n => Number(n.toFixed(2))
function point(radius, angle) {
  const r = angle * Math.PI / 180
  return [180 + radius * Math.cos(r), 180 + radius * Math.sin(r)].map(fixed).join(' ')
}
function arc(radius, start, end) {
  return 'M' + point(radius, start) + 'A' + radius + ' ' + radius + ' 0 ' +
    (end - start > 180 ? 1 : 0) + ' 1 ' + point(radius, end)
}
function ticks(count, start, sweep, outer, length) {
  const paths = []
  for (let i = 0; i <= count; i++) {
    const angle = start + sweep * i / count
    paths.push('M' + point(outer, angle) + 'L' + point(outer - length, angle))
  }
  return paths.join('')
}

// The dial alone can also be rendered as a transparent PNG for the theme editor.
export function dial(color, mode) {
  const parked = mode === 'park'
  const lanes = parked ? 3 : 8
  let rim = ''
  for (let i = 0; i < lanes; i++) {
    const angle = 134 + i * 272 / lanes
    rim += '<path stroke-width="8" d="' + arc(164, angle, angle + 272 / lanes - 1.5) + '"/>'
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="360" height="360" fill="none">
    <circle cx="180" cy="180" r="157" fill="#020507" opacity=".4"/>
    <g stroke="${color}">
      <path d="${arc(176,142,258)} ${arc(176,282,398)}" opacity=".7" stroke-width="2"/>
      ${rim}
      <path d="${ticks(72,134,272,152,7)}" stroke-width="2" opacity=".75"/>
      <path d="${ticks(12,134,272,152,13)}" stroke-width="4"/>
      <path d="${arc(135,135,405)}" stroke-width="1" opacity=".4"/>
      <path d="${arc(161,55,125)}" stroke-width="2" opacity=".55"/>
      <path d="${arc(146,56,124)}" stroke-width="2" opacity=".2"/>
    </g>
    <path d="M148 310h14l-6 11h-14zm22 0h14l-6 11h-14zm22 0h14l-6 11h-14zm22 0h7l-6 11h-7z" fill="${color}"/>
  </svg>`
}

export function gear(symbol) {
  const color = {E:'#52ff90',C:'#3badff',F:'#ff4756',R:'#ffca32'}[symbol] || '#fff'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="44" viewBox="0 0 64 44">
    <path d="M10 2H62V34L54 42H2V10Z" fill="#080c12" stroke="${color}" stroke-width="3"/>
    <text x="32" y="34" font-weight="900" fill="${color}" font-family="Orbitron,sans-serif" font-size="32" text-anchor="middle">${symbol}</text>
  </svg>`
}

export function reading(value) {
  return `<text class="speed" text-anchor="middle" x="0" y="0" transform="translate(228 273) skewX(-8)" font-size="124" letter-spacing="-6" font-family="Orbitron,sans-serif" font-weight="900">${value}</text>`
}

function instrument(theme, mode) {
  const parked = mode === 'park'
  const charge = mode === 'charge'
  const center = charge
    ? `<path fill="${theme.color}" d="M238 106l-38 54h27l-8 37 39-55h-27Z"/>
       <text text-anchor="middle" x="230" y="265" font-family="Orbitron,sans-serif" font-weight="900" font-size="68">86%</text>
       <text text-anchor="middle" x="230" y="310" font-size="28">CHARGING</text>`
    : reading(parked ? 'P' : theme.speed) + (parked ? '' : `
       <g transform="translate(198 111) scale(.88)">${gear('C')}</g>
       <text x="230" y="317" font-size="34" text-anchor="middle">km/h</text>`)
  return `<svg class="hud" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 854 480" fill="white" font-family="Rajdhani, sans-serif" font-weight="600" font-size="28">
    <g transform="translate(50 52)">${dial(theme.color,mode)}</g>
    ${center}
    <text x="20" y="33" font-size="34">09:41</text>
    <path d="M112 31v-5h5v5zm9 0v-10h5v10zm9 0v-16h5v16zm9 0V9h5v22z"/>
    <path d="M158 13l17 14-9 7V8l9 7-17 14" stroke="#59beff" fill="none" stroke-width="3"/>
    <text x="427" y="32" letter-spacing="2" text-anchor="middle" fill="#62ff99">${charge ? 'CHARGING' : parked ? 'PARK' : 'READY'}</text>
    <path d="M740 30h22a7 7 0 1 0-2-14 10 10 0 0 0-19 2 6 6 0 0 0-1 12Z"/>
    <text x="833" y="33" text-anchor="end">23°C</text>
    <text x="20" y="461">TRIP <tspan font-size="32">18.6</tspan> km</text>
    <text x="333" y="461" text-anchor="end" font-size="32">86%</text>
    <rect x="347" y="445" width="160" height="12" rx="5" fill="#414c4b"/>
    <rect x="347" y="445" width="138" height="12" rx="5" fill="#54fc99"/>
    <text x="520" y="461"><tspan font-size="32">72</tspan> km</text>
    <text x="834" y="461" text-anchor="end">ODO <tspan font-size="32">1628</tspan> km</text>
  </svg>`
}

export function screen(theme, mode) {
  const art = mode === 'art'
  const alt = art ? theme.description : theme.name + '仪表，' + ({ dash: '行驶 ' + theme.speed + ' km/h', park: '驻车', charge: '充电 86%' })[mode]
  return `<span class="screen ${art ? 'art' : 'dash'}" data-wallpaper="${wallpaperPath(theme, art)}" role="img" aria-label="${alt}">
    <img alt="" src="${art ? artPath(theme) : backgroundPath(theme)}" draggable="false">
    ${art ? '' : instrument(theme, mode)}
  </span>`
}
