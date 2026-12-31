import * as T from 'three'

export function daylightCycle(scene, cam, sun, skyLight, lamps, glow, materials) {
  const gradient = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      sky: { value: null },
      day: { value: 1 },
      rain: { value: 0 },
      dusk: { value: 0 },
      light: { value: new T.Vector3() },
      horizon: { value: scene.fog.color },
    },
    vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray;
    uniform sampler2D sky;
    uniform float day,dusk,rain;
    uniform vec3 light,horizon;
    void main(){
      vec3 dir=normalize(ray);
      vec2 uv=vec2(atan(dir.z,dir.x)*0.15915494+.5,asin(clamp(dir.y,-1.,1.))*.31830989+.5);
      vec3 clouds=min(texture2D(sky,uv).rgb,vec3(2.));
      vec3 night=vec3(.006,.009,.04);
      vec2 grid=uv*vec2(1050.,525.);
      float star=step(.994,fract(sin(dot(floor(grid),vec2(41.13,17.97)))*4893.6))*(1.-smoothstep(.0,.3,length(fract(grid)-.5)));
      night+=star*.85+clouds*.028;
      vec3 c=mix(night,clouds*.65,day);
      float distanceToSun=length(dir-light);
      c=mix(c,vec3(.38,.092,.14)+clouds*vec3(.79,.28,.12),dusk*.78);
      c=mix(horizon,c,smoothstep(-.02,.39,dir.y));
      c+=vec3(1.,.53,.18)*(.5*dusk*exp(-distanceToSun*4.)+1.-smoothstep(.028,.031,distanceToSun))*day;
      float moon=length(dir+light);
      c+=vec3(.71,.83,1.)*(.13*exp(-moon*10.)+1.-smoothstep(.022,.024,moon))*(1.-day);
      c=mix(c,mix(horizon,(vec3(.17,.21,.28)+clouds*.18)*(.13+.75*day),smoothstep(.0,.45,dir.y)),rain*.96);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(320, 40, 20), gradient)
  dome.renderOrder = -100
  scene.add(dome)
  const pools = new T.InstancedMesh(
    new T.PlaneGeometry(11, 11),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      color: 0xffc880,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    lamps.length,
  )
  const m = new T.Matrix4().makeRotationX(-Math.PI / 2)
  lamps.forEach(([x, z], i) => pools.setMatrixAt(i, m.setPosition(x, 0.155, z)))
  scene.add(pools)
  const bulbs = new T.Points(
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(
        lamps.flatMap(([x, z, y]) => [x, y ?? 5.82, z]),
        3,
      ),
    ),
    new T.PointsMaterial({
      size: 3.8,
      map: glow,
      color: 0xffc56d,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  scene.add(bulbs)
  const climate = { day: 1, rain: 0, mode: 'Auto weather' }
  let stamp = 0
  const sunColor = new T.Color(),
    fog = new T.Color()
  let override = null,
    clock,
    last = -1,
    minute = -1
  function controls({ $, panel, btn, dlg }) {
    clock = $('clock')
    $('sky').onclick = () => {
      panel(
        'Campus sky',
        '<p class="climateChoice">A day lasts 20 minutes. Automatic weather brings a shower every 10 minutes. Manual changes only affect your view.</p>',
      )
      for (const [label, h] of [
        ['Automatic', null],
        ['Sunrise', 6.3],
        ['Day', 12],
        ['Sunset', 17.7],
        ['Night', 22],
      ]) {
        btn(label, () => {
          override = h
          dlg.close()
        }).setAttribute('aria-pressed', String(override === h))
      }
      $('content').append(Object.assign(document.createElement('h3'), { textContent: 'Weather' }))
      for (const mode of ['Auto weather', 'Clear', 'Rain']) {
        btn(mode, () => {
          climate.mode = mode
          dlg.close()
        }).setAttribute('aria-pressed', String(mode === climate.mode))
      }
    }
  }
  function tick(env, inside, forced) {
    const now = Date.now()
    const target =
      climate.mode === 'Rain' || (climate.mode === 'Auto weather' && now % 600000 < 105000) ? 1 : 0
    climate.rain += (target - climate.rain) * (stamp ? 1 - Math.exp(-Math.max(0, now - stamp) / 780) : 1)
    stamp = now
    const rain = climate.rain
    const hour = forced ? 22 : (override ?? (Date.now() % 1200000) / 50000)
    const minutes = Math.floor(hour * 60)
    if (clock && minutes !== minute) {
      clock.textContent =
        String(Math.floor(hour)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
      minute = minutes
    }
    const angle = ((hour - 6) * Math.PI) / 12,
      alt = Math.sin(angle)
    const day = T.MathUtils.smoothstep(alt, -0.21, 0.21),
      dusk = 1 - T.MathUtils.smoothstep(Math.abs(alt), 0.02, 0.39)
    const u = gradient.uniforms
    dome.visible = !!env
    dome.position.copy(cam.position)
    u.sky.value = env
    u.day.value = day
    climate.day = day
    u.rain.value = rain
    u.dusk.value = dusk
    u.light.value.set(Math.cos(angle), alt, -0.48).normalize()
    scene.fog.color
      .setHex(0x293459)
      .lerp(fog.setHex(0xd1e6ee), day)
      .lerp(fog.setHex(0xffb388), dusk * 0.83)
      .lerp(fog.setHex(0x8ba5ba).multiplyScalar(0.14 + 0.86 * day), rain * 0.88)
    scene.fog.density = 0.0035 + rain * 0.0069
    skyLight.color.setHex(0x91aeff).lerp(sunColor.setHex(0xe1eeff), day)
    skyLight.intensity = inside ? 1.52 : 0.65 + 0.7 * day
    sun.color.setHex(0x95b4ff).lerp(sunColor.setHex(0xffe2bc), day).lerp(sunColor.setHex(0xff9654), dusk)
    sun.intensity = inside ? 1.28 : 0.42 + day * (2.23 - dusk * 1.13)
    if (!inside) sun.intensity *= 1 - 0.74 * rain
    pools.visible = bulbs.visible = day < 0.99
    bulbs.material.opacity = 1 - day
    pools.material.opacity = 0.58 * (1 - day)
    const lit = materials.get('litRoom')
    if (lit) {
      lit.envMapIntensity = 0.12 + 1.53 * day
      lit.emissive.setHex(0xffc277).multiplyScalar(0.98 * (1 - day))
    }
    const road = materials.get('road')
    if (road) {
      road.roughness = 0.94 - 0.55 * rain
      road.envMapIntensity = 0.12 + 0.88 * day
      road.color.setScalar(4 - 1.7 * rain)
    }
    const glass = materials.get('glass')
    if (glass) {
      glass.envMapIntensity = 0.16 + 1.49 * day
      glass.emissive.setHex(0x6083ae).multiplyScalar(0.07 * (1 - day))
    }
    const step = Math.floor(hour * 20)
    if (step === last) return false
    last = step
    return true
  }
  return { controls, tick, climate, direction: gradient.uniforms.light.value }
}
