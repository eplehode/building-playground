import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export function saveToFile() {
  const state = JSON.parse(localStorage.getItem('bp-react-scene') || '[]')
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'})
  downloadBlob(blob, 'scene.json')
}

export function loadFromFile() {
  const inp = document.createElement('input'); inp.type='file'; inp.accept='.json,application/json'
  inp.onchange = ()=> {
    const f = inp.files[0]; if (!f) return
    const rd = new FileReader()
    rd.onload = ()=> {
      try {
        const arr = JSON.parse(rd.result)
        localStorage.setItem('bp-react-scene', JSON.stringify(arr))
        window.location.reload()
      } catch(e){ alert('Invalid JSON') }
    }
    rd.readAsText(f)
  }
  inp.click()
}

export function exportGLB(items) {
  const group = new THREE.Group()
  items.forEach(it=> {
    const geom = new THREE.BoxGeometry(it.w, it.h, it.d)
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(it.color) })
    const m = new THREE.Mesh(geom, mat)
    m.position.set(it.pos[0], it.h/2, it.pos[2])
    m.rotation.set(0,0,0)
    group.add(m)
  })
  const exporter = new GLTFExporter()
  exporter.parse(group, (glb)=> {
    const blob = new Blob([glb], {type:'model/gltf-binary'})
    downloadBlob(blob, 'buildings.glb')
  }, { binary: true })
}

// Scene serialization helpers (kept simple)
export function serialize(items) {
  return items.map(it=> ({
    w: it.w, d: it.d, h: it.h, color: it.color, facade: it.facade, pos: it.pos, rot: it.rot
  }))
}
export function deserialize(arr) { return arr }
