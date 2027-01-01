import {
  Scene,
  WebGLRenderer,
  OrthographicCamera,
  ShaderMaterial,
  Mesh,
  PlaneGeometry,
  LatheGeometry,
  Vector2,
  Vector3,
  Group,
  DataTexture,
  RepeatWrapping,
  RedFormat,
  LinearFilter,
  TorusGeometry,
  type BufferGeometry,
} from 'three'
import { fragment, vertex } from './surface'

export interface State {
  index: number
  finish: number
  dim: number
  still: boolean
}

type Profile = [number, number][]
const woods = [
  new Vector3(0.41, 0.222, 0.123),
  new Vector3(0.765, 0.568, 0.367),
  new Vector3(0.147, 0.113, 0.098),
]

function noiseTexture() {
  let seed = 170
  const data = new Uint8Array(256 * 256)
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    data[i] = seed >>> 24
  }
  const texture = new DataTexture(data, 256, 256, RedFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

function lathe(profile: Profile, ribs = 0, depth = 0) {
  const geometry = new LatheGeometry(
    profile.map(([x, y]) => new Vector2(x, y)),
    ribs ? ribs * 8 : 144,
  )
  if (ribs) {
    const position = geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      const a = (Math.floor(i / profile.length) * Math.PI) / 4
      const r = 1 + depth * (0.5 * Math.cos(a) - 0.1 * Math.cos(a * 2))
      position.setX(i, position.getX(i) * r)
      position.setZ(i, position.getZ(i) * r)
    }
    geometry.computeVertexNormals()
  }
  return geometry
}

function disc(r: number, h: number, b = 0.016): Profile {
  return [
    [0, 0],
    [r - b, 0],
    [r, 0.5 * b],
    [r, h - b],
    [r - b * 0.32, h],
    [0, h],
  ]
}

function dome(r: number, h: number): Profile {
  const profile: Profile = [
    [0, 0],
    [r - 0.06, 0],
    [r - 0.016, 0.01],
    [r, 0.047],
  ]
  for (let i = 1; i <= 36; i++) {
    const a = (i * Math.PI) / 72
    profile.push([r * Math.cos(a), 0.047 + h * Math.sin(a)])
  }
  return profile
}

export function createStudio(canvas: HTMLCanvasElement, initial: State) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: false })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60)
  const noise = noiseTexture()
  const look = new Vector2()
  const aim = new Vector2()
  const uniforms = {
    noiseMap: { value: noise },
    look: { value: look },
    timber: { value: woods[initial.finish].clone() },
    light: { value: initial.dim / 100 },
    weight: { value: 1 },
    baseRadius: { value: 0.8 },
  }
  const materials = new Map<string, ShaderMaterial>()
  function mesh(parent: Group, geometry: BufferGeometry, type: number, y = 0, style = 0) {
    const key = type + '-' + style
    if (!materials.has(key)) {
      materials.set(
        key,
        new ShaderMaterial({
          uniforms: { ...uniforms, type: { value: type }, style: { value: style } },
          vertexShader: vertex,
          fragmentShader: fragment,
        }),
      )
    }
    const part = new Mesh(geometry, materials.get(key))
    part.position.y = y
    part.userData.rest = y
    parent.add(part)
    return part
  }
  const room = new Group()
  scene.add(room)
  mesh(room, new PlaneGeometry(80, 50), 0).position.z = -4
  const stand = mesh(
    room,
    lathe([
      [3.35, -12],
      [3.35, -0.06],
      [3.344, -0.032],
      [3.325, -0.012],
      [3.29, 0],
      [0, 0],
    ]),
    1,
  )
  const models = [new Group(), new Group(), new Group()]
  const [forma, aure, rune] = models
  scene.add(...models)

  mesh(forma, lathe(disc(0.8, 0.075)), 5)
  mesh(forma, lathe(disc(0.808, 0.064)), 3, 0.068)
  mesh(
    forma,
    lathe(
      [
        [0, 0],
        [0.79, 0],
        [0.807, 0.024],
        [0.803, 0.072],
        [0.764, 0.18],
        [0.637, 0.55],
        [0.531, 0.96],
        [0.479, 1.28],
        [0.458, 1.58],
        [0.455, 1.84],
        [0.44, 1.89],
        [0, 1.89],
      ],
      64,
      0.041,
    ),
    2,
    0.132,
    1,
  )
  mesh(forma, lathe(disc(0.459, 0.09)), 3, 2.02)
  mesh(forma, lathe(disc(0.265, 0.26)), 3, 2.106)
  mesh(forma, lathe(dome(2.09, 1.67), 144, 0.011), 4, 2.33, 1)
  mesh(forma, lathe(disc(0.19, 0.064)), 3, 4.038)
  mesh(forma, lathe(disc(0.132, 0.088)), 2, 4.098)

  mesh(
    aure,
    lathe([
      [0, 0],
      [0.22, 0.02],
      [0.42, 0.08],
      [0.61, 0.19],
      [0.753, 0.35],
      [0.83, 0.53],
      [0.85, 0.67],
      [0.84, 0.8],
      [0.79, 0.94],
      [0.69, 1.09],
      [0.59, 1.16],
      [0, 1.16],
    ]),
    4,
    1.11,
  )
  mesh(aure, lathe(disc(1.98, 0.043)), 3, 2.256)
  mesh(
    aure,
    lathe([
      [0, 0],
      [2.13, 0],
      [2.18, 0.024],
      [2.19, 0.06],
      [2.15, 0.13],
      [1.98, 0.23],
      [1.61, 0.397],
      [1.12, 0.574],
      [0.66, 0.688],
      [0.41, 0.72],
      [0, 0.72],
    ]),
    2,
    2.297,
  )
  mesh(aure, lathe(disc(0.358, 0.122)), 3, 3.012)
  mesh(aure, lathe(disc(0.284, 0.39)), 2, 3.13)
  mesh(aure, lathe(disc(0.129, 0.091)), 3, 3.51)
  mesh(aure, lathe(disc(0.026, 12, 0.004)), 5, 3.592)

  mesh(rune, lathe(disc(1.07, 0.122)), 5)
  mesh(rune, lathe(disc(1.16, 0.364, 0.06)), 2, 0.09)
  mesh(rune, lathe(disc(1.095, 0.066)), 3, 0.454)
  mesh(
    rune,
    lathe([
      [0, 0],
      [1, 0],
      [1.095, 0.09],
      [1.16, 0.27],
      [1.18, 0.75],
      [1.18, 1.64],
      [1.16, 2.13],
      [1.095, 2.31],
      [1, 2.4],
      [0, 2.4],
    ]),
    4,
    0.517,
    2,
  )
  mesh(rune, lathe(disc(1.1, 0.056)), 3, 2.916)
  mesh(rune, lathe(disc(1.135, 0.21, 0.056)), 2, 2.966)
  mesh(rune, new TorusGeometry(0.87, 0.044, 16, 80, Math.PI), 3, 3.15)
  for (const x of [-0.87, 0.87]) mesh(rune, lathe(disc(0.089, 0.11)), 3, 3.166).position.x = x

  let state = initial,
    index = state.index,
    frame = 0,
    visible = true
  let height = 7,
    narrow = false,
    last = 0,
    progress = 1
  function render(time: number) {
    frame = 0
    const dt = Math.max(1, Math.min(110, time - last))
    last = time
    const blend = state.still ? 1 : 1 - Math.exp(-dt / 115)
    look.lerp(state.still ? new Vector2() : aim, blend)
    uniforms.light.value += (state.dim / 100 - uniforms.light.value) * blend
    uniforms.timber.value.lerp(woods[state.finish], blend)
    progress = state.still
      ? 1
      : Math.min(1, Math.max(0, progress + ((index === state.index ? 1 : -1) * dt) / 430))
    if (!progress || state.still) index = state.index
    const t = progress * progress * (3 - 2 * progress)
    const x = narrow ? 0 : ((0.19 * canvas.clientWidth) / canvas.clientHeight) * height
    const y = (narrow ? 0.012 : -0.236) * height
    camera.position.set(-x + look.x * 0.92, 2.56 - y + look.y * 0.35, 21)
    camera.lookAt(-x, -y, 0)
    camera.updateMatrixWorld()
    stand.scale.x = stand.scale.z = narrow
      ? 1
      : Math.min(1.18, (canvas.clientWidth / canvas.clientHeight) * 0.63)
    uniforms.weight.value = index === 1 ? 0 : t
    uniforms.baseRadius.value = index === 0 ? 0.8 : 1.1
    models.forEach((model, i) => {
      model.visible = i === index
      if (!model.visible) return
      model.rotation.y = look.x * 0.46 + (1 - t) * 1.2
      model.rotation.z = i === 1 ? look.x * 0.028 : 0
      model.scale.setScalar(Math.max(0.0001, Math.sqrt(t)))
      model.children.forEach((part, j) => {
        part.position.y = part.userData.rest + (1 - t) * j * 0.72
        part.scale.y = Math.max(0.001, t)
      })
    })
    renderer.render(scene, camera)
    if (
      progress < 1 ||
      index !== state.index ||
      (!state.still && look.distanceTo(aim) > 0.002) ||
      Math.abs(uniforms.light.value - state.dim / 100) > 0.002 ||
      uniforms.timber.value.distanceTo(woods[state.finish]) > 0.002
    )
      request()
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(render)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    narrow = matchMedia(
      '(max-width: 700px) and (orientation: portrait), (max-aspect-ratio: 4/5)',
    ).matches
    height = narrow ? Math.max(11.4, (5.45 * h) / w) : Math.max(7.4, (8.65 * h) / w)
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.right = (height * w) / h / 2
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(2500000 / (w * h))))
    renderer.setSize(w, h, false)
    request()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    request()
  })
  view.observe(canvas)
  resize()
  return {
    change(next: State) {
      state = next
      request()
    },
    point(x: number, y: number) {
      aim.set(x, y)
      request()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      view.disconnect()
      scene.traverse((item) => {
        if (item instanceof Mesh) item.geometry.dispose()
      })
      materials.forEach((material) => material.dispose())
      noise.dispose()
      renderer.dispose()
    },
  }
}
