import * as T from 'three'

export function adminArmor(rig, materials) {
  const dark = new T.MeshStandardMaterial({ color: 0x101020, roughness: .48, side: T.DoubleSide })
  const red = new T.MeshBasicMaterial({ color: 0xff1238, side: T.DoubleSide })
  materials.set('obsidian', dark)
  materials.set('ember', red)
  const crown = new T.Group(), armor = new T.Group(), wings = []
  armor.name = 'adminArmor'
  crown.name = 'adminCrown'
  rig.head.add(crown)
  rig.torso.add(armor)
  function mesh(parent, geometry, material, x, y, z) {
    const part = new T.Mesh(geometry, material)
    part.position.set(x, y, z)
    parent.add(part)
    return part
  }
  function plate(parent, points, material, z) {
    const shape = new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)))
    return mesh(parent, new T.ShapeGeometry(shape), material, 0, 0, z)
  }
  for (const side of [-1,1]) {
    const wing = new T.Group()
    armor.add(wing)
    wing.position.set(side*.18, .62, .31)
    wing.scale.x = side
    wings.push(wing)
    plate(wing, [[0,0],[.5,.3],[1.02,.95],[1.82,1.26],[1.42,.85],[1.54,.87],
      [1.24,.56],[1.35,.28],[1.03,.38],[.94,.24],[.97,.37],[.79,.16],[.86,-.12],
      [.55,.05],[.49,-.08],[.42,0],[.29,-.33],[.17,-.12],[0,-.2]], dark, 0)
    for (const z of [-.009,.009])
      plate(wing, [[0,0],[.56,.33],[1.06,.92],[1.6,1.14],[1.1,.86],[.61,.24],[.83,.12],[.48,.2]],red,z)
    const horn = mesh(crown,new T.ConeGeometry(.085,.39,7),dark,side*.235,.31,0)
    horn.rotation.z = -side*.39
    const shoulder = mesh(armor,new T.OctahedronGeometry(.29),dark,side*.39,.69,0)
    shoulder.scale.set(.75,1.32,1)
    shoulder.rotation.z = -side*.35
    for (const z of [-.245,.245])
      mesh(armor,new T.OctahedronGeometry(.13),red,side*.39,.7,z).scale.set(.8,1.3,.55)
  }
  for (let i=-3;i<=3;i++)
    mesh(crown,new T.ConeGeometry(.107,.32,5),dark,i*.071,.303,-.115).rotation.z = -i*.23
  plate(crown,[[-.24,.14],[-.06,.17],[0,.23],[.06,.17],[.24,.14],[.05,.115],[0,.06],[-.05,.115]],red,-.29)
  for (const z of [-.32,.413])
    plate(armor,[[0,.82],[.08,.65],[.35,.75],[.13,.52],[.21,.42],[.07,.46],[0,.1],
      [-.07,.46],[-.21,.42],[-.13,.52],[-.35,.75],[-.08,.65]],red,z)
  return (enabled,t) => {
    crown.visible = armor.visible = enabled
    if (enabled) for (const wing of wings) {
      wing.rotation.y = -wing.scale.x * (.38 + .18*Math.sin(t*2.6))
      wing.rotation.z = wing.scale.x * .07*Math.cos(t*2.6)
    }
  }
}
