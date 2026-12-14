// Mobile camera and dust from the Orbit Karya layout, in poster coordinates.
export function createFlight(scene: HTMLDivElement, space: HTMLDivElement, sky: HTMLCanvasElement,
  motion: (yaw: number, boost: number) => void) {
  const ctx = sky.getContext("2d")
  const tau = 2*Math.PI
  const dust = Array.from({length:86},(_,i)=>({
    angle:Math.random()*tau, lane:Math.random(), rate:.22+Math.random()*.54,
    strength:.18+Math.random()*.76, depth:.75+Math.random()*.6,
    size:i%15===0 ? 1.55 : .5+Math.random()*.64,
  }))
  let width=0, height=0, imageWidth=0, originX=0, originY=0
  let targetX=0, targetY=0, x=0, y=0, mouseX=-999, mouseY=-999
  let speed=0, phase=0, elapsed=0, burst=0, glow=0, held=false
  let pulseX=0, pulseY=0, pulseAge=2, frame=0, last=0
  function measure() {
    width=scene.clientWidth
    height=scene.clientHeight
    const scale=Math.min(devicePixelRatio||1,1.35,Math.sqrt(330000/(width*height)))
    sky.width=Math.round(width*scale)
    sky.height=Math.round(height*scale)
    ctx?.setTransform(scale,0,0,scale,0,0)
    imageWidth=space.offsetWidth
    originX=space.offsetLeft+imageWidth*.912
    originY=space.offsetTop+space.offsetHeight*.349
  }
  const resize=new ResizeObserver(measure)
  resize.observe(scene)
  measure()

  function draw(c:CanvasRenderingContext2D,cx:number,cy:number,roll:number,entry:number) {
    c.clearRect(0,0,width,height)
    const radius=imageWidth*.19, stretch=.024+speed*.21+entry*.12
    const cos=Math.cos(roll),sin=Math.sin(roll)
    c.lineCap="round"
    c.strokeStyle="#f2f4ff"
    c.fillStyle="white"
    dust.forEach((p,i)=>{
      const theta=p.angle+phase*p.rate
      const a=Math.sin(theta), b=Math.cos(theta)
      const narrow=i%6===1
      const ring=radius*(narrow?1.06+p.lane*.23:1.5+p.lane*3.7)
      const axis=narrow?.99:.61*p.depth
      const px=cx+ring*(b*cos-a*axis*sin)
      const py=cy+ring*(b*sin+a*axis*cos)
      if(px < -150 || px>width+160 || py < -120 || py>height+120) return
      const tail=stretch*(.28+p.rate)*(i%5===0?1:.26)
      const u=Math.sin(theta-tail), v=Math.cos(theta-tail)
      const shine=(1-.45*Math.cos(theta*4+p.angle))*p.strength
      const power=Math.min(1,Math.max(0,height-py)/(height*.22))*.87
      const tangent=ring*Math.tan(tail/2)
      c.lineWidth=p.size*(narrow?.74:1)
      c.globalAlpha=Math.min(.95,shine*power*(.62+speed*.47))
      c.beginPath()
      c.moveTo(cx+ring*(v*cos-u*axis*sin),cy+ring*(v*sin+u*axis*cos))
      c.quadraticCurveTo(px+tangent*(b*axis*sin+a*cos),py-tangent*(b*axis*cos-a*sin),px,py)
      c.stroke()
      c.globalAlpha=Math.min(1,shine*power*1.6)
      c.beginPath()
      c.arc(px,py,p.size,0,tau)
      c.fill()
      if(i%15===0) glint(c,px,py,5+3*shine)
    })
    if(glow>.02){
      c.globalAlpha=glow*.55
      const lens=c.createRadialGradient(mouseX,mouseY,0,mouseX,mouseY,64)
      lens.addColorStop(0,"#fff8")
      lens.addColorStop(.14,"#ffffff27")
      lens.addColorStop(1,"#fff0")
      c.fillStyle=lens
      c.fillRect(mouseX-64,mouseY-64,128,128)
      c.globalAlpha=glow*.94
      glint(c,mouseX,mouseY,10)
      c.globalAlpha=glow*.55
      c.beginPath()
      c.arc(mouseX,mouseY,held?12:20,phase,phase+4.85)
      c.stroke()
    }
    if(pulseAge<1){
      c.globalAlpha=(1-pulseAge)**2*.9
      c.lineWidth=1.3
      c.beginPath()
      c.arc(pulseX,pulseY,6+(1-(1-pulseAge)**3)*Math.min(260,width*.32),0,tau)
      c.stroke()
    }
    c.globalAlpha=1
  }
  function tick(now:number) {
    frame=requestAnimationFrame(tick)
    if(last && now-last<1000/24-2) return
    const dt=last?Math.min(.08,(now-last)/1000):0
    last=now
    elapsed+=dt
    pulseAge+=dt*1.23
    burst=Math.max(0,burst-dt)
    const entry=Math.max(0,1-elapsed/2)**3
    const follow=1-Math.exp(-dt*6.8)
    glow+=((mouseX>=0?1:0)-glow)*follow
    const fast=held||burst>0
    speed+=((fast?1:0)-speed)*(1-Math.exp(-dt*(fast?8:3.5)))
    x+=(targetX-x)*follow
    y+=(targetY-y)*follow
    phase+=dt*(.68+speed*3.7+entry*3.5)
    const scroll=Math.min(1,Math.max(0,window.scrollY/height))
    const rotation=Math.sin(elapsed*.5)*1.6+x*3.2+speed*5.2-entry*9-scroll*5
    const zoom=1.085+.018*Math.sin(elapsed*.73)+entry*.23+speed*.19+scroll*.1
    const dx=imageWidth*(.021*x+.006*Math.sin(elapsed*.42))
    const dy=height*(.055*y+.012*Math.cos(elapsed*.65)+.14*scroll)
    space.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${zoom.toFixed(4)}) rotate(${rotation.toFixed(2)}deg)`
    motion(x+Math.sin(elapsed*.34)*.16,speed+entry*.55)
    if(ctx) draw(ctx,originX+dx,originY+dy,-.29+rotation*Math.PI/180,entry)
  }
  function leave() { mouseX=-999; targetX=targetY=0; held=false }
  return {
    run(active:boolean) {
      if(active && !frame) frame=requestAnimationFrame(tick)
      if(!active){ cancelAnimationFrame(frame); frame=last=glow=0; leave() }
    },
    aim(px:number,py:number,offset?:number) {
      mouseX=px
      mouseY=py
      targetX=Math.max(-1,Math.min(1,offset??(px/width*2-1)))
      targetY=py/height*2-1
    },
    press(down:boolean) {
      held=down
      if(down){burst=.8; pulseAge=0; pulseX=mouseX; pulseY=mouseY}
    },
    leave,
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      ctx?.clearRect(0,0,width,height)
      space.style.removeProperty("transform")
    },
  }
}

function glint(c:CanvasRenderingContext2D,x:number,y:number,r:number) {
  c.beginPath()
  c.moveTo(x-r,y)
  c.lineTo(x+r,y)
  c.moveTo(x,y-r)
  c.lineTo(x,y+r)
  c.lineWidth=.9
  c.stroke()
}
