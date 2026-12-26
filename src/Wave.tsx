import {useEffect,useRef} from 'react'
import type {Progress} from './Sequence'

export function Wave({progress}:{progress:Progress}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'})
  if(!gl)return
  const program=gl.createProgram()!
  function shader(type:number,source:string){
   const s=gl!.createShader(type)!
   gl!.shaderSource(s,source);gl!.compileShader(s)
   gl!.attachShader(program,s);gl!.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  precision highp float;
  uniform float phase,ratio;
  out float alpha;
  void main(){
    float x=float(gl_VertexID%340)/339.0;
    float strip=float(gl_VertexID/340)/43.0-.5;
    float angle=x*7.5+strip*2.6+phase;
    float z=cos(angle*1.45+strip*1.3);
    float y=sin(angle)*.24+sin(angle*1.73)*.12+strip*(.22+.22*z);
    gl_Position=vec4((x-.5)*2.02,y-.11,0.,1.);
    gl_PointSize=(1.1+z*.42)*ratio;
    alpha=(.24+.16*z)*(1.-abs(strip)*1.4);
  }`)
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision mediump float;
  in float alpha;
  out vec4 color;
  void main(){color=vec4(1.,.82,.61,alpha);}`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE)
  const phase=gl.getUniformLocation(program,'phase'),ratio=gl.getUniformLocation(program,'ratio')
  const draw=()=>{
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform1f(phase,progress.current*6.4)
   gl.drawArrays(gl.POINTS,0,340*44)
  }
  const resize=new ResizeObserver(()=>{
   const dpr=Math.min(devicePixelRatio,1.5,1920/canvas.clientWidth)
   canvas.width=canvas.clientWidth*dpr;canvas.height=canvas.clientHeight*dpr
   gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(ratio,dpr);draw()
  })
  resize.observe(canvas)
  document.addEventListener('tyson-scrub',draw)
  return ()=>{resize.disconnect();document.removeEventListener('tyson-scrub',draw);gl.deleteProgram(program)}
 },[progress])
 return <canvas className="wave" aria-hidden ref={ref}/>
}
