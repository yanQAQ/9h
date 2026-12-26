const { PI, sin, cos, abs, min, max, pow } = Math
const tau = PI * 2
const clamp = x => min(1, max(x, 0))
const wave = x => .5 + .5 * cos(tau*x)
const fade = (x, edge = .18) => clamp(min(x,1-x)/edge)

// Reuse the same particle orbits on every render. Complete lifetimes wrap
// off screen or at zero opacity, with no duplicate hold frame at the seam.
function field(count, seed) {
  function random() {
    seed = Math.imul(seed,1664525) + 1013904223 >>> 0
    return seed / 4294967296
  }
  return Array.from({length:count}, () => ({
    phase:random(), x:random(), y:random(), z:random(), s:random(), turn:random(),
  }))
}
const dust = field(195, 96)
const trails = field(22, 816)
const weather = field(236, 981)

function glow(ctx,x,y,r,h,color,opacity) {
  if (opacity < .003) return
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r,h)
  ctx.globalAlpha = min(1,opacity)
  const grad = ctx.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,color)
  grad.addColorStop(.35,color+'77')
  grad.addColorStop(1,color+'00')
  ctx.fillStyle = grad
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
}

function flare(ctx,x,y,size,light,alpha) {
  glow(ctx,x,y,size,size,light,alpha*.49)
  glow(ctx,x,y,size*1.8,size*.038,light,alpha*.67)
  glow(ctx,x,y,size*.18,size*.18,'#feffff',alpha)
  glow(ctx,x,y,size*.045,size*.4,'#fdffff',alpha*.56)
}

// Interpolate by distance, so travelling lights don't speed up at corners.
function along(path,phase) {
  const lengths = path.slice(1).map(([x,y],i) => Math.hypot(x-path[i][0],y-path[i][1]))
  let left = lengths.reduce((a,b)=>a+b)*phase
  for (let i=0; i<lengths.length; i++) {
    const length = lengths[i]
    if (left <= length || i === lengths.length-1) {
      const [x,y] = path[i]
      return [x+(path[i+1][0]-x)*left/length, y+(path[i+1][1]-y)*left/length]
    }
    left -= length
  }
}

export function closure(scene,t) {
  // Fast downstroke, a brief closed frame, then a softer release.
  const nearest = scene.blink.find(time => abs(t-time)<.16)
  if (nearest === undefined) return 0
  const d = t-nearest
  return clamp(d < 0 ? 1.18+d/.077 : 1.22-d/.121)
}

function illumination(ctx,id,scene,t,lid) {
  const {light,core,glow:areas,halo,strips,eyes,phones} = scene
  areas.forEach(([x,y,size], i) => {
    const power = wave(t*(2+i%2)+i*.21)
    glow(ctx,x,y,size,size*.86,light, .036+power*.235)
  })

  // Sweep from the segmented arc behind the pilot into the antenna lights.
  const p = (t*3+.34)%1
  for(let i=0; i<9; i++) {
    const u = p-i*.021
    if(u<0) continue
    const [x,y] = along(halo,u)
    glow(ctx,x,y,19,19,light,(1-i/9)*fade(p)*.75)
    glow(ctx,x,y,7,7,core,(1-i/9)*fade(p))
  }
  const [x,y] = along(halo,p)
  flare(ctx,x,y,66,light,fade(p)*.88)
  strips.forEach((path,i) => {
    const u = (t*3+.92-i*.066)%1
    const [x,y] = along(path,u)
    glow(ctx,x,y,98,92,light,.53*fade(u))
    glow(ctx,x,y,29,28,core,.5*fade(u))
    flare(ctx,x,y,31,light,fade(u)*.67)
  })
  const [cx,cy,rx,ry,ra] = phones
  glow(ctx,cx,cy,103,122,light,.11+.16*wave(3*t))
  // A specular highlight revolves on the elliptical earpiece.
  ctx.save()
  ctx.translate(cx,cy)
  ctx.rotate(ra)
  const angle = tau*4*t
  for (let i=0; i<12; i++) {
    const a = angle - i*.102
    glow(ctx,rx*cos(a),ry*sin(a),11,11,light,.44*(1-i/12))
  }
  flare(ctx,rx*cos(angle),ry*sin(angle),43,light,.78)
  ctx.restore()
  eyes.forEach(([x,y],i) => {
    const s = (i===0 ? .7 : 1)*(1-lid)
    glow(ctx,x,y,25,18,light,s*(.13+.4*wave(3*t-.02)))
    glow(ctx,x-4,y-5,6,6,core,s*pow(wave(3*t-.08),8)*.99)
  })
  if (id === 'amber') {
    flare(ctx,1811,122,161,core,.42+.43*wave(t))
    // Volumetric light in the hangar window.
    ctx.save()
    ctx.translate(1811,122)
    ctx.rotate(-.46+.052*cos(tau*t))
    for (const offset of [-30,37,65]) {
      glow(ctx,-260,offset,1010,38,core,.084+.071*wave(t*2+offset*.1))
    }
    ctx.restore()
  }
}

function streak(ctx,x,y,a,len,width,color,alpha) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(a)
  ctx.globalAlpha=min(alpha,1)
  const grad=ctx.createLinearGradient(-len,0,0,0)
  grad.addColorStop(0,color+'00')
  grad.addColorStop(.87,color)
  grad.addColorStop(1,'#ffffff')
  ctx.fillStyle=grad
  ctx.beginPath()
  ctx.moveTo(-len,0)
  ctx.lineTo(-len*.14,-width)
  ctx.lineTo(0,0)
  ctx.lineTo(-len*.17,width*.58)
  ctx.fill()
  ctx.restore()
}

// Keep the background readable under the dial. Distant particles fade
// as they pass behind the helmet, near particles stay clear of the eyes.
function depthAlpha(scene,x,y,z) {
  const [cx,cy] = scene.eyes[1]
  const d = Math.hypot(x-cx+35, (y-cy-12)*.88)
  return clamp((x-89)/727)*clamp((d-145-(1-z)*148)/146)
}

function speedLines(ctx,id,scene,t) {
  const speed = id==='emerald' ? 1 : .5
  for(const m of trails) {
    const u = (m.phase + t*(3+Math.floor(m.z*4)))%1
    const right = m.x>.68
    const distance = right ? 675 : 1160
    const x = (right ? 1440 : -3) + u*distance
    const angle = id==='amber' ? -.12-m.s*.26 : -.35-m.s*.18
    const y = m.y*1090-128 + (u-.5)*distance*Math.tan(angle)
    const a = depthAlpha(scene,x,y,m.z)*fade(u,.25)*(.23+m.z*.85)*speed
    if (a<.01 || y>870 || y<-130) continue
    const r = 4 + m.z*m.z*18
    streak(ctx,x,y,angle,31+r*9, .56+r*.074,scene.light,a)
    glow(ctx,x-r,y+r*.43,r*2,r*1.16,scene.light,a*.48)
    glow(ctx,x-r,y+r*.43,r*.53,r*.25,scene.core,a*.88)
  }
}

function motes(ctx,id,scene,t) {
  const fire = id==='crimson' || id==='amber'
  for (const m of dust) {
    const u=(m.phase+t*(1+Math.floor(m.s*3)))%1
    const depth=m.z*m.z
    const x= m.x*2190-178 + (u-.5)*(230+540*depth) + 39*sin(tau*(m.y+u*1.45))
    const y= 1030*m.y-72-(u-.5)*((fire ? 643 : 185)+170*depth)+29*cos(tau*(m.turn+u*1.6))
    const a = depthAlpha(scene,x,y,m.z)*fade(u)*(.4+.58*wave(m.s+3*u))*((fire ? .58 : .4)+.7*m.z)
    if(x<0 || x>1930 || y<0 || y>830 || a<.01) continue
    const size=.73+depth*(fire ? 4 : 2.4)
    glow(ctx,x,y,size*5,size*4,scene.light,a*.59)
    if (fire) {
      const angle= -.72+.58*sin(tau*(m.s+u*2))
      streak(ctx,x,y,angle,3.8*size,size*.65,scene.core,a)
      glow(ctx,x,y,size*1.35,size,scene.core,a)
    } else {
      glow(ctx,x,y,size*1.26,size,scene.core,a)
    }
  }
}

function rain(ctx,scene,t) {
  for (const m of weather) {
    const u=(m.phase+t*(6+Math.floor(m.z*12)))%1
    const x=2190*m.x-u*188, y=1040*u-117
    const a=depthAlpha(scene,x,y,m.z)*(.09+.49*m.z*m.z)
    if (a>.01) streak(ctx,x,y,1.76,28+68*m.z,.45+.7*m.z,scene.core,a)
  }
  for (const m of dust.slice(0,32)) {
    const u=(m.phase+t*2)%1
    const x=449+m.x*446, y=m.y*536+250
    const r=4+m.s*15
    glow(ctx,x,y,r,r,scene.light, .57*wave(u))
  }
}

function snow(ctx,scene,t) {
  for (const m of weather.slice(0,165)) {
    const u=(m.phase+t*(1+Math.floor(m.z*2.8)))%1
    const x=m.x*2530-420+(u-.5)*846+42*sin(tau*(u+m.s))
    const y=1000*u-112+35*sin(tau*(u+m.turn))
    const a=depthAlpha(scene,x,y,m.z)*(.2+.74*m.z)*(.44+.56*wave(m.turn+u*2))
    if(a<.01 || x < -20 || x>1940) continue
    const r=1.7+m.z*m.z*6.7
    glow(ctx,x,y,r*3,r*3,scene.light,a*.55)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(PI*(u*m.s*4+m.turn))
    ctx.scale(r*(.2+.8*abs(sin(tau*(m.s+u)))),r)
    ctx.fillStyle=scene.core
    ctx.globalAlpha=a
    ctx.beginPath()
    ctx.moveTo(-.55,0)
    ctx.lineTo(0,-1.54)
    ctx.lineTo(.78,-.09)
    ctx.lineTo(.08,1.1)
    ctx.fill()
    ctx.restore()
    if (m.z>.78) flare(ctx,x,y,20,scene.core,a*pow(wave(u*3+m.phase),11))
  }
}

function blossoms(ctx,scene,t) {
  for (const m of weather.slice(0,52)) {
    const u=(m.phase+t*(m.z>.8 ? 2 : 1))%1
    const angle=tau*(u*1.6+m.turn)
    const x=m.x*2560-264+456*(u-.5)+103*sin(angle)
    const y=u*1120-142+52*sin(1.52*angle)
    const a=depthAlpha(scene,x,y,m.z)*(.44+.55*m.z)*fade(u,.12)
    if(a<.01 || x < -90 || x>2010) continue
    const size=7+m.z*m.z*26
    glow(ctx,x,y,size*1.88,size*1.88,scene.light,a*.57)
    ctx.save()
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=a
    ctx.translate(x,y)
    ctx.rotate(.86*sin(angle)+PI*(m.s+u))
    ctx.scale(size,size*(.08+.92*cos(angle*1.41)))
    const pink=ctx.createLinearGradient(-1,0,.95,0)
    pink.addColorStop(0,'#ff2f98')
    pink.addColorStop(.65,'#ff98d0')
    pink.addColorStop(1,'#fff1fa')
    ctx.fillStyle=pink
    ctx.beginPath()
    ctx.moveTo(-1,.2)
    ctx.bezierCurveTo(-.29,-.26,.14,-.88,1,-.38)
    ctx.lineTo(.74,-.13)
    ctx.lineTo(1,-.11)
    ctx.bezierCurveTo(.7,.57,-.05,.51,-1,.2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-1,.2)
    ctx.quadraticCurveTo(-.12,.19,.74,-.13)
    ctx.quadraticCurveTo(.25,.21,-1,.2)
    ctx.fillStyle='#fff9'
    ctx.fill()
    ctx.restore()
  }
}

export function paint(ctx,scene,id,t,lid) {
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  illumination(ctx,id,scene,t,lid)
  if (id!=='sakura') speedLines(ctx,id,scene,t)
  if (id==='violet') rain(ctx,scene,t)
  else if (id==='sakura') blossoms(ctx,scene,t)
  else if (id==='glacier') snow(ctx,scene,t)
  else motes(ctx,id,scene,t)
  ctx.restore()
}
