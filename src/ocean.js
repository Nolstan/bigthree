import * as T from 'three'
import { ease } from './timing.js'

// Tileable, mipmapped slope and foam field. Build once, then advect two copies
// in opposing directions across the larger gravity waves.
function ripples() {
  const size = 256,
    mask = size - 1
  const height = new Float32Array(size * size)
  let seed = 429
  for (let scale = 32; scale >= 1; scale /= 2) {
    const n = size / scale
    const field = Float32Array.from({ length: n * n }, () => {
      seed = (Math.imul(1664525, seed) + 1013904223) | 0
      return seed / 2147483648
    })
    const at = (x, y) => field[(x % n) + (y % n) * n]
    for (let y = 0; y < size; y++) {
      const b = Math.floor(y / scale),
        v = ease(0, 1, y / scale - b)
      for (let x = 0; x < size; x++) {
        const a = Math.floor(x / scale),
          u = ease(0, 1, x / scale - a)
        const low = T.MathUtils.lerp(at(a, b), at(a + 1, b), u)
        const high = T.MathUtils.lerp(at(a, b + 1), at(a + 1, b + 1), u)
        height[y * size + x] += T.MathUtils.lerp(low, high, v) * Math.sqrt(scale)
      }
    }
  }
  const pixels = new Uint8ClampedArray(size * size * 4)
  const sample = (x, y) => height[(x & mask) + (y & mask) * size]
  for (let i = 0; i < height.length; i++) {
    const x = i & mask,
      y = i >> 8
    pixels[4 * i] = 128 + 68 * (sample(x + 1, y) - sample(x - 1, y))
    pixels[4 * i + 1] = 128 + 68 * (sample(x, y + 1) - sample(x, y - 1))
    pixels[4 * i + 2] = 128 + 23 * height[i]
    pixels[4 * i + 3] = 255
  }
  const tex = new T.DataTexture(new Uint8Array(pixels.buffer), size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = tex.needsUpdate = true
  return tex
}

const sea = `
  uniform float time, age, impact;
  varying vec3 point, slope;
  varying float fold, crest;

  // Derivatives of the vertical and horizontal Gerstner displacement.
  vec3 dx=vec3(1,0,0), dz=vec3(0,0,1);
  void swell(inout vec3 p,vec2 dir,float k,float amplitude,float phase){
    float a=dot(position.xz,dir)*k - sqrt(9.81*k)*time*.64 + phase;
    vec2 cs=vec2(cos(a),sin(a))*amplitude;
    p+=vec3(dir.x*cs.x,cs.y,dir.y*cs.x);
    vec3 deriv=vec3(-dir.x*cs.y,cs.x,-dir.y*cs.y)*k;
    dx+=deriv*dir.x;
    dz+=deriv*dir.y;
  }
  void main(){
    vec3 p=position;
    swell(p,vec2(.6,.8),1.36,.208,1.6);
    swell(p,vec2(-.8,.6),2.05,.129,.4);
    swell(p,vec2(.28,.96),3.89,.053,3.4);
    swell(p,vec2(-.6,-.8),6.72,.024,2.);
    swell(p,vec2(.96,-.28),10.6,.013,.1);
    float r=length(position.xz);
    float d=r-1.91-1.42*age+.16*sin(position.x*3.4)+.15*cos(position.z*4.2);
    vec2 dir=position.xz/max(.001,r);
    float h=impact*.26*exp(-d*d*2.2);
    p.y+=h*cos(4.*d);
    vec2 grad=dir*h*(-4.*sin(4.*d)-4.4*d*cos(4.*d));
    dx.y+=grad.x;
    dz.y+=grad.y;
    slope=cross(dz,dx);
    fold=1.-slope.y;
    crest=h;
    point=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`

const surface = `
  uniform sampler2D flow;
  uniform float time, impact;
  uniform vec3 modelOffset;
  varying vec3 point, slope;
  varying float fold, crest;
  void main(){
    vec2 uv=point.xz;
    vec3 a=texture2D(flow,uv*vec2(.31,.53)-time*vec2(.024,.12)).rgb-.5;
    vec3 b=texture2D(flow,uv.yx*vec2(1.14,.7)+time*vec2(.16,.052)+a.b*.07).rgb-.5;
    vec3 n=normalize(slope+vec3(a.r+b.g,0.,a.g+b.r)*.21);
    vec3 eye=normalize(cameraPosition-(modelOffset+point));
    float fresnel=.035+.965*pow(1.-max(0.,dot(n,eye)),4.);
    vec3 ray=reflect(-eye,n);
    vec3 sun=normalize(vec3(.34,.48,-.81));
    float glint=max(dot(ray,sun),0.);
    float sunpath=pow(glint,19.);
    vec3 sky=mix(vec3(.035,.16,.23),vec3(.53,.79,.94),smoothstep(.04,.74,ray.y));
    sky+=vec3(1.,.62,.34)*sunpath;
    float lift=smoothstep(-.28,.39,point.y+fold*.23+a.b*.12);
    vec3 deep=vec3(.001,.022,.045);
    vec3 teal=vec3(.002,.265,.305);
    vec3 col=mix(deep,teal,lift*lift)*(.48+.52*max(n.y,0.));
    col+=vec3(.0,.21,.23)*smoothstep(.25,.72,fold)*lift;
    col=mix(col,sky,.08+.88*fresnel);
    // Shadow below the hat and broken warm reflections of the sky opening.
    col*=.58+.42*smoothstep(.3,2.2,length(uv+vec2(.48,-.42)));
    col+=vec3(.0,.085,.105)*impact*(1.-smoothstep(1.3,2.65,length(uv)));
    col+=vec3(1.,.73,.47)*(.21*sunpath+1.48*pow(glint,124.)+2.4*pow(glint,650.));
    float bubbles=a.b*.57+b.b*.34;
    float foam=smoothstep(.48,.78,fold+.76*crest+bubbles);
    foam+=.3*smoothstep(.36,.74,fold+crest)*smoothstep(.18,.34,abs(bubbles));
    col=mix(col,vec3(.77,.97,1.),min(1.,foam));
    float alpha=1.-smoothstep(2.55,6.9,length(uv*vec2(.97,1.16)));
    gl_FragColor=vec4(col,alpha*.95);
    #include <colorspace_fragment>
  }`

// A wind-torn crown rises out of the displaced surface. The same function
// supplies launch positions for the droplets that shear off its rim.
const splash = `
  uniform float age, impact;
  uniform sampler2D flow;
  vec3 lip(float a,float v,float t){
    vec2 d=vec2(cos(a),sin(a));
    float r=2.04+t*.88+.08*sin(5.*a+3.*t);
    float side=.18+.82*(1.-smoothstep(-.02,.94,d.y-.16*d.x));
    float lobe=.83+.15*d.x+.19*cos(4.*a-.5)+.11*sin(7.*a+.1)+.13*sin(a*13.-.8);
    float noise=texture2D(flow,vec2(.52)+d*.43+t*.032).b-.5;
    float height=max(.0,1.-1.76*(t-.31)*(t-.31))*side*(lobe+noise*.77);
    float curl=v*v*(.62+.63*noise+.19*sin(6.*a)+t*.22);
    r+=curl+.085*sin(a*8.+v*3.)-.07*sin(v*3.14);
    float h=-.29+(2.19*v+.37*sin(v*3.14))*height;
    return vec3(d.x*r,h,d.y*r);
  }`

function spray(count, uniforms) {
  const geo = new T.BufferGeometry()
  const seeds = Float32Array.from(
    { length: 3 * count },
    (_, i) => ((i + 17) * [0.618034, 0.75487767, 0.56984029][i % 3]) % 1,
  )
  geo.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader:
      splash +
      `
      uniform float resolution;
      varying float visibility;
      void main(){
        float a=6.283185*position.x;
        float start=-.18+.45*position.z;
        float t=max(0.,age-start);
        vec3 p=lip(a,.81+.19*position.y,start);
        p+=vec3(cos(a),0.,sin(a))*t*(1.+position.z*2.7);
        p.y+=t*(1.8+position.y*5.-8.*t);
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        float size=(.019+.068*pow(position.z,4.))*resolution/max(1.,-view.z);
        gl_PointSize=clamp(size,1.15,12.);
        visibility=smoothstep(0.,.052,t)*(1.-smoothstep(.32,.79,t))*smoothstep(0.,.4,p.y)*impact;
      }`,
    fragmentShader: `
      varying float visibility;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=length(p);
        float f=smoothstep(.18,.4,r)+1.-smoothstep(.04,.22,length(p+vec2(.08,.14)));
        gl_FragColor=vec4(mix(vec3(.09,.45,.58),vec3(1.),min(1.,f)),visibility*(1.-smoothstep(.24,.5,r)));
        #include <colorspace_fragment>
      }`,
  })
  return new T.Points(geo, mat)
}

export function ocean(lightweight) {
  const obj = new T.Group()
  obj.position.y = -1.68
  const uniforms = {
    time: { value: 0 },
    age: { value: 0 },
    impact: { value: 0 },
    modelOffset: { value: obj.position },
    resolution: { value: 1 },
    flow: { value: ripples() },
  }
  const n = lightweight ? 116 : 176
  const grid = new T.PlaneGeometry(14, 12, n, n).rotateX(-Math.PI / 2)
  const water = new T.Mesh(
    grid,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: sea,
      fragmentShader: surface,
    }),
  )
  const wall = new T.Mesh(
    new T.PlaneGeometry(1, 1, lightweight ? 192 : 320, 18),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      forceSinglePass: true,
      transparent: true,
      depthWrite: false,
      vertexShader:
        splash +
        `
      varying vec2 st;
      varying vec3 point;
      void main(){
        st=uv;
        point=lip(uv.x*6.283185,uv.y,age);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
      }`,
      fragmentShader: `
      uniform sampler2D flow;
      uniform vec3 modelOffset;
      uniform float impact, age;
      varying vec2 st;
      varying vec3 point;
      void main(){
        vec2 uv=st*vec2(6.,.53)-vec2(0.,age*.21);
        vec3 flow1=texture2D(flow,uv).rgb-.5;
        vec3 flow2=texture2D(flow,uv*vec2(3.,2.1)+flow1.b*.22).rgb-.5;
        vec3 n=normalize(cross(dFdx(point),dFdy(point)));
        float grain=flow1.b+.55*flow2.b;
        float y=st.y+.33*grain;
        float lacy=smoothstep(.57,1.,y);
        float foam=smoothstep(.68,.94,y+.25*flow2.g);
        float light=abs(n.y+.23*flow2.r);
        float rim=pow(1.-abs(dot(n,normalize(cameraPosition-(modelOffset+point)))),3.);
        vec3 water=mix(vec3(.0,.066,.127),vec3(.014,.58,.65),clamp(y+.24*light,0.,1.));
        water+=vec3(.32,.61,.68)*(rim+.35*flow1.r+.54*flow2.b);
        vec3 col=mix(water,vec3(.92,1.,1.),foam);
        float alpha=(.73+.22*foam+.36*grain)*(1.-smoothstep(.98,1.08,y));
        alpha*=1.-lacy*smoothstep(.12,.29,flow1.g+flow2.r);
        alpha*=smoothstep(-.26,.56,point.y+.6*grain);
        gl_FragColor=vec4(max(col,vec3(.0)),alpha*impact*smoothstep(.0,.27,st.y));
        #include <colorspace_fragment>
      }`,
    }),
  )
  const drops = spray(lightweight ? 850 : 1650, uniforms)
  water.renderOrder = -2
  wall.renderOrder = -1
  drops.renderOrder = 1
  wall.frustumCulled = drops.frustumCulled = false
  obj.add(water, wall, drops)
  return {
    obj,
    detail: uniforms.flow.value,
    update(t, age, resolution) {
      uniforms.time.value = t
      uniforms.age.value = age
      uniforms.resolution.value = resolution
      uniforms.impact.value = ease(-0.24, 0.11, age) * (1 - ease(0.58, 1.24, age))
      wall.visible = drops.visible = uniforms.impact.value > 0.001
    },
    dispose() {
      uniforms.flow.value.dispose()
    },
  }
}
