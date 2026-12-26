// Run from the project root. Pass theme IDs to rebuild only those videos.
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, renameSync } from 'node:fs'
import { scenes } from './scenes.mjs'
import { paint, closure } from './effects.mjs'
import { drawBlink } from './blink.mjs'

const width = 1920, height = 818
const fps = 30, frames = 8 * fps
const output = 'docs/live'
mkdirSync(output, { recursive:true })
const canvas = createCanvas(width,height)
const ctx = canvas.getContext('2d')
const dash = createCanvas(854,480)
const dial = dash.getContext('2d')

// Keep the instrument readout and status bars legible, as in docs/themes.
function shade(x,y,stops) {
  const g = dial.createLinearGradient(0,0,x,y)
  for (const [position,alpha] of stops) g.addColorStop(position,'rgba(2,4,6,'+alpha+')')
  return g
}
const vignette = shade(0,480,[[0,.92],[.0875,.69],[.22,0],[.74,0],[.88,.69],[1,.94]])
const dialBacking = shade(854,0,[[.4,.35],[.64,0]])

function encode(surface,file) {
  const temp = file+'.tmp.mp4'
  const encoder = spawn('ffmpeg',[
    '-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',surface.width+'x'+surface.height,
    '-r',String(fps),'-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-threads','4','-preset','medium','-crf','17','-g',String(frames),
    '-movflags','+faststart',temp
  ],{stdio:['pipe','ignore','inherit']})
  const done = once(encoder,'close')
  return {
    write() {
      // Don't draw over this frame until the encoder has consumed the buffer.
      return new Promise((resolve,reject) => encoder.stdin.write(surface.data(), error => error ? reject(error) : resolve()))
    },
    async finish() {
      encoder.stdin.end()
      const [code] = await done
      if (code) throw Error('Encoding failed for '+file)
      renameSync(temp,file)
    }
  }
}

const ids = process.argv.slice(2)
for (const id of ids.length ? ids : Object.keys(scenes)) {
  if (!Object.hasOwn(scenes,id)) throw Error('Unknown theme: '+id)
  console.time(id)
  const scene = scenes[id]
  const art = await loadImage('docs/art/'+id+'.webp')
  const wide = encode(canvas,output+'/'+id+'.mp4')
  const small = encode(dash,output+'/'+id+'-854x480.mp4')
  const w = height*dash.width/dash.height
  for (let i=0; i<frames; i++) {
    const lid = closure(scene,i/fps)
    ctx.drawImage(art,0,0,width,height)
    if (lid) drawBlink(ctx,id,lid)
    paint(ctx,scene,id,i/frames,lid)
    dial.drawImage(canvas,(width-w)*scene.focus,0,w,height,0,0,dash.width,dash.height)
    for (const gradient of [dialBacking,vignette]) {
      dial.fillStyle = gradient
      dial.fillRect(0,0,dash.width,dash.height)
    }
    await Promise.all([wide.write(),small.write()])
  }
  await Promise.all([wide.finish(),small.finish()])
  console.timeEnd(id)
}
