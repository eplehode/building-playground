import create from 'zustand'
import * as THREE from 'three'
import { serialize, deserialize } from './io'
import { facadeMaterial, buildingMaterial, makeMesh } from './util'

export const useUIStore = create((set)=> ({
  mode: 'translate',
  snap: false,
  height: 30,
  footprint: '20x20',
  color: '#9fb7ff',
  facade: false,
  set: (p)=> set(p),
}))

let idCounter = 1

function newBuildingFromUI() {
  const ui = useUIStore.getState()
  const [w,d] = ui.footprint.split('x').map(Number)
  const h = ui.height
  return {
    id: idCounter++,
    w, d, h,
    color: ui.color,
    facade: ui.facade,
    pos: [0,0,0],
    rot: [0,0,0],
  }
}

export const useSceneStore = create((set,get)=> ({
  items: [],
  selected: null,
  orbitEnabled: true,
  setOrbitEnabled: (v)=> set({orbitEnabled: v}),
  addBuilding: ({pos=[0,0,0]}={})=> {
    const b = newBuildingFromUI()
    b.pos = pos
    set(state=> ({ items: [...state.items, b] }))
  },
  select: (b, objectRef)=> set({ selected: {...b, __object: objectRef} }),
  deselect: ()=> set({ selected: null }),
  update: (id, patch)=> set(state=> ({ items: state.items.map(it=> it.id===id ? {...it, ...patch} : it) })),
  deleteSelected: ()=> set(state=> ({ items: state.items.filter(it=> it.id !== state.selected.id), selected: null })),
  cloneSelected: ()=> set(state=> {
    if (!state.selected) return {}
    const src = state.items.find(i=> i.id===state.selected.id)
    const copy = {...src, id: idCounter++, pos:[src.pos[0]+2, src.pos[1], src.pos[2]+2]}
    return { items: [...state.items, copy] }
  }),
}))
