import * as T from 'three'
import { ponds, scale } from './campusLayout.js'

// Bake the height of roofs once. Rain and umbrellas use the same collision volumes.
export function shelterMap(walls) {
  const roofs = walls.filter(([, , w, d, , , bottom, top]) => bottom > 2.3 && top > 3 && w * d > 2)
  function covered({ x, y, z }) {
    for (const [u, v, w, d, c, s, b, t] of roofs) {
      if (y < t && Math.abs((x - u) * c - (z - v) * s) < w && Math.abs((x - u) * s + (z - v) * c) < d)
        return true
    }
    return false
  }
  return { covered, roofs }
}

function rainSystem(world, roofs) {
  const { scene, mobile } = world
  const size = 1024
  const mask = document.createElement('canvas')
  mask.width = mask.height = size
  const ctx = mask.getContext('2d')
  ctx.translate(80, 32)
  for (const [x, z, w, d, c, s, , top] of roofs) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(-Math.atan2(s, c))
    ctx.fillStyle = 'rgb(' + Math.ceil(top * 4) + ',0,0)'
    ctx.fillRect(-w, -d, w * 2, d * 2)
    ctx.restore()
  }
  const texture = new T.CanvasTexture(mask)
  texture.flipY = false
  texture.minFilter = texture.magFilter = T.NearestFilter
  const count = mobile ? 1200 : 3200,
    points = []
  for (let i = 0; i < count; i++) {
    const x = Math.random() * 40,
      y = Math.random() * 19,
      z = Math.random() * 40
    points.push(x, y, z, x, y + 40, z)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { roof: { value: texture }, time: { value: 0 }, rain: { value: 0 } },
    vertexShader: `uniform sampler2D roof;uniform float time,rain;varying float opacity;
 void main(){
 float end=step(39.,position.y);
 vec3 p=position-vec3(0.,end*40.,0.);
 p.x+=time*1.45;
 p.y-=time*15.;
 p=mod(p-cameraPosition+vec3(20.,7.,20.),vec3(40.,19.,40.))-vec3(20.,7.,20.)+cameraPosition;
 p+=vec3(-.044,.44,0.)*end;
 float h=texture2D(roof,(p.xz+vec2(80.,32.))/1024.).r*63.75;
 opacity=rain*(.13+end*.28)*smoothstep(h,h+.44,p.y)*(1.-smoothstep(12.,20.,distance(p,cameraPosition)));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `varying float opacity;void main(){gl_FragColor=vec4(.77,.88,1.,opacity);}`,
  })
  const drops = new T.LineSegments(geometry, material)
  drops.frustumCulled = false
  scene.add(drops)
  // Each patch uses local coordinates for its eroded edge and impact rings.
  const spots = world.wetSpots
  const wet = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, rain: { value: 0 }, day: { value: 1 } },
    vertexShader: `varying vec2 q;varying float dist,seed;
 void main(){
 q=position.xy*2.;
 vec4 p=instanceMatrix*vec4(position,1.);
 seed=instanceMatrix[3].x+instanceMatrix[3].z;
 dist=distance(cameraPosition,p.xyz);
 gl_Position=projectionMatrix*viewMatrix*p;
 }`,
    fragmentShader: `varying vec2 q;varying float dist,seed;
 uniform float time,rain,day;
 void main(){
 float edge=length(q)+.08*sin(12.*q.x+seed)*cos(9.*q.y)+.055*sin(19.*q.y+q.x*6.);
 float a=(1.-smoothstep(.77,.83,edge))*rain*(1.-smoothstep(44.,104.,dist));
 if(a<.01)discard;
 vec2 p=q*vec2(1.3,2.6);
 float wave=0.;
 for(int i=0;i<3;i++){
 float n=float(i)*14.3+seed;
 float t=fract(time*1.35+n);
 float d=length(p-vec2(.6*sin(n),1.2*cos(3.*n)));
 wave+= (1.-smoothstep(.005,.031,abs(d-t*.38)))*(1.-t);
 }
 vec3 col=mix(vec3(.22,.31,.44),vec3(.61,.74,.81),day)+wave*.38+.08*sin(q.y*25.+sin(time*2.+q.x*4.))+.19*smoothstep(.69,.8,edge);
 gl_FragColor=vec4(col,a*.78);
 }`,
  })
  const patches = new T.InstancedMesh(new T.PlaneGeometry(), wet, spots.length)
  const o = new T.Object3D()
  spots.forEach(([x, z, a], i) => {
    o.rotation.set(-Math.PI / 2, a, 0, 'YXZ')
    o.scale.set(1.6 + Math.sin(i) * 0.49, 2.2 + (i % 5) * 0.64, 1)
    o.position.set(x, 0.066, z)
    o.updateMatrix()
    patches.setMatrixAt(i, o.matrix)
  })
  scene.add(patches)
  return (time, rain, day) => {
    drops.visible = patches.visible = rain > 0.01
    if (!drops.visible) return
    for (const m of [material, wet]) {
      m.uniforms.time.value = time
      m.uniforms.rain.value = rain
    }
    wet.uniforms.day.value = day
  }
}

function swarm(world) {
  const points = [],
    colors = []
  for (const outline of ponds) {
    const curve = new T.CatmullRomCurve3(
      outline.map(([x, z]) => new T.Vector3(x * scale, 0, z * scale)),
      true,
    )
    for (let i = 0; i < 150; i++) {
      const p = curve.getPointAt(i / 150)
      points.push(p.x + Math.sin(i * 17) * 1.8, 0.7 + Math.sin(i * 3.7) * 0.48, p.z + Math.cos(i * 11) * 1.7)
      colors.push(1, 1, 0.34)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const flies = new T.Points(
    geo,
    new T.PointsMaterial({
      map: world.glow,
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      size: 0.38,
      depthWrite: false,
    }),
  )
  world.scene.add(flies)
  return (t, light) => {
    flies.visible = light > 0.025
    if (!flies.visible) return
    flies.material.opacity = light
    const pos = geo.attributes.position,
      c = geo.attributes.color
    for (let i = 0; i < pos.count; i++) {
      const a = i * 7.35 + t * (0.8 + 0.24 * Math.cos(i)),
        b = 0.04 + 1.6 * (0.5 + 0.5 * Math.sin(a * 2.2)) ** 3
      pos.setXYZ(
        i,
        points[i * 3] + 0.68 * Math.cos(a),
        points[i * 3 + 1] + 0.46 + 0.52 * Math.sin(a * 1.35),
        points[i * 3 + 2] + 0.8 * Math.sin(a),
      )
      c.setXYZ(i, b, b * 0.98, b * 0.21)
    }
    pos.needsUpdate = c.needsUpdate = true
  }
}

export function weather(world) {
  const { covered, roofs } = shelterMap(world.walls)
  const shower = rainSystem(world, roofs),
    lights = swarm(world)
  const climate = world.cycle.climate
  world.covered = covered
  // Indoor scenes have their own positions beyond the outdoor movement bounds.
  world.needsUmbrella = (p) => climate.rain > 0.35 && p.x <= 806 && p.y < 1.8 && !covered(p)
  return (time, inside) => {
    shower(time, inside ? 0 : climate.rain, climate.day)
    lights(time, inside ? 0 : (1 - climate.day) * (1 - 0.62 * climate.rain))
  }
}
