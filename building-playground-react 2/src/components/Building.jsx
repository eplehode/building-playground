import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useUIStore, useSceneStore } from './store'
import { buildingMaterial, facadeMaterial } from './util'

export default function Building({ data }){
  const ui = useUIStore()
  const st = useSceneStore()
  const ref = useRef()
  const { camera, gl } = useThree()

  const geom = useMemo(()=> new THREE.BoxGeometry(data.w, data.h, data.d), [data.w, data.h, data.d])
  const mat = useMemo(()=> (data.facade ? facadeMaterial : buildingMaterial)(data.color), [data.color, data.facade])

  // update height live if selected
  useEffect(()=> {
    if (!st.selected || st.selected.id !== data.id) return
    const newH = ui.height
    ref.current.scale.y = newH / geom.parameters.height
    ref.current.position.y = (geom.parameters.height * ref.current.scale.y)/2
  }, [ui.height, st.selected?.id])

  // selection
  useEffect(()=>{
    function click(e){
      e.stopPropagation()
      st.select(data, ref.current)
    }
    ref.current?.addEventListener('click', click)
    return ()=> ref.current?.removeEventListener('click', click)
  }, [data, ref.current])

  // apply initial transforms
  useEffect(()=>{
    if (!ref.current) return
    ref.current.position.set(data.pos[0], data.h/2, data.pos[2])
    ref.current.rotation.set(data.rot[0], data.rot[1], data.rot[2])
  }, [])

  // update footprint/color/facade when UI changes for the selected
  useEffect(()=>{
    if (!st.selected || st.selected.id !== data.id) return
    const [w,d] = ui.footprint.split('x').map(Number)
    if (w !== data.w || d !== data.d || ui.facade !== data.facade || ui.color !== data.color) {
      st.update(data.id, { w, d, facade: ui.facade, color: ui.color })
    }
  }, [ui.footprint, ui.color, ui.facade, st.selected?.id])

  return (
    <mesh ref={ref} geometry={geom} material={mat} castShadow receiveShadow />
  )
}
