import {
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  QuadraticBezierCurve,
  Shape,
  SRGBColorSpace,
  Vector2,
  type BufferGeometry,
  type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { CaseSize } from '../size'

/**
 * 제품을 흉내 내지 않는 석고 모형
 * 브랜드 심볼(다이얼 + 12시 레드 도트 + 4시 용두)을 각 시계의 실제 치수(mm)로 빚은 것
 */
export interface WatchModel {
  object: Group
  setTime: (now: Date) => void
}

const matte = (color: string, roughness = 0.82) => new MeshStandardMaterial({ color, roughness })
const plaster = matte('#d6d2ca')
const dialFace = matte('#e9e6df', 0.95)
const strapMat = matte('#b4afa5', 0.95)
const ink = matte('#1a1a1a', 0.6)
const red = matte('#d63b43', 0.55)
const nickel = matte('#a8a59c', 0.45)

function add(parent: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

/** 케이스 아래에서 나와 손목을 감싸듯 뒤로 휘는 줄 */
function addStrap(parent: Group, width: number, from: number, z: number) {
  const curve = new QuadraticBezierCurve(new Vector2(from, z), new Vector2(from + 20, z - 0.5), new Vector2(from + 40, z - 20))
  const top = curve.getPoints(20)
  const bottom = top.map((p) => new Vector2(p.x - 0.6, p.y - 2.6)).reverse()
  const geometry = new ExtrudeGeometry(new Shape([...top, ...bottom]), {
    depth: width - 1,
    bevelSize: 0.5,
    bevelThickness: 0.5,
    bevelSegments: 2,
  })
  geometry.translate(0, 0, -(width - 1) / 2)
  // 단면(x = 길이, y = 높이, z = 폭)을 시계 좌표(y = 길이, z = 높이, x = 폭)로 돌림
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const [along, height, across] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    const taper = 1 - 0.16 * Math.min(1, Math.max(0, (along - from) / 40))
    pos.setXYZ(i, across * taper, along, height)
  }
  geometry.computeVertexNormals()
  add(parent, geometry, strapMat)
  add(parent, geometry, strapMat).rotation.z = Math.PI
}

function roundWatch(size: CaseSize, thickness: number, lug: number): WatchModel {
  const object = new Group()
  const r = size.width / 2
  const h = thickness / 2
  const profile = [
    [0, -h],
    [r * 0.84, -h],
    [r * 0.86, -h + 0.2],
    [r * 0.985, -h + thickness * 0.24],
    [r, -h + thickness * 0.3],
    [r, h - thickness * 0.32],
    [r * 0.99, h - thickness * 0.26],
    [r * 0.93, h - 0.25],
    [r * 0.915, h],
    [r * 0.855, h],
    [r * 0.845, h - 0.15],
    [r * 0.835, h - 1.1],
    [0, h - 1.1],
  ].map(([x, y]) => new Vector2(x, y))
  add(object, new LatheGeometry(profile, 96), plaster).rotation.x = Math.PI / 2
  add(object, new CylinderGeometry(r * 0.834, r * 0.834, 0.2, 96), dialFace, 0, 0, h - 1.05).rotation.x = Math.PI / 2

  const dot = add(object, new CylinderGeometry(r * 0.07, r * 0.07, 0.5, 32), red, 0, r * 0.66, h - 0.85)
  dot.rotation.x = Math.PI / 2

  const hand = (width: number, length: number, z: number) => {
    const pivot = new Group()
    add(pivot, new RoundedBoxGeometry(width, length, 0.35, 2, 0.15), ink, 0, length / 2 - r * 0.06, z)
    object.add(pivot)
    return pivot
  }
  const hour = hand(r * 0.075, r * 0.46, h - 0.6)
  const minute = hand(r * 0.05, r * 0.68, h - 0.25)
  add(object, new CylinderGeometry(r * 0.055, r * 0.055, 0.8, 24), ink, 0, 0, h - 0.4).rotation.x = Math.PI / 2

  // 4시 용두
  const angle = (120 * Math.PI) / 180
  const crown = add(object, new CylinderGeometry(thickness * 0.23, thickness * 0.23, 3, 28), plaster)
  crown.position.set(Math.sin(angle) * (r + 1.1), Math.cos(angle) * (r + 1.1), 0)
  crown.rotation.z = -angle

  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const lugMesh = add(object, new RoundedBoxGeometry(2.8, r * 0.52, thickness * 0.5, 3, 1), plaster)
      lugMesh.position.set(x * (lug / 2 + 1.5), y * r * 0.93, -thickness * 0.1)
      lugMesh.rotation.x = y * -0.22
    }
  addStrap(object, lug, r * 0.8, thickness * 0.08)

  return {
    object,
    setTime(now) {
      const m = now.getMinutes()
      minute.rotation.z = (-m / 60) * Math.PI * 2
      hour.rotation.z = (-((now.getHours() % 12) + m / 60) / 12) * Math.PI * 2
    },
  }
}

/** 7세그먼트: 위, 오른쪽 위, 오른쪽 아래, 아래, 왼쪽 아래, 왼쪽 위, 가운데 */
const SEGMENTS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011']

function drawClock(ctx: CanvasRenderingContext2D, now: Date) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = '#e9e6df'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#1a1a1a'
  const [dw, dh, t] = [w * 0.15, h * 0.56, h * 0.075]
  const y = (h - dh) / 2
  const digit = (n: number, x: number) => {
    const half = dh / 2
    const bars = [
      [x + t * 0.6, y, dw - t * 1.2, t],
      [x + dw - t, y + t * 0.6, t, half - t * 0.9],
      [x + dw - t, y + half + t * 0.3, t, half - t * 0.9],
      [x + t * 0.6, y + dh - t, dw - t * 1.2, t],
      [x, y + half + t * 0.3, t, half - t * 0.9],
      [x, y + t * 0.6, t, half - t * 0.9],
      [x + t * 0.6, y + half - t / 2, dw - t * 1.2, t],
    ]
    bars.forEach(([bx, by, bw, bh], i) => SEGMENTS[n][i] === '1' && ctx.fillRect(bx, by, bw, bh))
  }
  const text = [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, '0')).join('')
  ;[0.11, 0.3, 0.55, 0.74].forEach((x, i) => digit(Number(text[i]), x * w))
  for (const dy of [0.3, 0.62]) ctx.fillRect(w * 0.49, y + dh * dy, t, t)
}

function digitalWatch(size: CaseSize, thickness: number, lug: number): WatchModel {
  const object = new Group()
  const { width: w, height: hgt } = size
  const h = thickness / 2
  add(
    object,
    new RoundedBoxGeometry(w, hgt, thickness * 0.8, 6, Math.min(3.2, thickness * 0.36)),
    plaster,
    0,
    0,
    -thickness * 0.1,
  )
  add(object, new RoundedBoxGeometry(w * 0.84, hgt * 0.78, thickness * 0.5, 5, 1.6), plaster, 0, 0, h - thickness * 0.25)

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  const lcd = add(
    object,
    new PlaneGeometry(w * 0.68, w * 0.34),
    new MeshStandardMaterial({ map: texture, roughness: 0.9 }),
    0,
    -hgt * 0.06,
    h + 0.03,
  )
  lcd.castShadow = false

  const dot = add(object, new CylinderGeometry(w * 0.035, w * 0.035, 0.6, 32), red, 0, hgt * 0.27, h + 0.05)
  dot.rotation.x = Math.PI / 2

  for (const [x, y] of [
    [-1, 0.28],
    [-1, -0.28],
    [1, -0.28],
  ]) {
    add(object, new CylinderGeometry(1.1, 1.1, 1.8, 20), plaster, x * (w / 2 + 0.5), y * hgt, 0).rotation.z = Math.PI / 2
  }
  addStrap(object, lug, hgt * 0.42, thickness * 0.05)

  return {
    object,
    setTime(now) {
      if (!ctx) return
      drawClock(ctx, now)
      texture.needsUpdate = true
    },
  }
}

export function buildWatch(size: CaseSize, { digital, lug }: { digital: boolean; lug?: number }): WatchModel {
  const thickness = size.thickness ?? size.width * 0.28
  const strap = lug ?? size.width * 0.5
  const model = digital || !size.round ? digitalWatch(size, thickness, strap) : roundWatch(size, thickness, strap)
  model.setTime(new Date())
  return model
}

export const COIN_MM = { diameter: 26.5, thickness: 2 }

export function buildCoin(): Group {
  const object = new Group()
  const r = COIN_MM.diameter / 2
  const h = COIN_MM.thickness / 2
  const profile = [
    [0, -h + 0.25],
    [r * 0.9, -h + 0.25],
    [r * 0.92, -h],
    [r * 0.985, -h],
    [r, -h + 0.15],
    [r, h - 0.15],
    [r * 0.985, h],
    [r * 0.92, h],
    [r * 0.9, h - 0.25],
    [0, h - 0.25],
  ].map(([x, y]) => new Vector2(x, y))
  add(object, new LatheGeometry(profile, 96), nickel).rotation.x = Math.PI / 2

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#4d4a44'
    ctx.font = '500 92px "Pretendard Variable", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('500', 128, 134)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  const label = add(
    object,
    new PlaneGeometry(r * 1.5, r * 1.5),
    new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.6 }),
    0,
    0,
    h - 0.2,
  )
  label.castShadow = false
  return object
}
