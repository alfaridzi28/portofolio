import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function display() {
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 740
  const g = c.getContext('2d')
  const wash = g.createLinearGradient(0, 0, 1100, 730)
  wash.addColorStop(0, '#0a171d')
  wash.addColorStop(0.6, '#173335')
  wash.addColorStop(1, '#437f79')
  g.fillStyle = wash
  g.fillRect(0, 0, 1200, 740)
  for (let n = 0; n < 75; n++) {
    g.beginPath()
    g.moveTo(-60, 430 + n * 7)
    g.bezierCurveTo(410, 950 - n * 5, 690, 450 + n * 6, 878, 210 + n * 8)
    g.bezierCurveTo(1020, 14 + n * 7, 1120, 70 + n * 6, 1260, -18 + n * 8)
    g.lineWidth = 1.6
    g.strokeStyle = 'rgba(162,255,218,' + (0.28 + 0.54 * Math.sin(n * 0.045)) + ')'
    g.stroke()
  }
  g.fillStyle = '#edfff7'
  g.font = 'bold 176px Arial'
  g.fillText('RAF', 90, 370)
  g.fillStyle = '#a5f2d3'
  g.fillRect(451, 344, 26, 26)
  g.font = '23px monospace'
  g.fillText('01   /   SOFTWARE  +  SYSTEMS', 95, 128)
  g.fillText('RIFQI AL FARIDZI', 94, 665)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function mount(el, config, ready, fail) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100)
  const group = new T.Group()
  scene.add(group)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  el.prepend(canvas)
  const bright = (col, intensity, x, y, z) => {
    const light = new T.DirectionalLight(col, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }
  scene.add(new T.HemisphereLight(0xf5ffff, 0x838899, 1.45))
  bright(0xffffff, 2.2, -4, 6, 4)
  bright(0xa8ffe2, 3, 5, 2, -4)
  camera.position.set(0, 5, 10)
  camera.lookAt(0, 0, 0)
  const mats = {},
    geo = {},
    objects = [],
    vector = new T.Vector3()
  function box(parent, w, h, d, x, y, z, color, r = 0.012) {
    const key = [w, h, d, r].join(':')
    const geometry = (geo[key] ??= new RoundedBoxGeometry(w, h, d, 1, r))
    const mat = (mats[color] ??= new T.MeshStandardMaterial({ color, metalness: 0.38, roughness: 0.43 }))
    const obj = new T.Mesh(geometry, mat)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const ids = ['screen', 'keys', 'cpu', 'disk', 'wifi', 'board', 'shell']
  const parts = ids.map((name, i) => {
    const part = new T.Group()
    part.name = name
    group.add(part)
    part.userData = {
      y: [0.035, 0, -0.055, -0.06, -0.055, -0.093, -0.16][i],
      offset: [1.05, 0.68, -0.21, -0.21, -0.21, -1.03, -1.68][i],
    }
    return part
  })
  const [lid, keys, cpu, ssd, wifi, board, base] = parts
  lid.position.z = -1.26
  lid.rotation.x = -0.22
  box(lid, 4.14, 2.68, 0.084, 0, 1.34, 0, '#aab8c1', 0.041)
  box(lid, 4.119, 2.66, 0.033, 0, 1.34, 0.04, '#10171a')
  const tex = display(),
    screen = new T.Mesh(new T.PlaneGeometry(3.961, 2.433), new T.MeshBasicMaterial({ map: tex }))
  screen.position.set(0, 1.38, 0.0601)
  lid.add(screen)
  box(lid, 0.036, 0.036, 0.012, 0, 2.635, 0.058, '#3c5253')
  box(keys, 4.15, 0.052, 2.68, 0, 0, 0, '#adb9c1', 0.025)
  box(keys, 3.76, 0.012, 1.53, 0, 0.028, -0.42, '#445057')
  // Identical caps share geometry and draw calls.
  const capGeo = new RoundedBoxGeometry(0.226, 0.029, 0.204, 1, 0.012)
  const caps = new T.InstancedMesh(
    capGeo,
    new T.MeshStandardMaterial({ color: '#121a21', roughness: 0.6 }),
    74,
  )
  let j = 0
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 15; col++) {
      if (row === 4 && col > 4 && col < 10) continue
      caps.setMatrixAt(j++, new T.Matrix4().makeTranslation((col - 7) * 0.246, 0.052, -1.018 + row * 0.31))
    }
  caps.count = j
  keys.add(caps)
  box(keys, 1.21, 0.034, 0.206, 0, 0.05, 0.218, '#19222b')
  box(keys, 1.47, 0.006, 0.825, 0, 0.029, 0.827, '#73818b')
  box(keys, 1.45, 0.006, 0.805, 0, 0.033, 0.827, '#a6b2ba')
  for (let side of [-1, 1])
    for (let a = 0; a < 5; a++)
      box(keys, 0.009, 0.004, 1.22, side * (1.925 + a * 0.021), 0.03, -0.4, '#63747c')
  box(base, 4.14, 0.124, 2.67, 0, 0, 0, '#8795a1', 0.052)
  box(base, 3.88, 0.026, 2.4, 0, 0.069, 0, '#293237')
  for (let i = -1; i < 2; i++) box(base, 1.19, 0.024, 1.24, i * 1.26, 0.09, 0.48, '#424d53')
  box(board, 3.96, 0.038, 2.5, 0, 0, 0, '#22645a')
  for (let i = 0; i < 10; i++) box(board, 0.12, 0.039, 0.23, (i - 5) * 0.32, 0.035, -0.78, '#253137')
  for (let i = 0; i < 13; i++) box(board, 0.012, 0.005, 0.85, (i - 6) * 0.27, 0.023, 0.6, '#beac78')
  cpu.position.x = -0.05
  ssd.position.x = 1.27
  wifi.position.x = -1.29
  box(cpu, 0.92, 0.07, 0.94, 0, 0, 0, '#276059')
  box(cpu, 0.7, 0.07, 0.72, 0, 0.066, 0, '#cbd8d5')
  for (let i = 0; i < 10; i++) box(cpu, 0.018, 0.044, 1.02, (i - 4.5) * 0.085, 0.02, 0, '#cda960')
  box(ssd, 1.16, 0.04, 0.51, 0, 0, 0, '#338576')
  for (let i = -1; i < 2; i++) box(ssd, 0.29, 0.06, 0.365, i * 0.35, 0.047, 0, '#152931')
  box(wifi, 0.76, 0.047, 0.67, 0, 0, 0, '#37655f')
  box(wifi, 0.6, 0.04, 0.46, 0, 0.05, 0, '#c0cacc')
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  let mx = 0,
    my = 0,
    anim = 0,
    progress = 0,
    vis = true,
    closed = false,
    prev = '',
    last = 0,
    slow = 0,
    first = true
  function move(e) {
    if (e.pointerType === 'touch') return
    const b = el.getBoundingClientRect()
    mx = (e.clientX - b.left) / b.width - 0.5
    my = (e.clientY - b.top) / b.height - 0.5
    wake()
  }
  function reset() {
    mx = my = 0
    wake()
  }
  function hit(e) {
    if (!config.current.open || e.target !== canvas) return
    const b = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - b.left) * 2) / b.width - 1, 1 - ((e.clientY - b.top) * 2) / b.height)
    ray.setFromCamera(pointer, camera)
    const target = ray.intersectObjects(parts, true)[0]?.object.parent
    if (target?.name) config.current.select?.(target.name)
  }
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 550 ? 1.45 : 1.8))
    renderer.setSize(w, h, false)
    const width = Math.max(5.85, ((config.current.open ? 7.3 : 5.02) * w) / h)
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = (width * h) / w / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    wake()
  }
  function wake() {
    if (vis && !closed && !anim && !document.hidden) anim = requestAnimationFrame(render)
  }
  function render(now) {
    anim = 0
    const { open, active, pose } = config.current
    const w = el.clientWidth,
      h = el.clientHeight
    const selected = open ? ids.indexOf(active) : -1
    if (group.userData.selected !== selected) {
      group.userData.selected = selected
      parts.forEach((part, i) =>
        part.traverse((obj) => {
          if (!obj.isMesh) return
          if (!obj.userData.isolated) {
            obj.material = obj.material.clone()
            obj.userData.isolated = true
          }
          if (obj.material.emissive) obj.material.emissive.set(i === selected ? 0x143b2c : 0)
          obj.material.color
            .copy((obj.userData.original ??= obj.material.color.clone()))
            .multiplyScalar(selected < 0 || i === selected ? 1 : 0.62)
        }),
      )
    }
    const dt = Math.min(60, now - last || 16)
    last = now
    let moving = false
    const change = (o, k, v) => {
      if (Math.abs(o[k] - v) < 0.001) {
        o[k] = v
        return
      }
      moving = true
      o[k] += (v - o[k]) * (1 - Math.exp(-dt / 131))
    }
    if (prev !== String(open)) {
      prev = String(open)
      resize()
    }
    if (first) progress = +open
    progress += (+open - progress) * (1 - Math.exp(-dt / 120))
    if (Math.abs(progress - +open) > 0.001) moving = true
    change(group.rotation, 'y', -0.48 + mx * 0.34 + progress * 0.15 + (pose || 0) * 0.15)
    change(group.rotation, 'x', 0.048 + my * 0.11 - progress * 0.27)
    group.position.y = -1.12 + progress * 0.15
    group.position.x = -0.07
    parts.forEach((p, i) => {
      p.position.y = p.userData.y + p.userData.offset * progress + (active === ids[i] ? 0.12 * progress : 0)
      change(p.scale, 'x', open && ids[i] === active && i > 1 && i < 5 ? 1.18 : 1)
      p.scale.z = p.scale.x
    })
    renderer.render(scene, camera)
    if (open)
      el.querySelectorAll('[data-part]').forEach((button, i) => {
        const p = parts[i]
        vector.set(
          ...[
            [0.05, 1.35, 0],
            [0.55, 0, -0.38],
            [0, 0.14, 0],
            [0, 0.03, 0],
            [0, 0.03, 0],
            [-0.84, 0, 0.15],
            [0.6, 0, 0.6],
          ][i],
        )
        p.localToWorld(vector)
        vector.project(camera)
        const x = (vector.x + 1) * 0.5 * w,
          y = (1 - vector.y) * 0.5 * h
        const compact = w < 510 && w > 0 && h > 0
        const left = compact ? w * [0.87, 0.13, 0.87, 0.87, 0.13, 0.13, 0.87][i] : x
        const top = compact ? h * [0.16, 0.34, 0.43, 0.64, 0.57, 0.8, 0.86][i] : y
        button.style.left = left + 'px'
        button.style.top = top + 'px'
        button.style.setProperty(
          '--length',
          compact ? Math.max(0, Math.hypot(x - left, y - top) - 18) + 'px' : '0px',
        )
        button.style.setProperty('--angle', Math.atan2(y - top, x - left) + 'rad')
      })
    if (first) {
      ready()
      first = false
    }
    if (moving) {
      slow = dt > 34 ? slow + 1 : 0
      if (slow > 26) {
        fail()
        return
      }
      wake()
    } else slow = 0
  }
  const obs = new ResizeObserver(resize)
  obs.observe(el)
  const eye = new IntersectionObserver(([e]) => {
    vis = e.isIntersecting
    if (vis) wake()
  })
  eye.observe(el)
  const mutation = new MutationObserver(wake)
  mutation.observe(el, {
    attributes: true,
    attributeFilter: ['class', 'aria-pressed', 'data-pose'],
    subtree: true,
    childList: true,
  })
  const events = [
    [el, 'pointermove', move],
    [el, 'pointerleave', reset],
    [el, 'click', hit],
    [document, 'visibilitychange', wake],
    [canvas, 'webglcontextlost', fail],
  ]
  events.forEach(([node, key, fn]) => node.addEventListener(key, fn))
  resize()
  return () => {
    closed = true
    cancelAnimationFrame(anim)
    eye.disconnect()
    obs.disconnect()
    mutation.disconnect()
    events.forEach(([node, key, fn]) => node.removeEventListener(key, fn))
    scene.traverse((o) => {
      if (o.isMesh) objects.push(o)
    })
    objects.forEach((o) => {
      o.material.dispose()
      o.geometry.dispose()
    })
    Object.values(mats).forEach((m) => m.dispose())
    caps.dispose()
    tex.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
