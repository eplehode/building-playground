import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls, TransformControls } from '@react-three/drei'
import create from 'zustand'
import { useThree } from '@react-three/fiber'
import { useUIStore, useSceneStore } from './store'
import Building from './Building'
import { exportGLB } from './io'

export default function Scene() {
  const { camera, gl, scene } = useThree()
  const ui = useUIStore()
  const st = useSceneStore()
  const groundRef = useRef()

  // lights
  const hemi = useMemo(()=> new THREE.HemisphereLight(0xffffff, 0x222233, 0.7), [])
  const sun = useMemo(()=> { const l = new THREE.DirectionalLight(0xffffff, 0.9); l.position.set(150,200,100); l.castShadow=true; l.shadow.mapSize.set(2048,2048); return l }, [])

  useEffect(()=> {
    scene.background = new THREE.Color(0x101018)
    scene.add(hemi); scene.add(sun)
    return ()=> { scene.remove(hemi); scene.remove(sun) }
  }, [])

  // grid
  const grid = useMemo(()=> new THREE.GridHelper(1600,1600,0x444455,0x2a2a35),[])
  useEffect(()=>{ grid.material.transparent = true; grid.material.opacity = .5; scene.add(grid); return ()=> scene.remove(grid) },[])

  // ground mesh
  const groundGeo = useMemo(()=> new THREE.PlaneGeometry(1600,1600), [])
  const groundMat = useMemo(()=> new THREE.MeshStandardMaterial({ color: 0x1a1a22, metalness: 0, roughness: .95 }), [])
  // add initial building
  useEffect(()=>{
    if (st.items.length===0) st.addBuilding({ pos:[0,0,0] })
  },[])

  // selection & gizmo
  const gizmoRef = useRef()
  useEffect(()=>{
    const g = gizmoRef.current
    function onDrag(e){ st.setOrbitEnabled(!e.value) }
    g?.addEventListener('dragging-changed', onDrag)
    return ()=> g?.removeEventListener('dragging-changed', onDrag)
  },[])
  useEffect(()=>{
    const g = gizmoRef.current
    if (!g) return
    g.setMode(ui.mode)
    g.setTranslationSnap(ui.snap ? 1 : null)
    g.setRotationSnap(ui.snap ? THREE.MathUtils.degToRad(15) : null)
    g.setScaleSnap(ui.snap ? 0.1 : null)
  },[ui.mode, ui.snap])

  // double-click to add
  useEffect(()=>{
    function onDbl(e){
      const mouse = new THREE.Vector2(
        (e.offsetX / gl.domElement.width) * 2 - 1,
        - (e.offsetY / gl.domElement.height) * 2 + 1
      )
      const ray = new THREE.Raycaster()
      ray.setFromCamera(mouse, camera)
      const hits = ray.intersectObjects([groundRef.current])
      if (hits[0]) {
        const p = hits[0].point
        const x = ui.snap ? Math.round(p.x) : p.x
        const z = ui.snap ? Math.round(p.z) : p.z
        st.addBuilding({ pos:[x,0,z] })
      }
    }
    gl.domElement.addEventListener('dblclick', onDbl)
    return ()=> gl.domElement.removeEventListener('dblclick', onDbl)
  },[gl, camera, ui.snap])

  // global events
  useEffect(()=>{
    function add(){ st.addBuilding({}) }
    function clone(){ if (st.selected) st.cloneSelected() }
    function del(){ if (st.selected) st.deleteSelected() }
    function exp(){ exportGLB(st.items) }
    window.addEventListener('bp-add', add)
    window.addEventListener('bp-clone', clone)
    window.addEventListener('bp-delete', del)
    window.addEventListener('bp-export-glb', exp)
    function key(e){
      if (e.key === 'Delete') del()
      if (e.ctrlKey && e.key.toLowerCase()==='d') { e.preventDefault(); clone() }
      if (e.key.toLowerCase()==='q') {
        const order = { translate:'rotate', rotate:'scale', scale:'translate' }
        useUIStore.setState({ mode: order[useUIStore.getState().mode] || 'translate' })
      }
    }
    window.addEventListener('keydown', key)
    return ()=> {
      window.removeEventListener('bp-add', add)
      window.removeEventListener('bp-clone', clone)
      window.removeEventListener('bp-delete', del)
      window.removeEventListener('bp-export-glb', exp)
      window.removeEventListener('keydown', key)
    }
  },[st.selected, st.items])

  return (<>
    <mesh ref={groundRef} rotation={[-Math.PI/2,0,0]} receiveShadow name="GROUND">
      <primitive object={groundGeo} attach="geometry" />
      <primitive object={groundMat} attach="material" />
    </mesh>

    {st.items.map((b)=> <Building key={b.id} data={b} />)}

    {st.selected && (
      <TransformControls ref={gizmoRef} object={st.selected.__object} mode={useUIStore.getState().mode} />
    )}

    <OrbitControls enableDamping enabled={st.orbitEnabled} />
  </>)
}
