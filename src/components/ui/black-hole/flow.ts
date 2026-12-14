// WebGL 1 works on LAN origins where WebGPU may not be exposed.
// Advect the existing disk texture along two projected orbital paths.
// Overlapping phases keep the gas flowing continuously without moving the lens.
const vertex = `
attribute vec2 point;
varying vec2 uv;
void main() {
  gl_Position = vec4(point,0.,1.);
  uv = vec2(point.x,-point.y)*.5+.5;
}`

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D disk;
uniform float clock;

float flow(vec2 pos, vec2 velocity, float t) {
  float a = fract(t);
  float b = fract(t+.5);
  float f = texture2D(disk, pos - velocity*(a-.5)).r;
  float g = texture2D(disk, pos - velocity*(b-.5)).r;
  return mix(f,g,abs(a*2.-1.));
}

void main() {
  vec3 source = texture2D(disk,uv).rgb;
  vec2 p = uv * vec2(1440.,900.);
  vec2 r = p-vec2(1292.,315.);
  float radius = length(r);
  float front = p.y - (448. - .23*(p.x-1020.));
  float band = smoothstep(-56.,20.,front)*(1.-smoothstep(120.,245.,front));
  float arch = smoothstep(317.,363.,radius)*(1.-smoothstep(450.,540.,radius))
             * (1.-smoothstep(342.,461.,p.y)) * smoothstep(645.,881.,p.x);
  float inner = smoothstep(272.,305.,radius)*(1.-smoothstep(343.,388.,radius))
              *smoothstep(460.,599.,p.y);
  float rim = max(arch,inner);
  vec2 tangent = vec2(-r.y,r.x)/max(radius,1.);
  vec2 across = normalize(vec2(1.,-.23-.00034*(p.x-1050.)));
  vec2 dir = mix(across,-tangent,rim);
  float lane = mix(front,radius,rim);
  float phase = lane*.006 + sin(lane*.058)*.05;
  float strength = max(band,rim)*smoothstep(400.,785.,p.x);
  float mask = strength*smoothstep(.06,.32,source.r);
  vec2 travel = dir*vec2(100./1440.,100./900.)*mask;
  float gas = flow(uv,travel,clock+phase);
  float fine = flow(uv,travel*.64,clock*1.15+phase*1.8);
  float flicker = sin(dot(r,dir)*.022 + lane*.075 - clock*2.35);
  float tone = gas*.72 + fine*.28;
  float light = (tone-source.r)*1.16 + .095*flicker*tone;
  gl_FragColor = vec4(source + mask*light,1.);
}`

export function createFlow(canvas: HTMLCanvasElement, poster: HTMLImageElement, limited: boolean) {
  const gl = canvas.getContext("webgl", { alpha:false, antialias:false, depth:false, powerPreference:"low-power" })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [kind, code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(kind)
    if (!shader) { gl.deleteProgram(program); return }
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return }
  gl.useProgram(program)
  const points = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,points)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const attr = gl.getAttribLocation(program,"point")
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
  const clock = gl.getUniformLocation(program,"clock")
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,poster)
  const compact = limited || canvas.clientWidth < 960
  canvas.width = compact ? 800 : 1280
  canvas.height = canvas.width * 5 / 8
  gl.viewport(0,0,canvas.width,canvas.height)
  const interval = 1000/(compact ? 24 : 30) - 2
  let elapsed = 0, last = 0, frame = 0
  function draw(now:number) {
    if (last === 0 || now-last >= interval) {
      if (last) elapsed += Math.min(.1,(now-last)/1000)
      last = now
      gl!.uniform1f(clock,elapsed*1.38)
      gl!.drawArrays(gl!.TRIANGLES,0,3)
      canvas.classList.add("ready")
    }
    frame = requestAnimationFrame(draw)
  }
  const pause = () => {
    cancelAnimationFrame(frame)
    frame = last = 0
  }
  return {
    run(active:boolean) {
      if (!active) pause()
      else if (!frame) frame = requestAnimationFrame(draw)
    },
    dispose() {
      pause()
      canvas.classList.remove("ready")
      gl.deleteTexture(texture)
      gl.deleteBuffer(points)
      gl.deleteProgram(program)
    },
  }
}
