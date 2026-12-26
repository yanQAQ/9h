// Each eye is traced in the illustration's own coordinates from nose to temple.
// The mask protects hair strands, the nose contour and the lower lash line.
import { Path2D } from '@napi-rs/canvas'

const eyes = {
  emerald: [
    ['#170e0e', '#6d4f4b', '#b1908d', '#ceafb0',
      'M1228 415 Q1233 387 1270 373 Q1302 353 1333 361 Q1332 382 1320 390 Q1293 413 1229 420',
      [1232,415,1251,379,1292,374,1326,364], [1232,414,1270,417,1308,411,1323,386]],
    ['#190f10', '#49332f', '#926d67', '#cfaea9',
      'M1168 446 Q1156 431 1131 418 Q1110 411 1093 417 L1109 440 Q1125 470 1168 446',
      [1167,446,1154,430,1128,416,1101,428], [1167,446,1143,456,1126,459,1109,441]]
  ],
  violet: [
    ['#180a24', '#733365', '#ac639e', '#ca89c6',
      'M1201 410 Q1189 378 1238 346 Q1274 327 1298 331 Q1297 354 1282 364 Q1255 384 1201 410',
      [1204,410,1216,369,1265,356,1294,333], [1204,410,1235,388,1267,385,1289,355]],
    ['#170a1d', '#491f40', '#894470', '#bc7cb6',
      'M1161 461 Q1163 435 1134 440 Q1125 442 1114 451 L1124 472 L1144 478 Q1157 469 1161 461',
      [1161,459,1160,438,1138,442,1118,458], [1161,461,1147,477,1140,479,1125,472]]
  ],
  crimson: [
    ['#240911', '#8f2d38', '#d2646b', '#e58889',
      'M1238 334 Q1241 303 1276 288 Q1309 269 1346 285 Q1344 301 1333 307 Q1300 325 1238 334',
      [1241,333,1257,290,1307,289,1343,285], [1241,333,1271,319,1314,325,1339,299]],
    ['#240a13', '#702731', '#b84954', '#e38184',
      'M1189 361 L1170 371 L1172 386 L1150 398 L1136 385 L1140 368 Q1168 346 1189 361',
      [1188,361,1173,355,1151,368,1138,389], [1172,384,1160,394,1146,398,1141,393]]
  ],
  glacier: [
    ['#0c1023', '#605775', '#9588a9', '#c1b5d0',
      'M1148 383 Q1134 347 1191 324 Q1224 311 1258 317 Q1259 331 1234 352 Q1204 378 1148 383',
      [1152,383,1169,325,1218,333,1255,318], [1152,387,1183,375,1221,371,1245,338]],
    ['#0d142e', '#50446b', '#8e81a5', '#bcadcc',
      'M1099 422 Q1094 400 1060 408 L1060 421 L1079 447 Q1096 441 1099 422',
      [1098,422,1097,405,1076,404,1059,425], [1099,422,1093,445,1078,448,1073,437]]
  ],
  amber: [
    ['#2a1110', '#903f24', '#da815d', '#ea9d81',
      'M1289 341 Q1273 297 1331 277 Q1370 257 1404 271 Q1400 298 1382 310 Q1353 324 1289 341',
      [1292,340,1307,281,1358,282,1402,271], [1292,340,1328,324,1368,326,1392,295]],
    ['#2a110f', '#88361d', '#c96c47', '#e69876',
      'M1236 383 Q1236 393 1218 400 L1222 411 L1201 423 L1180 411 L1178 385 Q1210 364 1236 383',
      [1235,384,1214,369,1182,385,1178,410], [1220,408,1213,421,1199,423,1186,414]]
  ],
  sakura: [
    ['#39091a', '#af3157', '#ea799a', '#f6a9bc',
      'M1205 363 Q1199 324 1249 306 Q1290 294 1321 299 Q1318 322 1300 332 Q1271 354 1205 363',
      [1210,361,1225,315,1269,315,1318,300], [1210,361,1246,357,1287,345,1303,327]],
    ['#31081c', '#a73052', '#d95f83', '#f39ab0',
      'M1159 410 Q1160 383 1127 384 L1092 396 L1104 421 L1125 431 Q1140 424 1159 410',
      [1158,409,1151,385,1122,388,1094,413], [1159,410,1137,427,1123,434,1105,421]]
  ]
}

const lerp = (a,b,t) => a + (b-a)*t

function point(c,t) {
  const s=1-t
  return [0,1].map(i => s*s*s*c[i]+3*s*s*t*c[i+2]+3*s*t*t*c[i+4]+t*t*t*c[i+6])
}

function eyelid(ctx, [ink, dark, shade, skin, mask, open, shut], amount, far) {
  const c = open.map((n,i) => lerp(n,shut[i],amount))
  const d = far ? -1 : 1
  const f = far ? .76 : 1
  const center = point(shut,.5)
  const angle = Math.atan2(shut[7]-shut[1],d*(shut[6]-shut[0]))
  const nx = -d*Math.sin(angle), ny = Math.cos(angle)
  const depth = Math.max(31, (point(shut,.5)[1]-point(open,.5)[1])+15)
  const ramp = ctx.createLinearGradient(center[0]-nx*depth,center[1]-ny*depth,center[0],center[1])
  ramp.addColorStop(0,dark)
  ramp.addColorStop(.48,shade)
  ramp.addColorStop(.88,skin)
  ramp.addColorStop(1,shade)
  ctx.save()
  ctx.globalAlpha *= Math.min(1,amount*4)
  ctx.save()
  const shape = new Path2D(mask)
  if (amount < .98) {
    ctx.beginPath()
    ctx.moveTo(c[0],c[1])
    ctx.bezierCurveTo(...c.slice(2))
    ctx.lineTo(c[6]+d*60,c[7])
    ctx.lineTo(c[6]+d*60,c[7]-100)
    ctx.lineTo(c[0]-d*55,c[1]-100)
    ctx.lineTo(c[0]-d*55,c[1])
    ctx.clip()
  }
  ctx.fillStyle=ramp
  ctx.strokeStyle=ramp
  ctx.lineJoin="round"
  const opacity = ctx.globalAlpha
  for(const n of [13,11,9,7,5,3,1]) {
    ctx.globalAlpha=opacity*(far ? .08 : .13)
    ctx.lineWidth=n*f
    ctx.stroke(shape)
  }
  ctx.globalAlpha=opacity
  ctx.fill(shape)
  ctx.clip(shape)
  const corner = ctx.createLinearGradient(open[6]+d*4,open[7],open[6]-d*27,open[7])
  corner.addColorStop(0,dark)
  corner.addColorStop(1,dark+"00")
  ctx.fillStyle=corner
  ctx.fill(shape)
  ctx.strokeStyle=dark
  ctx.globalAlpha *= .45
  ctx.lineWidth=1.1
  ctx.beginPath()
  const a=point(open,.1), b=point(open,.8)
  ctx.moveTo(a[0],a[1]-4)
  ctx.quadraticCurveTo(open[2]+d*5,open[3]-6,b[0],b[1]-1)
  ctx.stroke()
  ctx.restore()

  const thick = lerp(10,6,amount)*f
  ctx.fillStyle=ink
  ctx.beginPath()
  ctx.moveTo(c[0],c[1])
  ctx.bezierCurveTo(c[2],c[3]-thick*.35,c[4],c[5]-thick,c[6]+11*f*d,c[7]-2*f)
  ctx.bezierCurveTo(c[4]+4*d,c[5]+thick,c[2],c[3]+thick*.6,c[0],c[1])
  ctx.fill()
  for(const [t,len] of [[.47,7],[.61,10],[.7,7],[.79,15],[.88,10],[.94,15]]) {
    const [x,y] = point(c,t)
    const [u,v] = point(c,t-.065)
    const x1=x+d*len*f*lerp(.5,1,amount)
    const y1=y+f*len*lerp(-1,1.4-t*.85,amount)
    ctx.beginPath()
    ctx.moveTo(u,v)
    ctx.quadraticCurveTo(x,y,x1,y1)
    ctx.quadraticCurveTo(x+d*1.5,y,x,y-1)
    ctx.fill()
  }
  ctx.restore()
}

export function drawBlink(ctx, id, amount) {
  if (!eyes[id] || amount<=0) return
  eyes[id].forEach((eye,i)=>eyelid(ctx,eye,amount,i))
}
