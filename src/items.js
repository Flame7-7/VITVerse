import * as T from 'three'

const icons = [
  '<path d="M9 27h15l5-19h-6" stroke="#f36a50" stroke-width="4"/><path d="M4 24q4-6 9 0m13 0q5-7 10 0" stroke="#ffbc6c"/><path d="M17 27l-5-13h-4" stroke="#f36a50" stroke-width="4"/><path d="M5 13h10"/>',
  '<path d="M8 27l7-12h12L18 27H8m10 0-5-16m18 16L25 8h6" stroke="#62dafa"/><path d="M9 11h7"/>',
  '<path d="M12 34q10-10 9-17" stroke="#94df72"/><path d="M16 29Q27 30 29 21Q20 21 16 29M17 26Q7 25 8 17Q15 18 17 26" fill="#72cf78" stroke="none"/><path fill="#ed365a" stroke="#ff92a5" d="M13 9q4-9 11-4 7-1 7 6l-1 5q-6 10-14 3-5-4-3-10Z"/><path d="M13 9q9-1 12 9m5-10-9 5" stroke="#a8103f"/>',
  '<path fill="#ffc456" stroke="#ffe396" d="M12 31 4 19q-1-5 4-3l5 5-2-13q0-4 4-2l3 10V4q2-4 4 0l1 12 2-11q3-2 4 2l-1 11 3-8q4-1 4 3l-3 13-5 7H16Z"/><path stroke="#ce7827" d="M13 21q6 0 7 6"/>',
]
const wheels = '<g fill="#16243b" stroke="#ebf6fa"><circle cx="8" cy="27" r="5.6"/><circle cx="31" cy="27" r="5.6"/></g>'
export function itemBar(select) {
  const bar = document.createElement('div')
  bar.id = 'items'
  bar.setAttribute('role','group')
  bar.setAttribute('aria-label','Quick items')
  const names = ['Scooter','Bicycle','Rose','Giant hand']
  const buttons = ['scooter','bike','rose','hand'].map((key,i) => {
    const button = document.createElement('button')
    button.dataset.item = key
    button.title = names[i] + ' (' + (i+1) + ')'
    button.setAttribute('aria-label',names[i])
    button.setAttribute('aria-keyshortcuts',String(i+1))
    button.innerHTML = '<span>'+(i+1)+'</span><svg aria-hidden="true" viewBox="0 0 40 38" fill="none" stroke="white" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2">'+(i<2?wheels:'')+icons[i]+'</svg>'
    button.onclick = () => select(key)
    bar.append(button)
    return button
  })
  document.querySelector('footer').append(bar)
  let previous
  return {buttons, update(key){
    if (key === previous) return
    for (const b of buttons) b.setAttribute('aria-pressed',String(key === b.dataset.item))
    previous = key
  }}
}

const sphere = new T.SphereGeometry(1,12,8)
const paint = new Map()
function prop(hand) {
  const group = new T.Group()
  function oval(color,x,y,z,w,h,d,angle=0) {
    if (!paint.has(color)) paint.set(color,new T.MeshStandardMaterial({color}))
    const mesh = new T.Mesh(sphere,paint.get(color))
    mesh.scale.set(w,h,d)
    mesh.position.set(x,y,z)
    mesh.rotation.z = angle
    group.add(mesh)
    return mesh
  }
  if (hand) {
    const gold = 0xffb62e
    oval(0xf36732,0,.05,0,.36,.19,.23)
    oval(gold,0,.46,0,.56,.55,.22)
    for (let i=0;i<4;i++) oval(gold,(i-1.5)*.28,.99,0,.143,[.4,.53,.47,.34][i],.15,(1.5-i)*.13)
    oval(gold,-.56,.57,.05,.19,.42,.18,.72)
    for (const side of [-1,1]) oval(0x683014,.17*side,.52,.213,.036,.064,.02)
    oval(0xa74726,0,.36,.218,.066,.041,.02)
  } else {
    oval(0x248551,0,.26,0,.033,.7,.033)
    for(const side of [-1,1]) oval(0x48b74e,side*.14,.36+side*.12,0,.09,.24,.04,-side*.78)
    for(let i=0;i<8;i++){
      const a=i*2.4,r=.17-i*.019
      oval(i<5?0xf31a42:0xa50631,r*Math.sin(a),.97+i*.024,r*Math.cos(a),.21,.235,.11).rotation.set(.32,a,0,'YXZ')
    }
  }
  group.position.set(0,-.54,0)
  group.rotation.x = -1.46
  return group
}
export function accessories(g,rig) {
  let rose,hand
  return t => {
    const age = g.swing ? t-g.swing/1000 : 1
    const arc = Math.sin(Math.PI*Math.max(0,Math.min(1,age/.39)))
    if (!g.item) rig.arm1.rotation.order = 'XYZ'
    if (g.item) {
      if (g.item==='rose' && !rose) rig.elbow1.add(rose=prop(false))
      if (g.item==='hand' && !hand) rig.elbow1.add(hand=prop(true))
      rig.arm1.rotation.set(.73+.71*arc,arc*1.28-.22,.26,'YXZ')
      rig.elbow1.rotation.set(.73-.55*arc,0,0)
    }
    if (hand) hand.visible = g.item==='hand'
    if (rose) rose.visible = g.item==='rose'
    const elapsed = g.tumble ? t-g.tumble/1000 : 2
    const fall = Math.max(0,Math.min(1,elapsed/.32,(1.09-elapsed)/.39))
    rig.hips.rotation.x = -1.43*fall
    rig.hips.position.y -= .9*fall
  }
}
