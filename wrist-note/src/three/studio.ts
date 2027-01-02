import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three'
import type { Episode } from '../data'
import { readSize, type CaseSize } from '../size'
import { buildCoin, buildWatch, type WatchModel } from './models'

export interface Pose {
  x: number
  y: number
}

interface View {
  canvas: HTMLCanvasElement
  root: Group
  spin: Group[]
  model: WatchModel
  heightMm: number
  floor: number
  pose: Pose
  target: (rect: DOMRect) => Pose
  drawn: boolean
  onFirstFrame: () => void
}

const FOV = 22
const REST: Pose = { x: -0.28, y: -0.42 }
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

/** 렌더러 하나를 모든 카드와 시트가 나눠 쓰고, 움직일 때만 그린다 */
const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = PCFShadowMap

const scene = new Scene()
scene.background = new Color('#24221f')
const camera = new PerspectiveCamera(FOV, 1, 10, 1200)
const key = new DirectionalLight('#fffaf3', 2.9)
key.position.set(-60, 90, 120)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
Object.assign(key.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 20, far: 340 })
key.shadow.radius = 7
key.shadow.intensity = 0.72
key.shadow.bias = -0.0006
key.shadow.normalBias = 0.25
const rim = new DirectionalLight('#dfe6ff', 0.55)
rim.position.set(90, -40, 50)
scene.add(key, rim, new HemisphereLight('#fffaf0', '#3a352e', 0.85))
const floor = new Mesh(new PlaneGeometry(600, 600), new MeshStandardMaterial({ color: '#2b2824', roughness: 1 }))
floor.receiveShadow = true
scene.add(floor)

const views = new Set<View>()
const pointer = { x: 0, y: 0 }
let frame = 0
let minute = -1

export function wake() {
  if (!frame && views.size) frame = requestAnimationFrame(tick)
}

function tick() {
  frame = 0
  const now = new Date()
  const newMinute = now.getMinutes() !== minute
  minute = now.getMinutes()
  let moving = false
  for (const v of views) {
    if (newMinute) {
      v.model.setTime(now)
      v.drawn = false
    }
    const rect = v.canvas.getBoundingClientRect()
    if (!rect.width || rect.bottom < -40 || rect.top > innerHeight + 40) continue
    const goal = v.target(rect)
    const dx = goal.x - v.pose.x
    const dy = goal.y - v.pose.y
    const settled = Math.abs(dx) + Math.abs(dy) < 0.002
    if (pixelSize(v.canvas)[0] !== v.canvas.width || pixelSize(v.canvas)[1] !== v.canvas.height) v.drawn = false
    if (settled && v.drawn) continue
    const ease = calm.matches || settled ? 1 : 0.11
    v.pose.x += dx * ease
    v.pose.y += dy * ease
    draw(v)
    moving = true
  }
  if (moving) wake()
}

/** 확대 애니메이션 중에도 흔들리지 않도록 화면 좌표가 아니라 레이아웃 크기를 기준으로 함 */
function pixelSize(canvas: HTMLCanvasElement) {
  const ratio = Math.min(devicePixelRatio, 2)
  return [Math.round(canvas.offsetWidth * ratio), Math.round(canvas.offsetHeight * ratio)]
}

function draw(v: View) {
  const [w, h] = pixelSize(v.canvas)
  if (v.canvas.width !== w || v.canvas.height !== h) {
    v.canvas.width = w
    v.canvas.height = h
  }
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.position.z = v.heightMm / 2 / Math.tan((FOV * Math.PI) / 360)
  camera.updateProjectionMatrix()
  floor.position.z = v.floor
  for (const g of v.spin) g.rotation.set(v.pose.x, v.pose.y, 0)
  scene.add(v.root)
  renderer.render(scene, camera)
  scene.remove(v.root)
  // 같은 프레임 안에서 옮겨야 그림이 남아 있음
  v.canvas.getContext('2d')?.drawImage(renderer.domElement, 0, 0)
  if (!v.drawn) v.onFirstFrame()
  v.drawn = true
}

function register(v: View) {
  views.add(v)
  wake()
  return () => {
    views.delete(v)
    v.root.traverse((o) => {
      if (!(o instanceof Mesh)) return
      o.geometry.dispose()
      // 재질은 모형끼리 공유하므로 모형마다 따로 만든 텍스처 재질만 정리
      if (o.material.map) {
        o.material.map.dispose()
        o.material.dispose()
      }
    })
  }
}

function modelFor(e: Episode, size: CaseSize) {
  const find = (label: string) => e.specs.find((s) => s.label === label)?.value ?? ''
  return buildWatch(size, {
    digital: find('무브먼트').includes('디지털'),
    lug: Number.parseFloat(find('러그')) || undefined,
  })
}

/** 카드: 스크롤 위치와 커서를 따라 기울어짐 */
export function mountCard(canvas: HTMLCanvasElement, e: Episode, heightMm: number, onFirstFrame: () => void) {
  const size = readSize(e)
  if (!size) return () => {}
  const model = modelFor(e, size)
  const spin = new Group().add(model.object)
  return register({
    canvas,
    root: new Group().add(spin),
    spin: [spin],
    model,
    heightMm,
    floor: -26,
    pose: { x: REST.x - 0.5, y: REST.y - 1.1 },
    target(rect) {
      if (calm.matches) return REST
      const scroll = (rect.top + rect.height / 2) / innerHeight - 0.5
      const near = pointer.x || pointer.y
      const px = near ? (pointer.x - rect.left - rect.width / 2) / innerWidth : 0
      const py = near ? (pointer.y - rect.top - rect.height / 2) / innerHeight : 0
      return { x: REST.x + scroll * 0.85 + py * 0.35, y: REST.y + scroll * 0.7 + px * 0.8 }
    },
    drawn: false,
    onFirstFrame,
  })
}

/** 시트: 500원 동전 옆에서 손으로 돌려보는 무대 */
export function mountStage(canvas: HTMLCanvasElement, e: Episode, pose: Pose, onFirstFrame: () => void) {
  const size = readSize(e)
  if (!size) return () => {}
  const model = modelFor(e, size)
  const watch = new Group().add(model.object)
  watch.position.x = 18
  const coin = new Group().add(buildCoin())
  coin.position.x = -29
  return register({
    canvas,
    root: new Group().add(watch, coin),
    spin: [watch, coin],
    model,
    heightMm: 65,
    floor: -46,
    pose: { x: pose.x, y: pose.y - 0.9 },
    target: () => pose,
    drawn: false,
    onFirstFrame,
  })
}

renderer.domElement.addEventListener('webglcontextrestored', () => {
  for (const v of views) v.drawn = false
  wake()
})
addEventListener('scroll', wake, { passive: true })
addEventListener('resize', () => {
  for (const v of views) v.drawn = false
  wake()
})
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  addEventListener(
    'pointermove',
    (ev) => {
      pointer.x = ev.clientX
      pointer.y = ev.clientY
      wake()
    },
    { passive: true },
  )
}
setInterval(wake, 5000)
