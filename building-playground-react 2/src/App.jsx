import React, { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, TransformControls } from '@react-three/drei'
import create from 'zustand'
import Scene from './components/Scene'
import { saveToFile, loadFromFile, downloadBlob } from './components/io'
import './styles.css'

const useUI = create((set,get)=> ({
  mode: 'translate',
  snap: false,
  height: 30,
  footprint: '20x20',
  color: '#9fb7ff',
  facade: false,
  set: (p)=> set(p),
}))

export default function App() {
  const ui = useUI()
  // autosave / load
  useEffect(()=>{
    const saved = localStorage.getItem('bp-react-ui')
    if (saved) { try { ui.set(JSON.parse(saved)) } catch {} }
  },[])
  useEffect(()=>{
    const { set, ...rest } = ui
    localStorage.setItem('bp-react-ui', JSON.stringify(rest))
  }, [ui.mode, ui.snap, ui.height, ui.footprint, ui.color, ui.facade])

  return (
    <>
      <div className="panel">
        <h3>🏙️ Building Playground (React)</h3>
        <div className="row">
          <button onClick={()=> window.dispatchEvent(new CustomEvent('bp-add'))}>Add building</button>
          <button onClick={()=> window.dispatchEvent(new CustomEvent('bp-clone'))} title="Ctrl+D">Clone</button>
          <button onClick={()=> window.dispatchEvent(new CustomEvent('bp-delete'))} title="Del">Delete</button>
        </div>
        <div className="row">
          <label>Mode</label>
          {['translate','rotate','scale'].map(m=>(
            <button key={m} onClick={()=>useUI.setState({mode:m})} style={{outline: ui.mode===m?'2px solid #86b9ff':'none'}}>{m[0].toUpperCase()+m.slice(1)}</button>
          ))}
          <label><input type="checkbox" checked={ui.snap} onChange={e=> useUI.setState({snap:e.target.checked})}/> Snap</label>
        </div>
        <div className="row">
          <label>Height</label>
          <input type="range" min="5" max="150" value={ui.height} onChange={e=> useUI.setState({height: Number(e.target.value)})}/>
          <span>{ui.height}m</span>
        </div>
        <div className="row">
          <label>Footprint</label>
          <select value={ui.footprint} onChange={e=> useUI.setState({footprint:e.target.value})}>
            <option value="20x20">20 × 20 m</option>
            <option value="20x30">20 × 30 m</option>
            <option value="30x30">30 × 30 m</option>
            <option value="15x40">15 × 40 m</option>
          </select>
        </div>
        <div className="row">
          <label>Color</label>
          <input type="color" value={ui.color} onChange={e=> useUI.setState({color:e.target.value})}/>
          <button onClick={()=>{
            const h = Math.random(), s = .4 + Math.random()*.3, l = .45 + Math.random()*.25
            const toHex = (x)=> ('0'+Math.round(x*255).toString(16)).slice(-2)
            function hslToRgb(h, s, l) {
              let r, g, b
              if (s === 0) { r = g = b = l }
              else {
                const hue2rgb = (p, q, t)=>{ if (t<0) t+=1; if (t>1) t-=1; if (t<1/6) return p+(q-p)*6*t; if (t<1/2) return q; if (t<2/3) return p+(q-p)*(2/3 - t)*6; return p }
                const q = l < .5 ? l*(1+s) : l + s - l*s
                const p = 2*l - q
                r = hue2rgb(p,q,h+1/3); g = hue2rgb(p,q,h); b = hue2rgb(p,q,h-1/3)
              }
              return '#'+toHex(r)+toHex(g)+toHex(b)
            }
            useUI.setState({color: hslToRgb(h,s,l)})
          }}>Random</button>
          <button onClick={()=> useUI.setState({facade: !ui.facade})}>Facade</button>
        </div>
        <div className="row">
          <button onClick={()=> saveToFile()}>Save</button>
          <button onClick={()=> loadFromFile()}>Load</button>
          <button onClick={()=> window.dispatchEvent(new CustomEvent('bp-export-glb'))} title="Experimental">Export GLB</button>
        </div>
        <div className="row" style={{opacity:.8}}>
          <small>Double-click ground to add a building. Click a building to select.</small>
        </div>
      </div>

      <div className="help">
        <b>Controls</b><br/>
        • Orbit: drag left = rotate, right = pan, scroll = zoom<br/>
        • Select: click a building<br/>
        • Add: double-click ground or “Add building”<br/>
        • Transform gizmo: Move / Rotate / Scale<br/>
        • Snap: 1m move, 15° rotate, 0.1 scale<br/>
        • Shortcuts: <b>Q</b> cycle gizmo, <b>Ctrl+D</b> clone, <b>Del</b> delete
      </div>

      <Canvas shadows camera={{ position:[120,120,120], fov:60}}>
        <Scene />
      </Canvas>
    </>
  )
}
