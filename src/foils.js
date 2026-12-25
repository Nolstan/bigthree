import * as T from 'three'
import { pad } from './scenes'

export async function loadPlate(name) {
  const img = new Image()
  img.src = '/art/' + name + '.webp'
  await img.decode()
  return img
}

function texture(image) {
  const result = new T.Texture(image)
  result.anisotropy = 4
  result.needsUpdate = true
  return result
}

// Type is rasterized once per print. The shader handles foil and moving light.
function print(card, img) {
  const paper = document.createElement('canvas')
  const w = (paper.width = 640),
    h = (paper.height = 960)
  const ctx = paper.getContext('2d')
  const gold = '#ffd594'
  const crop = (img.height * w) / h
  const left = Math.max(0, Math.min(img.width - crop, card.focus * img.width - crop / 2))
  ctx.drawImage(img, left, 0, crop, img.height, 0, 0, w, h)
  const shade = ctx.createLinearGradient(0, 0, 0, h)
  shade.addColorStop(0, '#080916e0')
  shade.addColorStop(0.25, '#03030600')
  shade.addColorStop(0.5, '#07071100')
  shade.addColorStop(0.85, '#050813df')
  shade.addColorStop(1, '#080910')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#100f13'
  ctx.lineWidth = 20
  ctx.strokeRect(0, 0, w, h)
  ctx.strokeStyle = gold
  for (const margin of [9, 18, 25]) {
    ctx.lineWidth = margin === 18 ? 5 : 1.8
    ctx.strokeRect(margin, margin, w - 2 * margin, h - 2 * margin)
  }
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      ctx.save()
      ctx.translate(x * w, y * h)
      ctx.scale(x ? -1 : 1, y ? -1 : 1)
      ctx.beginPath()
      ctx.moveTo(25, 25)
      ctx.lineTo(141, 25)
      ctx.lineTo(25, 141)
      ctx.closePath()
      ctx.fillStyle = '#11111d'
      ctx.fill()
      ctx.stroke()
      for (let j = 0; j < 4; j++) {
        ctx.beginPath()
        ctx.moveTo(25, 25 + j * 22)
        ctx.lineTo(25 + (4 - j) * 14, 25 + (4 - j) * 14)
        ctx.lineTo(25 + j * 22, 25)
        ctx.stroke()
      }
      ctx.fillStyle = gold
      ctx.beginPath()
      ctx.moveTo(24, 24)
      ctx.lineTo(37, 63)
      ctx.lineTo(24, 92)
      ctx.lineTo(12, 63)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }
  function type(str, y, font, color = gold, max = 505, tracking = 0) {
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    ctx.letterSpacing = tracking + 'px'
    ctx.fillText(str, w / 2 + tracking / 2, y, max)
  }
  ctx.beginPath()
  ctx.arc(w / 2, 98, 48, 0, Math.PI * 2)
  ctx.fillStyle = '#c52517'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.stroke()
  type(pad(card.index), 118, '54px Anton', '#fff7de')
  type(card.jp, 649, 'bold 28px serif', gold, 485, 5)
  ctx.save()
  ctx.translate(-103, 17)
  ctx.transform(1, -0.05, 0.14, 1, 0, 0)
  type(card.hero.toUpperCase(), 794, '142px Anton', '#fff7e5', 521, -1)
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(84, 831)
  ctx.lineTo(w - 84, 831)
  ctx.stroke()
  type(card.series.toUpperCase(), 887, '700 35px "Barlow Condensed"', gold, 420, 9)
  return texture(paper)
}

export async function makeFoils(cards) {
  const images = new Map()
  for (const card of cards) if (!images.has(card.land)) images.set(card.land, loadPlate(card.land))
  const [reverse] = await Promise.all([
    loadPlate('lacquer'),
    document.fonts.load('54px Anton'),
    document.fonts.load('700 35px "Barlow Condensed"'),
    ...images.values(),
  ])
  const back = texture(reverse)
  const fronts = await Promise.all(cards.map(async (card) => print(card, await images.get(card.land))))
  const geometry = new T.BoxGeometry(2, 3, 0.038)
  function material(front) {
    return new T.ShaderMaterial({
      uniforms: {
        front: { value: front },
        back: { value: back },
        light: { value: 0 },
        intensity: { value: 1 },
      },
      vertexShader: `
        varying vec2 st;
        varying vec3 eye,n;
        varying float side;
        void main(){
          st=uv;
          side=normal.z;
          vec4 mv=modelViewMatrix*vec4(position,1.);
          n=normalMatrix*normal;
          eye=-mv.xyz;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `
        varying vec3 n,eye;
        varying vec2 st;
        varying float side;
        uniform sampler2D front,back;
        uniform float light,intensity;
        void main(){
          vec3 c=side>0.5?texture2D(front,st).rgb:texture2D(back,st).rgb;
          vec3 v=normalize(eye);
          float angle=dot(reflect(-v,normalize(n)),vec3(.72,.15,.46));
          float travel=st.x*.85+st.y*.43+.18*angle;
          float d=travel-light;
          float glint=exp(-65.*d*d)+.19*exp(-6.*d*d);
          float sheen=pow(1.-max(dot(normalize(n),v),0.),3.);
          vec3 prism=.6+.4*cos(vec3(.8,3.,5.)+12.*travel+angle*5.);
          float gilded=smoothstep(.17,.57,c.r-c.b)*smoothstep(.23,.65,c.g);
          c+=glint*(vec3(.11)+prism*.12+gilded*vec3(.6,.57,.31));
          c+=gilded*pow(.5+.5*sin(8.*angle+st.y*4.),4.)*.32+sheen*.44;
          if(abs(side)<.5)c=vec3(.85,.65,.34)*(.7+.3*sin(st.y*55.));
          gl_FragColor=vec4(c*intensity,1.);
        }`,
    })
  }
  const prints = fronts.map((front) => new T.Mesh(geometry, material(front)))
  return {
    prints,
    dispose() {
      geometry.dispose()
      back.dispose()
      for (const map of fronts) map.dispose()
      for (const mesh of prints) mesh.material.dispose()
    },
  }
}
