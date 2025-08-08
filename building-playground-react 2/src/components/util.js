import * as THREE from 'three'

export function buildingMaterial(color=0x9fb7ff) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.6 })
}

export function facadeMaterial(color=0x9fb7ff) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#8aa8ff'; ctx.fillRect(0,0,64,64)
  ctx.fillStyle = '#ffffff1a'
  for (let y=8; y<64; y+=12) ctx.fillRect(0,y,64,2)
  for (let x=8; x<64; x+=16) ctx.fillRect(x,0,2,64)
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: tex, color, metalness: 0.05, roughness: 0.5 })
}

export function makeMesh({w=20,d=20,h=30,color='#9fb7ff',facade=false}){
  const geom = new THREE.BoxGeometry(w,h,d)
  const mat = facade ? facadeMaterial(color) : buildingMaterial(color)
  const mesh = new THREE.Mesh(geom, mat)
  mesh.castShadow = true; mesh.receiveShadow = true
  mesh.userData.type = 'building'
  return mesh
}
