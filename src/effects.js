import * as T from 'three'

const tau = Math.PI * 2
const random = () => Math.random() - 0.5

// Perspective embers are scattered through world space rather than drawn
// onto the artwork. Each scene changes their direction and spectrum.
export function flecks(count) {
  const geometry = new T.BufferGeometry()
  const positions = Float32Array.from({ length: count * 3 }, () => random() * 23)
  const seeds = Float32Array.from({ length: count }, () => Math.random())
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('seed', new T.BufferAttribute(seeds, 1))
  const uniforms = {
    time: { value: 0 },
    color: { value: new T.Color() },
    flight: { value: 0 },
    density: { value: 1 },
    scale: { value: 500 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time,flight,density,scale;
      attribute float seed;
      varying float brightness, tilt;
      void main(){
        vec3 pos=position;
        float walk=time*(0.24+seed*0.63);
        pos.y=mod(pos.y+walk+9.,18.)-9.;
        pos.x+=sin(walk+seed*13.)*.66+cos(pos.y*.35)*.61;
        pos.z+=sin(walk*.6)*1.2;
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        eye.z+=flight*2.4;
        gl_Position=projectionMatrix*eye;
        float d=max(0.5,-eye.z);
        gl_PointSize=clamp((.031+seed*seed*.19+flight*.18)*scale/d,1.5,62.);
        brightness=clamp(d*.47-.12,0.,1.)*(.6+.4*sin(walk*3.+seed*15.))*density;
        tilt=seed*1.4-.1+sin(walk)*.46;
      }`,
    fragmentShader: `
      varying float brightness,tilt;
      uniform vec3 color;
      void main(){
        vec2 v=gl_PointCoord-.5;
        float c=cos(tilt),s=sin(tilt);
        vec2 p=mat2(c,-s,s,c)*v;
        float r=length(p*vec2(1.25,4.6));
        float light=pow(max(0.,1.-length(v)*2.),3.);
        float alpha=brightness*(1.6*(1.-smoothstep(.07,.42,r))+.64*light);
        gl_FragColor=vec4(color+vec3(.5,.25,.065)*(1.-smoothstep(.0,.2,r)),alpha);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Points(geometry, material)
  obj.frustumCulled = false
  const palette = ['#ff5514', '#97efff', '#e5cdff', '#ff6d19', '#40adff', '#ff6720']
  return {
    obj,
    update(i, t, flare, h) {
      uniforms.time.value = t
      uniforms.color.value.set(palette[i])
      uniforms.flight.value = flare
      uniforms.density.value = 1.37 + flare
      uniforms.scale.value = h * 0.85
    },
  }
}

export function fragments(leaf = false) {
  const outline = new T.Shape()
  outline.moveTo(0, -1)
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 4.55
    outline.lineTo(Math.sin(a - 0.31) * 0.34, Math.cos(a - 0.31) * 0.34)
    outline.lineTo(Math.sin(a), Math.cos(a))
  }
  const geo = leaf ? new T.ShapeGeometry(outline) : new T.DodecahedronGeometry(0.85)
  const mat = new T.MeshPhongMaterial({
    flatShading: true,
    side: T.DoubleSide,
    shininess: 65,
    specular: leaf ? 0x511100 : 0x5374cc,
  })
  const obj = new T.InstancedMesh(geo, mat, leaf ? 65 : 52)
  obj.frustumCulled = false
  const dummy = new T.Object3D()
  const randoms = Array.from({ length: obj.count }, (_, i) => {
    const hex = leaf
      ? [0xff2310, 0xb11405, 0xff590a, 0xff921c]
      : [0x131429, 0x3e4163, 0x161630, 0x252547]
    obj.setColorAt(i, new T.Color(hex[i % 4]))
    return [
      random() * 7,
      random() * 9,
      random() * 10,
      Math.random() * tau,
      0.025 + Math.random() ** 3 * 0.143,
    ]
  })
  return {
    obj,
    update(t, flare) {
      randoms.forEach(([x, y, z, a, s], i) => {
        const h = leaf ? ((((y - t * 0.63) % 10) + 15) % 10) - 5 : y + Math.sin(t + a) * 0.32
        const dir = t * (leaf ? 0.37 : 0.075) + a
        const r = (Math.abs(x) + 1.6) * (1 + flare * 0.32)
        dummy.position.set(Math.cos(dir) * r, h, Math.sin(dir) * r * 0.72 + z * 0.24)
        dummy.rotation.set(a + t * (leaf ? 1.5 : 0.21), a * 3 + t * 0.73, t + a)
        dummy.scale.set(s, s * (leaf ? 1.21 : 1.6), s)
        dummy.updateMatrix()
        obj.setMatrixAt(i, dummy.matrix)
      })
      obj.instanceMatrix.needsUpdate = true
    },
  }
}

// A swept, tapered ribbon with an emissive core. The vertex shader creates
// broken arcs of lightning, flame, whipping cloth or rolling cloud banks.
export function stream(mode, phase, color) {
  const mist = mode === 2
  const geo = new T.PlaneGeometry(1, 1, 168, 6)
  const uniforms = {
    time: { value: 0 },
    phase: { value: phase },
    tint: { value: new T.Color(color) },
    power: { value: 0 },
    kind: { value: mode },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    transparent: true,
    blending: mist || mode === 6 ? T.NormalBlending : T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float time,phase,power,kind;
      varying vec2 vUv;
      varying float shine;
      float noise(float n){return fract(sin(n*28.9)*4456.15);}
      void main(){
        vUv=uv;
        float u=uv.x;
        float side=uv.y-.5;
        float a=u*4.96+phase+time*(kind==2.?.53:1.25)+power;
        float w=sin(u*3.14159);
        float f=sin(3.*a+phase+time);
        float radius=1.88+phase*.07+.17*f+.34*power;
        float h=0.28*sin(a*2.+phase)+cos(a)*.63;
        float width=.055+.11*f*f;
        if(kind==2.){
          width=.42+.27*cos(11.*a)+.146*sin(37.*a);
          h+=.15*sin(a*6.+time);
          radius+=.47;
        }
        vec3 p=vec3(cos(a)*radius,h+side*w*width,sin(a)*radius);
        if(kind==3.) p.y+=sin(a)*.95;
        if(kind==4.){
          p=vec3(sin(a*1.7)*.41+cos(a)*.64+side*w*.09,(u-.5)*5.7,cos(a)*.53);
        }
        if(kind==5.){
          float k=floor(time*7.)+phase;
          float z=(noise(floor(u*27.)+k)-.5)*.4+(noise(floor(u*11.)+k)-.5)*.43;
          p=vec3((u-.25)*6.,sin(u*6.+k)*.5+z+side*.078*w+u*3.,sin(u)*1.5);
        }
        if(kind==6.){
          p=vec3(u*2.34,1.32-u*.47+sin(10.*u-time*4.)*(u*.23)+side*.14,cos(8.*u-time*3.)*u*.25+.09);
        }
        shine=f*.5+.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying float shine;
      uniform vec3 tint;
      uniform float kind,time,power,phase;
      void main(){
        float f=1.-abs(vUv.y-.5)*2.;
        float a=smoothstep(.0,.18,vUv.x)*(1.-smoothstep(.85,1.,vUv.x));
        vec3 color=tint*(.64+.55*shine);
        if(kind==2.){
          a*=smoothstep(.0,.48,f)*.94;
          color=mix(vec3(.53,.58,.93),vec3(1.),smoothstep(.0,.59,vUv.y));
        }else if(kind==6.){
          a=1.;
          color=tint*(.53+shine*.6+f*.22);
        }else{
          a*=f*f;
          color+=vec3(.84)*smoothstep(.82,1.,f);
          if(kind==5.) a*=clamp(sin(time*7.+phase*1.92)*2.-.87+power*3.,.03,1.);
        }
        gl_FragColor=vec4(color,a);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Mesh(geo, mat)
  obj.frustumCulled = false
  return {
    obj,
    update(t, flare) {
      uniforms.time.value = t
      uniforms.power.value = flare
    },
  }
}

export function water() {
  const geo = new T.PlaneGeometry(38, 27, 100, 94)
  geo.rotateX(-Math.PI / 2)
  const uniforms = { time: { value: 0 }, burst: { value: 0 } }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      uniform float time,burst;
      varying vec3 wave;
      void main(){
        vec3 p=position;
        p.y=sin(p.z*1.82+time*2.+p.x*.44)*.23+cos(p.z*.8-p.x*.82+time)*.25
          +.082*sin(p.z*5.-time*2.+p.x*3.)+.05*sin(p.z*11.+p.x*3.+time*6.);
        p.y*=1.+burst;
        wave=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 wave;
      void main(){
        float c=wave.y;
        vec3 water=mix(vec3(.002,.019,.069),vec3(.004,.41,.55),smoothstep(-.3,.5,c));
        vec3 color=mix(water,vec3(.74,.96,1.),smoothstep(.36,.48,c));
        float a=1.-smoothstep(2.,10.,length(wave.xz));
        gl_FragColor=vec4(color,a*.55);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Mesh(geo, mat)
  obj.position.y = -2.48
  return {
    obj,
    update(t, flare) {
      uniforms.time.value = t
      uniforms.burst.value = flare
    },
  }
}

// Two curled banks of illuminated cloud. Their lobes share geometry and
// shading so the whole structure costs one draw call.
export function clouds() {
  const mat = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      void main(){
        n=normalMatrix*mat3(instanceMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 N=normalize(n);
        float f=dot(N,vec3(.29,.81,.43));
        float a=smoothstep(-.6,.51,f);
        vec3 color=mix(vec3(.38,.36,.69),vec3(1.,.97,.99),a);
        color+=vec3(.69,.77,1.)*pow(1.-abs(N.z),2.31);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const count = 70
  const obj = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), mat, count)
  obj.frustumCulled = false
  const puff = new T.Object3D()
  return {
    obj,
    update(t, impact) {
      for (let i = 0; i < count; i++) {
        const u = (i % (count / 2)) / (count / 2)
        const a = t * 0.43 + u * 1.82 + (i >= count / 2 ? Math.PI : 0)
        const phase = t * 1.02 + u * 10
        const r = 2.55 + Math.sin(phase) * 0.14 + impact * 0.79
        puff.position.set(
          Math.cos(a) * r,
          Math.sin(a) * 0.8 + Math.sin(phase) * 0.19 + Math.sin(u * 26) * 0.052,
          Math.sin(a) * r,
        )
        const lobe = (0.19 + 0.13 * Math.cos(i * 1.14) ** 2) * Math.sin(Math.PI * u) ** 0.66
        puff.scale.setScalar(lobe * (1 + impact * 0.5))
        puff.updateMatrix()
        obj.setMatrixAt(i, puff.matrix)
      }
      obj.instanceMatrix.needsUpdate = true
    },
  }
}
