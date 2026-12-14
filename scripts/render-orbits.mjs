// Render the five grayscale surfaces once, outside the browser. Run with Node 22+.
import { mkdirSync, writeFileSync } from "node:fs"
import { crc32, deflateSync } from "node:zlib"

const dir = new URL("../public/assets/orbit/", import.meta.url)
mkdirSync(dir, { recursive: true })
function u32(value) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(value)
  return b
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([u32(data.length), body, u32(crc32(body))])
}
function render(name, size, sample) {
  const rows = Buffer.alloc((size + 1) * size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = sample((x + .5) * 2 / size - 1, (y + .5) * 2 / size - 1)
      rows[y * (size+1) + x + 1] = Math.max(0, Math.min(255, Math.round(value)))
    }
  }
  const header = Buffer.concat([u32(size), u32(size), Buffer.from([8, 0, 0, 0, 0])])
  const file = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))])
  writeFileSync(new URL(name + ".png", dir), file)
  console.log(name, file.length)
}

let seed = 193602
const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
const map = Float32Array.from({ length: 65536 }, random)
const fade = t => t*t*(3-2*t)
const mix = (a,b,t) => a + (b-a)*t
const sat = x => Math.max(0,Math.min(1,x))
function noise(x,y) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = fade(x-i), v = fade(y-j)
  const p = i + j * 257
  return mix(mix(map[p&65535],map[(p+1)&65535],u),
    mix(map[(p+257)&65535],map[(p+258)&65535],u),v) - .5
}
function clouds(x,y,octaves=6) {
  let v = 0, weight = 1
  for (let i=0;i<octaves;i++) {
    v += weight * noise(x,y)
    const a = 1.62*x + 1.23*y
    y = 1.62*y - 1.23*x
    x = a
    weight *= .57
  }
  return v
}

function ice(x,y) {
  const a = clouds(x*5.2,y*5.2)
  const b = clouds(7*x+1.2*a,7*y-.7*a)
  return .62 + .48*a + .47*b + .13*Math.sin(a*31+b*4)
}
function bands(x,y) {
  const w = clouds(x*5, y*13, 4)
  const v = y + .016*w + .006*clouds(x*22, y*89, 3)
  const lanes = noise(v*9, 32) + .52*noise(v*39,6) + .33*noise(v*116,x*.7)
  return .75 + lanes*.65 + .13*w + .14*noise(v*260, x*9) + .08*Math.cos(v*165)
}
function stone(x,y) {
  const a = clouds(x*3, y*3)
  const b = clouds(x*22 + a*1.5,y*22,5)
  let shade = .68 + a*.43 + b*.41
  for (const density of [5,12,27,62,114]) {
    const u = x*density, v = y*density
    const i = Math.floor(u), j = Math.floor(v)
    const p = (i*17+j*281+density) & 65535
    const w = .08+.3*map[p]**3
    const dx = (u-i-.5-.26*(map[p^31]-.5))/w
    const dy = (v-j-.5-.26*(map[p^27]-.5))/w
    const r = Math.hypot(dx,dy)
    if (r < 1.27) {
      const wall = Math.exp(-((r-.83)**2)*25)
      shade += .35*(dy+.6*dx)*wall - .14*sat((1-r)*6) + .14*Math.exp(-((r-1)**2)*70)
    }
  }
  return shade
}
function storm(x,y) {
  const a = clouds(x*3,y*3)
  const b = clouds(x*3+a,y*3-a)
  const c = clouds(x*5+2*b,y*5+.8*a)
  return .68+.69*c+.32*b+.22*Math.sin(b*26+3*c)
}
function lattice(x,y) {
  const ribs = Math.min(Math.abs(Math.sin(x*22)),Math.abs(Math.sin(y*22)))
  const field = noise(Math.floor(x*22/Math.PI),Math.floor(y*22/Math.PI))
  return .39+.29*field+.11*Math.cos(y*238)+.86*sat(1-ribs*5)
}

function sphere(name, surface, tilt) {
  const cs = Math.cos(tilt), sn = Math.sin(tilt)
  render(name, 512, (x,y) => {
    const r2 = x*x+y*y
    if (r2>1) return 0
    const z = Math.sqrt(1-r2)
    const u = x*cs - y*sn
    const v = y*cs + x*sn
    const latitude = Math.asin(v*.982 - z*.189)
    const longitude = Math.atan2(u, z*.982 + v*.189)
    const material = surface(longitude,latitude) + (random()-.5)*.097
    const incidence = -.67*x - .63*y + .39*z
    const light = Math.pow(sat(incidence*1.1+.025),.68)
    const rim = Math.pow(1-z,5)
    const shine = sat(.5 - .45*x - .42*y)
    const tone = 6 + 222*material*(light+.032) + 63*shine**5 + rim*(14 + 164*shine)
    return 4 * Math.round(tone / 4 + (random()-.5)*.68)
  })
}

sphere("bands", bands, .32)
sphere("stone", stone, -.15)
sphere("storm", storm, .76)
sphere("lattice", lattice, -.45)
sphere("ice", ice, .56)
render("stars", 720, () => random() > .9983 ? 40+190*random()**2 : 0)
