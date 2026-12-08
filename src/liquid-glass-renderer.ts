export type GlassStroke = readonly [fromX: number, fromY: number, toX: number, toY: number]
export type InkPointer = { x: number; y: number; dx: number; dy: number; strength: number }
type InkRect = readonly [left: number, bottom: number, right: number, top: number]
const brushCount = 6

const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`

const common = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
`

const transport = `
uniform sampler2D field;
uniform vec2 cell, metric;
uniform float dt, radius;
uniform int paths;
uniform vec4 strokes[${brushCount}];
void main() {
  vec2 old = texture(field, uv).xy;
  vec2 back = uv - old / metric * dt * .34;
  vec2 edgeX = vec2(cell.x, 0.0), edgeY = vec2(0.0, cell.y);
  vec2 neighbors = (texture(field, back + edgeX).xy + texture(field, back - edgeX).xy
                   + texture(field, back + edgeY).xy + texture(field, back - edgeY).xy) * .25;
  vec2 flow = mix(texture(field, back).xy, neighbors, .32) * exp(-2.35 * dt);
  float pulse = 0.0;
  for (int i = 0; i < ${brushCount}; ++i) {
    if (i >= paths) break;
    vec2 delta = (strokes[i].zw - strokes[i].xy) * metric;
    vec2 aim = uv * metric - strokes[i].xy * metric;
    float along = clamp(dot(aim, delta) / max(dot(delta, delta), .000001), 0.0, 1.0);
    vec2 offset = aim - along * delta;
    float gap = length(offset) / radius;
    float brush = exp(-2.1 * gap * gap) * (1.0 - smoothstep(.87, 1.5, gap));
    vec2 force = 9.4 * delta;
    force /= max(1.0, length(force) * 1.7);
    flow += force * brush;
    pulse += min(.55, length(force) * 1.75) * brush;
  }
  result = vec4(clamp(flow, -.95, .95), min(pulse, .85), 0.0);
}`

const measure = `
uniform sampler2D field;
uniform vec2 cell;
void main() {
  vec2 dx = vec2(cell.x, 0.0), dy = vec2(0.0, cell.y);
  float div = texture(field, uv + dx).x - texture(field, uv - dx).x
            + texture(field, uv + dy).y - texture(field, uv - dy).y;
  result = vec4(div * .5, 0.0, 0.0, 0.0);
}`

const relax = `
uniform sampler2D pressure, divergence;
uniform vec2 cell;
void main() {
  vec2 dx = vec2(cell.x, 0.0), dy = vec2(0.0, cell.y);
  float sum = texture(pressure, uv - dx).r + texture(pressure, uv + dx).r
            + texture(pressure, uv - dy).r + texture(pressure, uv + dy).r;
  result = vec4((sum - texture(divergence, uv).r) * .247, 0.0, 0.0, 0.0);
}`

const release = `
uniform sampler2D pressure, field;
uniform vec2 cell;
void main() {
  vec2 dx = vec2(cell.x, 0.0), dy = vec2(0.0, cell.y);
  vec2 grad = vec2(texture(pressure, uv + dx).r - texture(pressure, uv - dx).r,
                   texture(pressure, uv + dy).r - texture(pressure, uv - dy).r);
  vec3 fluid = texture(field, uv).xyz;
  result = vec4(fluid.xy - grad * .50, fluid.z, 0.0);
}`

// Store the stretched glass separately from instantaneous flow: a curved swipe leaves a wake.
const remember = `
uniform sampler2D glass, field;
uniform vec2 cell, metric;
uniform float dt;
void main() {
  vec3 velocity = texture(field, uv).xyz;
  vec2 back = uv - velocity.xy / metric * dt * .20;
  vec2 dx = vec2(cell.x, 0.0), dy = vec2(0.0, cell.y);
  vec4 center = texture(glass, back);
  vec4 around = (texture(glass, back + dx) + texture(glass, back - dx)
               + texture(glass, back + dy) + texture(glass, back - dy)) * .25;
  vec2 stretch = mix(center.xy, around.xy, min(dt * 3.2, .15)) * exp(-dt / 17.0);
  stretch += velocity.xy * dt * 1.85;
  float spring = (around.z - center.z) * 92.0 - center.z * 3.8;
  float momentum = (center.w + spring * dt + velocity.z * .39) * exp(-dt * 5.7);
  float ridge = center.z + momentum * dt;
  result = vec4(clamp(stretch, -.145, .145), clamp(ridge, -.14, .14), momentum);
}`

const polish = `
uniform sampler2D glass;
uniform vec2 direction;
void main() {
  result = texture(glass, uv) * .40
         + (texture(glass, uv - direction * 1.45) + texture(glass, uv + direction * 1.45)) * .30;
}`

const optics = `
uniform sampler2D art, wake, ink;
uniform vec2 metric, pixel;
uniform float time;
uniform vec2 inkPixel, inkPoint, inkDirection;
uniform vec4 inkBounds;
uniform float inkReady, inkPulse, inkFade;
uniform float glassCalm, touch;
uniform vec2 pointer;

// Value noise / fbm drive the glass relief. This is the reference lab's model:
// a procedural liquid surface, not the fluid wake itself.
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x),
             mix(hash21(i + vec2(0., 1.)), hash21(i + 1.), f.x), f.y);
}
float fbm(vec2 p) { return vnoise(p) * .57 + vnoise(p * 2.03 + 2.8) * .28 + vnoise(p * 4.01 + 6.1) * .15; }

// Local influence: the pointer only disturbs the glass under and around it.
float proximity(vec2 at) {
  vec2 d = (at - pointer) * vec2(metric.x, 1.);
  return exp(-dot(d, d) / .014);
}

// A wide gust that sweeps across the frame on a loop.
vec3 windAt(vec2 at) {
  float aspect = metric.x;
  vec2 p = (at - .5) * vec2(aspect, 1.);
  float center = mix(-.45, aspect + .45, fract(time * .23));
  float travel = p.x + aspect * .5 - center;
  float envelope = exp(-travel * travel / .16);
  float amplitude = .065 + .04 * sin(time * 1.7);
  float wave = sin(p.x * 10. - p.y * 3.2 - time * 3.);
  return vec3(wave * amplitude * envelope,
              cos(p.x * 10. - p.y * 3.2 - time * 3.) * envelope,
              envelope);
}

float heightAt(vec2 at) {
  vec2 p = (at - .5) * vec2(metric.x, 1.) * .58;
  vec3 glass = texture(wake, at).xyz;
  float t = time * .10;
  float near = proximity(at);
  p -= glass.xy * 1.4 * near;
  vec2 q = vec2(fbm(p * 1.8 + vec2(t * .22, 0.)), fbm(p * 1.8 + vec2(5.2, -t * .18)));
  float angle = .65 * sin(length(p) * 3. - t * .4);
  p = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * p;
  vec2 w = p * 1.65 + (q - .5) * 2.8;
  float waves = sin(w.x * 2.8 + sin(w.y * 3.5 + t) * 1.7 - t * .8);
  float folds = pow(.5 + .5 * waves, 4.);
  float island = sin(w.y * 2.5 + w.x * 1.2 + t * .5);
  float body = folds * smoothstep(-.62, -.12, island);
  return body * .10 + fbm(w * 1.3 + vec2(t * .12, -t * .09)) * .03 + glass.z * .38 * near + windAt(at).x * .18;
}

void main() {
  float h = heightAt(uv);
  float e = max(2.5 * pixel.y, .006);
  float hL = heightAt(uv - vec2(e, 0.)), hR = heightAt(uv + vec2(e, 0.));
  float hB = heightAt(uv - vec2(0., e)), hT = heightAt(uv + vec2(0., e));
  vec2 g = vec2(hR - hL, hT - hB) / (2. * e);
  g.x /= metric.x;
  vec3 normal = normalize(vec3(-g * .48, 1.));
  float slope = length(g);
  float glassMask = smoothstep(.025, .25, h);

  // Moving the pointer leans on refraction and shine, which is what makes the
  // facets flare up while dragging.
  float nearPoint = proximity(uv);
  float refraction = .42 + .52 * touch * nearPoint;
  float dispersion = .50 + .34 * touch * nearPoint;
  float shine = .65 + .55 * touch * nearPoint;

  vec2 offset = normal.xy * (.015 + refraction * .135) * (h + .28);
  float spread = dispersion * .21;
  vec3 scene;
  scene.r = texture(art, clamp(uv + offset * (1. + spread), .001, .999)).r;
  scene.g = texture(art, clamp(uv + offset, .001, .999)).g;
  scene.b = texture(art, clamp(uv + offset * (1. - spread), .001, .999)).b;

  // Three highlights stacked the way the reference does it: a broad facet
  // stripe, a tight mirror glint, and small glints on the crests.
  float stripeAngle = dot(normal, normalize(vec3(-.4, .7, .3)));
  float stripeWidth = .055 + fwidth(stripeAngle) * 1.25;
  float stripe = exp(-pow(stripeAngle / stripeWidth, 2.));
  float sharp = pow(max(dot(reflect(normalize(vec3(.6, -.4, -1.)), normal), vec3(0., 0., 1.)), 0.), 32.);
  float crest = smoothstep(.15, .5, h) * (1. - smoothstep(.5, 2.5, slope));
  float crestGlint = pow(max(dot(normal, normalize(vec3(-.25, .45, 1.))), 0.), 18.) * crest;
  float gleam = (stripe * .8 + sharp * 1.25 + crestGlint * .9) * shine * glassMask;
  scene += gleam * vec3(.94, .98, 1.);

  float fresnel = pow(1. - max(normal.z, 0.), 3.);
  vec3 reflection = vec3(.10, .13, .17) + vec3(.16, .19, .22) * smoothstep(-.4, .8, normal.y);
  scene = mix(scene, reflection, fresnel * .10 * glassMask);

  float rim = smoothstep(2.6, 7., slope) * dispersion * .16;
  vec3 prism = .5 + .5 * cos(vec3(0., 2.094, 4.188) + h * 25. + normal.x * 7.);
  vec3 residual = texture(wake, uv).xyz;
  float moving = clamp(length(residual.xy) * 2. + abs(residual.z) * 6., 0., 1.);
  scene += prism * rim * (1. + moving) * (.06 + .94 * nearPoint);
  scene += prism * crestGlint * dispersion * .10;
  scene *= 1. - .14 * length((uv - .5) * vec2(1., .8));

  if (inkReady > .5 && all(greaterThan(uv, inkBounds.xy)) && all(lessThan(uv, inkBounds.zw))) {
    vec2 around = (uv - inkPoint) / inkPixel;
    float brush = (1. - smoothstep(19., 88., length(around))) * inkPulse;
    vec2 side = vec2(-inkDirection.y, inkDirection.x);
    float ripple = sin(dot(around, side) * .090 - time * 7.);
    vec2 drag = (inkDirection * (5. + 2.3 * ripple) + vec2(0., 2.9)) * brush;
    vec2 afterflow = residual.xy / (metric * inkPixel) * .115;
    vec2 offsetInk = clamp(drag + afterflow + vec2(0., residual.z * 19.), -8.5, 8.5);
    float tint = clamp(brush * .94 + moving * 3.1, 0., 1.);
    vec2 chroma = (inkDirection * .70 + vec2(.65, .38)) * inkPixel * (2.6 * tint);
    vec2 position = uv - offsetInk * inkPixel;
    vec4 green = texture(ink, position);
    vec4 red = texture(ink, position - chroma);
    vec4 blue = texture(ink, position + chroma);
    float coverage = max(green.a, max(red.a, blue.a)) * inkFade;
    vec3 lettering = vec3(red.r * red.a, green.g * green.a, blue.b * blue.a) * inkFade;
    scene = scene * (1. - coverage) + lettering;
  }
  result = vec4(clamp(scene, 0., 1.), 1.);
}`

type Target = { texture: WebGLTexture; framebuffer: WebGLFramebuffer }
type Fields = {
  width: number
  height: number
  flow: [Target, Target]
  pressure: [Target, Target]
  div: Target
  memory: [Target, Target]
  scratch: Target
  finish: Target
}

export function createLiquidGlassRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power",
  })
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null
  const surfaceTexture = gl.createTexture()
  const typeTexture = gl.createTexture()
  if (!surfaceTexture || !typeTexture) {
    gl.deleteTexture(surfaceTexture)
    gl.deleteTexture(typeTexture)
    return null
  }
  const programs: WebGLProgram[] = []
  let fields: Fields | null = null

  function stage(body: string) {
    const ctx = gl!
    const program = ctx.createProgram()
    if (!program) throw new Error("Unable to create glass stage")
    programs.push(program)
    const add = (kind: number, code: string) => {
      const shader = ctx.createShader(kind)
      if (!shader) throw new Error("Unable to create glass shader")
      ctx.shaderSource(shader, code)
      ctx.compileShader(shader)
      const ok = ctx.getShaderParameter(shader, ctx.COMPILE_STATUS)
      const log = ok ? "" : (ctx.getShaderInfoLog(shader) ?? "")
      if (ok) ctx.attachShader(program, shader)
      ctx.deleteShader(shader)
      if (!ok) throw new Error(`Unable to compile glass shader: ${log}`)
    }
    add(ctx.VERTEX_SHADER, vertex)
    add(ctx.FRAGMENT_SHADER, common + body)
    ctx.linkProgram(program)
    if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) throw new Error("Unable to link glass shader")
    const slots = new Map<string, WebGLUniformLocation | null>()
    const slot = (name: string) => {
      if (!slots.has(name)) slots.set(name, ctx.getUniformLocation(program, name))
      return slots.get(name) ?? null
    }
    return {
      use: () => ctx.useProgram(program),
      scalar: (name: string, v: number) => ctx.uniform1f(slot(name), v),
      index: (name: string, v: number) => ctx.uniform1i(slot(name), v),
      pair: (name: string, a: number, b: number) => ctx.uniform2f(slot(name), a, b),
      array: (name: string, v: Float32Array) => ctx.uniform4fv(slot(name), v),
      sample: (name: string, texture: WebGLTexture | null, unit: number) => {
        ctx.activeTexture(ctx.TEXTURE0 + unit)
        ctx.bindTexture(ctx.TEXTURE_2D, texture)
        ctx.uniform1i(slot(name), unit)
      },
    }
  }
  const stages = (() => {
    try {
      return [stage(transport), stage(measure), stage(relax), stage(release), stage(remember), stage(polish), stage(optics)] as const
    } catch {
      for (const program of programs) gl.deleteProgram(program)
      gl.deleteTexture(surfaceTexture)
      gl.deleteTexture(typeTexture)
      return null
    }
  })()
  if (!stages) return null
  const [move, div, jacobi, solve, store, blur, display] = stages
  const configure = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const disposeTarget = (target: Target) => {
    gl.deleteTexture(target.texture)
    gl.deleteFramebuffer(target.framebuffer)
  }
  const disposeField = () => {
    if (!fields) return
    for (const target of [...fields.flow, ...fields.pressure, ...fields.memory, fields.div, fields.scratch, fields.finish]) disposeTarget(target)
    fields = null
  }
  const configureFields = (width: number, height: number) => {
    if (fields?.width === width && fields.height === height) return true
    disposeField()
    const made: Target[] = []
    const make = () => {
      const texture = gl.createTexture(), framebuffer = gl.createFramebuffer()
      if (!texture || !framebuffer) {
        gl.deleteTexture(texture)
        gl.deleteFramebuffer(framebuffer)
        throw new Error("Unable to allocate glass field")
      }
      made.push({ texture, framebuffer })
      gl.bindTexture(gl.TEXTURE_2D, texture)
      configure()
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("Glass field unavailable")
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      return { texture, framebuffer }
    }
    try {
      fields = { width, height, flow: [make(), make()], pressure: [make(), make()], div: make(),
        memory: [make(), make()], scratch: make(), finish: make() }
      return true
    } catch {
      made.forEach(disposeTarget)
      return false
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
  }

  const packed = new Float32Array(4 * brushCount)
  const typeRegion = new Float32Array([0, 0, 1, 1])
  let typeX = 1, typeY = 1
  let hasInk = false
  let inkFade = 1
  let calm = 0
  let touch = 0
  const draw = (target: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  let lastStrokeTime = -1e3

  const step = (f: Fields, dt: number, strokes: readonly GlassStroke[], aspect: number) => {
    const cellX = 1 / f.width, cellY = 1 / f.height
    gl.viewport(0, 0, f.width, f.height)
    packed.fill(0)
    const count = Math.min(brushCount, strokes.length)
    for (let i = 0; i < count; i++) packed.set(strokes[i], i * 4)
    move.use()
    move.sample("field", f.flow[0].texture, 0)
    move.pair("cell", cellX, cellY)
    move.pair("metric", aspect, 1)
    move.scalar("dt", dt)
    move.scalar("radius", aspect < .85 ? .088 : .111)
    move.index("paths", count)
    move.array("strokes[0]", packed)
    draw(f.flow[1])

    div.use()
    div.sample("field", f.flow[1].texture, 0)
    div.pair("cell", cellX, cellY)
    draw(f.div)

    jacobi.use()
    jacobi.pair("cell", cellX, cellY)
    jacobi.sample("divergence", f.div.texture, 1)
    for (let i = 0; i < (aspect < .85 ? 5 : 8); i++) {
      jacobi.sample("pressure", f.pressure[0].texture, 0)
      draw(f.pressure[1])
      f.pressure.reverse()
    }

    solve.use()
    solve.sample("field", f.flow[1].texture, 0)
    solve.sample("pressure", f.pressure[0].texture, 1)
    solve.pair("cell", cellX, cellY)
    draw(f.flow[0])

    store.use()
    store.sample("glass", f.memory[0].texture, 0)
    store.sample("field", f.flow[0].texture, 1)
    store.pair("cell", cellX, cellY)
    store.pair("metric", aspect, 1)
    store.scalar("dt", dt)
    draw(f.memory[1])
    f.memory.reverse()

    blur.use()
    blur.sample("glass", f.memory[0].texture, 0)
    blur.pair("direction", cellX, 0)
    draw(f.scratch)
    blur.sample("glass", f.scratch.texture, 0)
    blur.pair("direction", 0, cellY)
    draw(f.finish)
  }

  return {
    setArt(art: HTMLCanvasElement) {
      canvas.width = art.width
      canvas.height = art.height
      const aspect = art.width / art.height
      const short = aspect < .85 ? 115 : 168
      if (!configureFields(Math.min(360, Math.round(short * Math.max(1, aspect))), Math.min(360, Math.round(short * Math.max(1, 1 / aspect))))) return false
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, surfaceTexture)
      configure()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      return gl.getError() === gl.NO_ERROR
    },
    refreshArt(art: HTMLCanvasElement) {
      // Same geometry, new pixels: used while the backdrop is still animating.
      if (canvas.width !== art.width || canvas.height !== art.height) return this.setArt(art)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, surfaceTexture)
      configure()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      return gl.getError() === gl.NO_ERROR
    },
    setInkFade(value: number) {
      inkFade = Math.max(0, Math.min(1, value))
    },
    setCalm(value: number) {
      calm = Math.max(0, Math.min(1, value))
    },
    setTouch(value: number) {
      touch = Math.max(0, Math.min(1, value))
    },
    setInk(art: HTMLCanvasElement | null, region?: InkRect, viewportWidth = 1, viewportHeight = 1) {
      hasInk = false
      if (!art || !region) return false
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, typeTexture)
      configure()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      typeRegion.set(region)
      typeX = 1 / viewportWidth
      typeY = 1 / viewportHeight
      hasInk = gl.getError() === gl.NO_ERROR
      return hasInk
    },
    paint(seconds: number, dt: number, strokes: readonly GlassStroke[], inkPointer?: InkPointer) {
      if (!fields) return
      const aspect = canvas.width / canvas.height
      if (strokes.length) lastStrokeTime = seconds
      if (seconds - lastStrokeTime < 36) step(fields, Math.min(.04, dt), strokes, aspect)
      gl.viewport(0, 0, canvas.width, canvas.height)
      display.use()
      display.sample("art", surfaceTexture, 0)
      display.sample("wake", fields.finish.texture, 1)
      display.sample("ink", hasInk ? typeTexture : surfaceTexture, 2)
      display.pair("metric", aspect, 1)
      display.pair("pixel", 1 / canvas.width, 1 / canvas.height)
      display.scalar("time", seconds)
      display.scalar("inkReady", hasInk ? 1 : 0)
      display.pair("pointer", inkPointer?.x ?? .5, inkPointer?.y ?? .5)
      display.scalar("inkFade", inkFade)
      display.scalar("glassCalm", calm)
      display.scalar("touch", touch)
      display.pair("pointer", inkPointer?.x ?? .5, inkPointer?.y ?? .5)
      if (hasInk) {
        display.pair("inkPixel", typeX, typeY)
        display.pair("inkPoint", inkPointer?.x ?? .5, inkPointer?.y ?? .5)
        display.pair("inkDirection", inkPointer?.dx ?? 1, inkPointer?.dy ?? 0)
        display.scalar("inkPulse", inkPointer?.strength ?? 0)
        display.array("inkBounds", typeRegion)
      }
      draw(null)
    },
    dispose() {
      disposeField()
      gl.deleteTexture(surfaceTexture)
      gl.deleteTexture(typeTexture)
      for (const program of programs) gl.deleteProgram(program)
    },
  }
}
