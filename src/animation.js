const { sin, cos, abs, max } = Math
const clamp = (x) => max(-1, Math.min(1, x))
const mix = (a, b, s) => a + (b - a) * s

export function createAnimator(rig) {
  const { hips, torso, head, eyes } = rig
  const limbs = [-1, 1].map((k) => ({
    k,
    arm: rig['arm' + k],
    elbow: rig['elbow' + k],
    thigh: rig['thigh' + k],
    knee: rig['knee' + k],
    ankle: rig['ankle' + k],
  }))
  let previous = null,
    gait = 0,
    seated = 0
  return function animate(action, t, dance, beat, pedal = 0, wet = false, drop = 0) {
    const bike = action === 'bike' || action === 'pedal',
      scooter = action === 'scooter' || action === 'scoot'
    const dt = previous === null ? 1 : Math.max(0, t - previous)
    previous = t
    const blend = 1 - Math.exp(-dt * 15)
    const running = action === 'run',
      moving = running || action === 'walk',
      flying = action === 'fly' || action === 'glide'
    const airborne = action === 'jump' || action === 'fall'
    const glide = action === 'glide',
      falling = action === 'fall'
    const dancing = action === 'dance'
    const sit = action === 'sit'
    seated = mix(seated, sit ? 1 : 0, 1 - Math.exp(-dt * 10))
    if (moving) gait += Math.min(0.08, dt) * (running ? 15 : 9.3)
    const breath = sin(t * 2.35),
      phase = dancing ? beat / 2 : gait
    const wave = sin(phase),
      cycle = cos(phase),
      pulse = cycle * cycle,
      swing = sin(t * 6)
    const idleShift = 0.025 * sin(t * 1.53)
    let height = 1.322 + 0.006 * breath,
      offset = idleShift,
      lean = -0.028 + 0.019 * breath,
      turn = 0.045 * sin(t * 1.41),
      roll = 0,
      nod = 0.025 * breath,
      glance = 0.105 * sin(t * 1.28),
      spin = 0
    if (bike || scooter) {
      height = bike ? 1.55 : 1.515
      lean = bike ? -0.29 : -0.13
      nod = -lean * 0.7
      turn = offset = 0
    } else if (moving) {
      height = running ? 1.225 + 0.131 * pulse : 1.297 - 0.052 * abs(wave)
      offset = 0.023 * wave
      lean = running ? -0.29 : -0.112
      turn = (running ? 0.22 : 0.135) * wave
      roll = 0.039 * cycle
      nod = -lean * 0.68
    } else if (airborne) {
      height = 1.319
      lean = falling ? -0.11 : -0.2
      nod = falling ? -0.14 : 0.27
      turn = 0.1
    } else if (flying) {
      height = 1.32 + 0.042 * breath
      lean = glide ? -0.53 : -0.08
      nod = glide ? 0.45 : 0.12
      roll = 0.067 * sin(t * 2)
    } else if (sit) {
      lean = -0.085 + 0.035 * breath
      nod = 0.07
    } else if (dancing) {
      height = 1.22 - 0.174 * pulse
      offset = 0.146 * wave
      lean = -0.13 * pulse
      turn = 0.31 * wave
      roll = 0.129 * cycle
      nod = 0.13 * wave
      if (dance === 2) {
        height = 1.19 + 0.066 * pulse
        turn = 0.4 * cycle
      }
      if (dance === 3) {
        turn = 0.13 * cycle
        roll = 0.23 * wave
      }
      if (dance === 4) {
        spin = phase * 0.78
        height = 1.268
        offset = 0
      }
      if (dance === 5) {
        roll = 0.236 * wave
        turn = 0.32 * cycle
      }
      if (dance === 6) {
        offset = 0.266 * wave
        roll = -0.21 * wave
        turn = 0.17 * wave
      }
      if (dance === 7) {
        height = 1.23 + 0.063 * abs(wave)
        lean = -0.17
      }
      if (dance === 8) {
        turn = Math.round(2 * wave) * 0.183
        roll = 0.143 * Math.sign(cycle)
        nod = 0.171 * Math.sign(wave)
      }
      if (dance === 9) {
        height = 1.18 + 0.14 * wave * wave
        offset = -0.18 * wave
        roll = -0.12 * wave
        nod = 0.15 * cos(beat)
        turn = 0.22 * cycle
      }
      if (dance === 10) {
        height = 1.15 + 0.12 * pulse
        lean = 0.12 - 0.11 * cos(beat)
        turn = 0.44 * wave
        roll = 0.23 * sin(phase / 2)
        glance = -turn
      }
      if (dance === 11) {
        const snap = Math.tanh(4 * wave)
        offset = 0.24 * snap
        turn = -0.38 * snap
        roll = -0.23 * snap
        nod = 0.23 * sin(beat)
        height = 1.19 + 0.1 * cos(beat)
      }
      if (dance === 12) {
        spin = phase * 0.25
        turn = 0.43 * wave
        offset = 0.2 * wave
        height = 1.19 + 0.105 * abs(cycle)
      } else if (dance === 13) {
        height = 1.12 + 0.18 * abs(wave)
        roll = 0.22 * cycle
        turn = 0.36 * cycle
        nod = 0.15 * sin(beat)
      } else if (dance === 14) {
        lean = -0.29 + 0.15 * sin(beat)
        height = 1.04 + 0.21 * pulse
        roll = 0.22 * wave
        turn = -0.49 * wave
      }
    } else if (action === 'namaste') {
      lean = -0.2 - 0.14 * breath
      nod = lean
    } else if (action === 'wave') {
      roll = -0.079
      glance = -0.09
      turn = 0.11
    } else if (action === 'cheer') {
      height = 1.22 + 0.11 * abs(swing)
      nod = 0.21
      roll = 0.139 * swing
    } else if (action === 'clap') nod = 0.08 * sin(t * 10)
    else if (action === 'salute') nod = 0.081
    hips.position.x = mix(hips.position.x, offset, blend)
    hips.position.y = mix(height, 0.222, seated)
    const spinDelta = spin - hips.rotation.y
    hips.rotation.y += Math.atan2(sin(spinDelta), cos(spinDelta)) * blend
    function rotate(part, x, y, z) {
      const r = part.rotation
      r.set(mix(r.x, x, blend), mix(r.y, y, blend), mix(r.z, z, blend))
    }
    rotate(torso, lean, turn, roll)
    rotate(head, nod, glance - turn * 0.65, -roll * 0.33)
    eyes.scale.y = 1 - 0.95 * Math.pow(max(0, cos(t * 1.69 + 0.7 * sin(t * 0.87))), 450)
    for (const { k, arm, elbow, thigh, knee, ankle } of limbs) {
      const step = k * wave
      let swingArm = -0.105 + 0.027 * breath,
        spread = 0.145 + 0.019 * breath,
        bend = 0.26,
        twist = 0,
        outward = 0
      let stride = 0,
        lift = 0,
        reach = 0.023 * k - offset,
        toe = 0
      if (bike || scooter) {
        swingArm = bike ? 1.23 : 1.08
        bend = bike ? 0.38 : 0.34
        spread = 0
        stride = bike ? 0.11 - k * 0.225 * sin(pedal) : k * 0.255
        lift = bike ? 0.6 + k * 0.225 * cos(pedal) : 0.25
        reach = bike ? 0.045 * k : -0.16 * k
      } else if (moving) {
        swingArm = -(running ? 1.05 : 0.64) * step - (running ? 0.28 : 0.13)
        spread = running ? 0.255 : 0.151
        bend = (running ? 1.42 : 0.562) - 0.19 * step
        stride = (running ? 0.677 : 0.455) * step
        lift = (running ? 0.5 : 0.234) * max(0, k * cycle)
        toe = -0.47 * lift
      } else if (airborne) {
        swingArm = falling ? 0.31 : -0.34 * k
        spread = falling ? 1.18 : 1.7 + 0.65 * k
        bend = 0.44
      } else if (flying) {
        swingArm = glide ? -0.54 : 0.14
        spread = (glide ? 1.46 : 0.96) + 0.069 * breath
        bend = glide ? 0.21 : 0.38
      } else if (sit) {
        swingArm = 1.23
        spread = 0.134
        bend = 0.41
        twist = k * 0.141
      } else if (dancing) {
        reach = 0.093 * k - offset
        stride = 0.16 * step
        lift = 0.12 * max(0, k * cycle)
        swingArm = 0.31 + 0.34 * step
        bend = 0.73 + 0.33 * cycle
        switch (dance) {
          case 12:
            swingArm = 1.2 + 0.4 * wave
            spread = 0.67 - 0.65 * cycle
            outward = -0.44 - 0.51 * cycle
            bend = 0.86
            stride = 0.33 * step
            lift = 0.34 * max(0, -step)
            break
          case 13:
            spread = 1.56 + 1.02 * step
            outward = 0.88
            bend = 0.16
            lift = 0.43 * max(0, k * cycle)
            stride = 0.28 * step
            break
          case 14:
            spread = 0.84 + 0.4 * sin(beat)
            swingArm = 1.12 * step
            bend = 1.28
            reach = k * 0.28 - offset
            lift = 0.52 * max(0, step)
            stride = 0.55 * max(0, step)
            break
          case 1:
            spread = 1.31 + 0.68 * cycle
            outward = 0.93
            break
          case 2:
            spread = 0.38 + 0.27 * step
            stride = 0.41 * step
            lift = 0.39 * max(0, k * cycle)
            swingArm = -0.83 * step
            break
          case 3:
            spread = 2.22 + k * 0.64 * wave
            outward = 0.52 + 0.34 * wave
            break
          case 4:
            spread = 1.5 + 0.32 * cycle
            bend = 0.26
            break
          case 5:
            spread = 1.38 + 1.12 * step
            outward = 0.39
            bend = 0.3
            break
          case 6:
            spread = 0.88 + 0.31 * step
            twist = 0.3 * k
            outward = 0.51
            stride = 0
            break
          case 7:
            spread = 0.35
            stride = 0.45 * max(0, step)
            lift = 0.55 * max(0, step)
            swingArm = -1.04 * step
            bend = 1.17
            break
          case 8:
            spread = 1.34 + 0.23 * Math.sign(step)
            swingArm = 0
            bend = 0.07
            outward = 1.42 * Math.sign(k * cycle)
            break
          case 9:
            spread = 1.98 + 0.25 * sin(beat) + 0.18 * step
            outward = 0.62 + 0.24 * cos(beat)
            swingArm = 0.16
            bend = 0.19
            stride = 0.47 * max(0, step)
            lift = 0.61 * max(0, step)
            reach = 0.12 * k - offset
            break
          case 10: {
            const up = 0.5 + 0.5 * Math.tanh(3 * k * sin(phase / 2))
            spread = 0.38 + up * (1.99 + 0.21 * wave)
            swingArm = 0.58 - up * 0.48
            bend = 1.31 - up * 0.91
            outward = up * (0.33 + 0.32 * cos(beat))
            lift = 0.39 * max(0, k * cycle)
            stride = 0.3 * step
            break
          }
          case 11:
            spread = 0.9 + 0.54 * Math.tanh(4 * step)
            swingArm = 0.72 + 0.32 * sin(beat)
            bend = 1.04 + 0.35 * cycle
            twist = -0.43 * k
            reach = 0.21 * k - offset
            lift = 0.16 * max(0, -step)
            stride = 0.18 * cycle * k
            break
        }
      } else if (action === 'namaste') {
        swingArm = 0.53
        bend = 1.68
        spread = -0.2
        outward = -0.85
      } else if (action === 'handshake' && k === 1) {
        swingArm = 1.04 + 0.12 * sin(t * 10)
        bend = 0.58
        spread = -0.48
      } else if (action === 'portrait') {
        spread = k === 1 ? 2.5 : 0.83
        bend = k === 1 ? 0.36 : 1.8
        swingArm = k === 1 ? 0.25 : -0.55
        outward = k === 1 ? 0.37 : -1.12
        stride = k * 0.16
      } else if ((action === 'highFive' || action === 'bump') && k === 1) {
        swingArm = action === 'highFive' ? 1.77 : 1.28
        bend = action === 'highFive' ? 0.48 : 0.24
        spread = -0.48
      } else if (action === 'wave' && k === 1) {
        spread = 1.82 + 0.093 * swing
        outward = 1.042 + 0.48 * sin(t * 10)
        bend = 0.1
      } else if (action === 'cheer') {
        spread = 2.35 + 0.28 * swing
        outward = 0.48
        bend = 0.21
      } else if (action === 'clap') {
        swingArm = 1.04
        outward = -0.442 - 0.493 * sin(t * 12)
        spread = 0.1
        bend = 0.94
      } else if (action === 'salute' && k === 1) {
        spread = 2.52
        swingArm = -0.86
        outward = 1.15
        bend = -2.02
      }
      if (wet && k === 1) {
        swingArm = 0.24 - lean
        bend = 2.28
        spread = 0.16
        outward = 0.19
        twist = 0
      }
      rotate(arm, swingArm, twist, k * spread)
      rotate(elbow, bend, 0, k * outward)
      // Solve hip and knee against a moving foot target. The ankle counters
      // the chain so the planted sole stays level during weight shifts.
      // Slide the feet forward as the hips lower into a seated position.
      stride = mix(stride, 0.99, seated)
      reach = mix(reach, 0.017 * k, seated)
      const down = hips.position.y - 0.15 - lift * (1 - seated) + drop * seated
      const flex = Math.acos(clamp(Math.hypot(down, stride, reach) / 1.184))
      let hip = flex + Math.atan2(stride, down),
        kneeAngle = -2 * flex,
        side = Math.atan2(reach, down)
      if (airborne) {
        hip = falling ? 0.5 + 0.22 * k : 0.9 + 0.58 * k
        kneeAngle = falling ? -0.75 : -1.18
        toe = -0.43
        side = k * 0.12
      } else if (flying) {
        hip = (glide ? -0.24 : 0.18) + 0.17 * k + 0.06 * breath
        kneeAngle = -0.46 - k * 0.12
        toe = -0.71
        side = k * 0.137
      }
      thigh.rotation.order = 'ZXY'
      if (seated > 0.005 && !airborne && !flying) {
        thigh.rotation.set(hip, 0, side)
        knee.rotation.set(kneeAngle, 0, 0)
        ankle.rotation.set(-hip - kneeAngle, 0, -side)
        continue
      }
      rotate(thigh, hip, 0, side)
      rotate(knee, kneeAngle, 0, 0)
      rotate(ankle, -hip - kneeAngle + toe, 0, -side)
    }
    // Blending between strides can extend a knee below the solved foot target.
    // Lift both hips together just enough to keep the lower sole on the floor.
    if (!airborne && !flying) {
      for (const { thigh, knee } of limbs) {
        const { x, z } = thigh.rotation
        const extension = 0.592 * cos(z) * (cos(x) + cos(x + knee.rotation.x))
        hips.position.y = max(hips.position.y, 0.15 + extension - drop * seated)
      }
    }
    return seated
  }
}
