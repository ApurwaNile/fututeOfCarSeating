import './style.css'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

var S = {sponsor: "Magna Seating India", college: "MIT Academy of Engineering", project: "Car Seat Comfort Survey", dept: "Add department", year: "Add year", course: "Add course", guide: {n: "Firoz Siddiqui", r: "Sr. Manager · Innovations, ID & IPR", img: ""}, team: [{n: "Sanskruti Lasankar", r: "Admin", img: ""}, {n: "Sakshi Munde", r: "Admin", img: ""}, {n: "Janhavi Kadavkar", r: "Admin", img: ""}, {n: "Swara Vaskar", r: "Admin", img: ""}]}
var $ = function (i) { return document.getElementById(i) }
var rm = matchMedia("(prefers-reduced-motion:reduce)").matches
function ini(n) { return n.split(" ").map(function (w) { return w[0] }).join("").slice(0, 2) }
function P(p, g) { return '<figure class="p' + (g ? ' g' : '') + '" data-c><div class="ph">' + (p.img ? '<img src="' + p.img + '" alt="' + p.n + '">' : '<span>' + ini(p.n) + '</span>') + '</div><figcaption><b>' + p.n + '</b><small>' + p.r + '</small></figcaption></figure>' }
var mqs = '<span>Comfort <em>✦</em> Posture <em>✦</em> Safety <em>✦</em> Adjustability <em>✦</em> Affordability <em>✦</em> Indian roads <em>✦</em></span>'
var ld = document.getElementById('ld')
var pc = document.getElementById('pc')

$("sp").textContent = S.sponsor
$("ft").textContent = "© " + S.college + " · Guided by " + S.sponsor + " · Student project"
var info = document.getElementById('info')
info.innerHTML = [["College", S.college], ["Sponsored project", S.project], ["Company", S.sponsor], ["Department", S.dept], ["Year", S.year], ["Course", S.course]].map(function (x, i) { return '<div class="row" data-c><i>0' + (i + 1) + '</i><small>' + x[0] + '</small><b>' + x[1] + '</b></div>' }).join("")
var guide = document.getElementById('guide')
guide.innerHTML = P(S.guide, 1)
var tm = document.getElementById('tm')
tm.innerHTML = S.team.map(function (p) { return P(p) }).join("")
var mq = document.getElementById('mq')
mq.innerHTML = mqs + mqs
var stm = document.getElementById('stm')
stm.innerHTML = stm.textContent.split(" ").map(function (w) { return "<span>" + w + "</span>" }).join(" ")

var A = { e: 0 }, LG = [], heatFn = null
var LD = [["Leather cover", "Top-grain leather with red stitching: the surface you touch.", "#f4f1ea"], ["Heat & massage layer", "Heating wires, pressure sensors and four massage motors.", "#e10600"], ["Foam cushion", "Moulded foam that shapes comfort and support.", "#d9d2bd"], ["Steel frame", "Rails, recliner brackets and backrest tube: the safety structure.", "#8a8a8a"]]
function sync() { $("pl").value = A.e * 100 }
var lg = document.getElementById('lg')
lg.innerHTML = LD.map(function (d) { return '<button data-c><b><i style="background:' + d[2] + '"></i>' + d[0] + '</b><span>' + d[1] + '</span></button>' }).join("")
document.querySelectorAll("#lg button").forEach(function (b, i) { b.addEventListener("click", function () { if (LG[i]) { LG[i].visible = !LG[i].visible; b.classList.toggle("off") } }) })
var pl = document.getElementById('pl')
pl.addEventListener("input", function () { if (window.gsap) gsap.killTweensOf(A) })
var hb = document.getElementById('hb')
hb.addEventListener("click", function () { if (heatFn) heatFn() })

addEventListener("load", function () {
  var cr = $("cr"), cd = $("cd"), mx = 0, my = 0
  if (!window.gsap) { if (ld) ld.remove(); return }
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })

  var qx = gsap.quickTo(cr, "x", { duration: .5, ease: "power3" })
  var qy = gsap.quickTo(cr, "y", { duration: .5, ease: "power3" })
  var dx = gsap.quickTo(cd, "x", { duration: .1 })
  var dy = gsap.quickTo(cd, "y", { duration: .1 })

  addEventListener("pointermove", function (e) {
    qx(e.clientX); qy(e.clientY)
    dx(e.clientX); dy(e.clientY)
    mx = e.clientX / innerWidth * 2 - 1
    my = e.clientY / innerHeight * 2 - 1
  })

  document.querySelectorAll("a, [data-c]").forEach(function (el) {
    el.addEventListener("pointerenter", function () { gsap.to(cr, { scale: 2.4, duration: .3 }) })
    el.addEventListener("pointerleave", function () { gsap.to(cr, { scale: 1, duration: .3 }) })
  })

  document.querySelectorAll("[data-m]").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect()
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .3, duration: .3 })
    })
  })

  /* 3D car (built from shapes, no model file needed) */
  var anch = [], H = document.querySelector(".hero"), R, sc, cam, drive, car, wheels = [], spin = { v: 0 }, sx = 14, px = 0, ok = false
  function bx (w, h, d, m, x, y, z) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o }
  function ex (s, d, b) { var g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 24 }); g.translate(0, 0, -d / 2); return g }

  try {
    R = new THREE.WebGLRenderer({ canvas: $("cv"), alpha: true, antialias: true })
    R.setPixelRatio(Math.min(devicePixelRatio, 2))
    R.toneMapping = THREE.ACESFilmicToneMapping
    R.toneMappingExposure = 1.1
    R.outputEncoding = THREE.sRGBEncoding
    sc = new THREE.Scene()
    cam = new THREE.PerspectiveCamera(35, 1, .1, 100)
    var pm = new THREE.PMREMGenerator(R), es = new THREE.Scene()
    es.background = new THREE.Color(0x0a0a0a)
    [[0, 6, 0, 10, .2, 10], [-7, 2, 0, .3, 4, 10], [7, 2, 0, .3, 4, 10], [0, 2, -7, 10, 4, .3]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(p[3], p[4], p[5]), new THREE.MeshBasicMaterial({ color: 0xffffff }))
      m.position.set(p[0], p[1], p[2])
      es.add(m)
    })
    sc.environment = pm.fromScene(es).texture
    var d = new THREE.DirectionalLight(0xffffff, 1.1)
    d.position.set(3, 6, 4)
    sc.add(d)
    var rl = new THREE.PointLight(0xe10600, 2, 14)
    rl.position.set(-4, 2, -3)
    sc.add(rl)
    var red = new THREE.MeshPhysicalMaterial({ color: 0xe10600, metalness: .5, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })
    var blk = new THREE.MeshStandardMaterial({ color: 0x050505, metalness: .8, roughness: .15 })
    var tire = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: .9 })
    var chr = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: .2 })
    car = new THREE.Group()
    var gls = blk.clone()
    mt = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, metalness: 1, roughness: .35 })
    tm2 = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: .9, side: THREE.DoubleSide })
    lm = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2 })
    sl = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2 })
    seatM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: .4, roughness: .5, emissive: 0x1c1c1c })
    lumM = new THREE.MeshStandardMaterial({ color: 0xe10600, emissive: 0xe10600, emissiveIntensity: .4 })
    gls.transparent = red.transparent = true
    chr.side = THREE.DoubleSide
    var b = new THREE.Shape()
    b.moveTo(-2.2, .3)
    b.lineTo(2.1, .3)
    b.quadraticCurveTo(2.35, .35, 2.35, .65)
    b.quadraticCurveTo(2.3, .88, 1.7, .93)
    b.lineTo(.8, 1)
    b.lineTo(-1.3, 1)
    b.quadraticCurveTo(-2.3, 1, -2.3, .65)
    b.lineTo(-2.2, .3)
    var c = new THREE.Shape()
    c.moveTo(-1.4, .98)
    c.quadraticCurveTo(-1, 1.6, -.2, 1.58)
    c.quadraticCurveTo(.5, 1.55, .95, .98)
    c.lineTo(-1.4, .98)
    var bgeo = ex(b, 1.5, .15)
    cgeo = ex(c, 1.1, .12)
    car.add(new THREE.Mesh(bgeo, red), new THREE.Mesh(cgeo, gls), new THREE.LineSegments(new THREE.EdgesGeometry(bgeo, 25), lm), new THREE.LineSegments(new THREE.EdgesGeometry(cgeo, 25), lm))
    var wh = new THREE.MeshBasicMaterial({ color: 0xffffff })
    car.add(bx(.45, .05, 1.7, red, -2.2, 1.17, 0), bx(.06, .2, .06, blk, -2, 1.05, .6), bx(.06, .2, .06, blk, -2, 1.05, -.6), bx(.08, .1, .45, wh, 2.47, .7, .55), bx(.08, .1, .45, wh, 2.47, .7, -.55), bx(.06, .09, 1.3, new THREE.MeshBasicMaterial({ color: 0xff2a2a }), -2.47, .74, 0), bx(.06, .2, .8, blk, 2.5, .5, 0), bx(.12, .12, .24, red, .78, 1.06, 1.04), bx(.12, .12, .24, red, .78, 1.06, -1.04))
    /* opening door (near side) */
    var door = new THREE.Group()
    door.position.set(.85, 0, .95)
    var dp = bx(1.55, .62, .06, red, -.78, .66, 0)
    dp.add(new THREE.LineSegments(new THREE.EdgesGeometry(dp.geometry), lm))
    door.add(dp, bx(.22, .04, .06, chr, -1.2, .86, .04))
    car.add(door)
    /* mechanicals: springs, arms, engine, driveshaft, exhaust */
    [[1.4, .68], [1.4, -.68], [-1.4, .68], [-1.4, -.68]].forEach(function (q) {
      var pt = []
      for (var i = 0; i <= 60; i++) {
        var a = i / 60 * Math.PI * 10
        pt.push(new THREE.Vector3(Math.cos(a) * .07, i / 60 * .4, Math.sin(a) * .07))
      }
      var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 120, .012, 6), chr)
      m.position.set(q[0], .5, q[1])
      car.add(m, bx(.05, .4, .05, mt, q[0], .7, q[1]), bx(.05, .04, .4, mt, q[0], .42, q[1] * 1.3))
    })
    var en = new THREE.Group()
    en.position.set(1.55, .5, 0)
    en.add(bx(.85, .4, .8, mt, 0, 0, 0), bx(.8, .05, .76, lumM, 0, .23, 0))
    [-.3, -.1, .1, .3].forEach(function (z) {
      var cy = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .2, 16), chr)
      cy.position.set(0, .3, z)
      en.add(cy)
    })
    car.add(en)
    var sh = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 12), mt)
    sh.rotation.z = Math.PI / 2
    sh.position.set(-.3, .42, 0)
    car.add(sh)
    [.5, -.5].forEach(function (z) {
      var e2 = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .6, 16), chr)
      e2.rotation.z = Math.PI / 2
      e2.position.set(-2.55, .4, z)
      car.add(e2)
    })
    /* wheels: tyre, rim lips, brake disc, red caliper */
    [[1.4, .98], [1.4, -.98], [-1.4, .98], [-1.4, -.98]].forEach(function (q) {
      var g = new THREE.Group(), w = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .34, 40, 1, true), tm2), r = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .34, 32, 1, true), chr), d = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .05, 32), mt)
      t.rotation.x = r.rotation.x = d.rotation.x = Math.PI / 2
      w.add(t, r, d)
      [.17, -.17].forEach(function (z) {
        var rg = new THREE.Mesh(new THREE.RingGeometry(.31, .44, 40), tm2)
        rg.position.z = z
        var tr = new THREE.Mesh(new THREE.TorusGeometry(.31, .03, 8, 40), chr)
        tr.position.z = z
        w.add(rg, tr)
      })
      for (var i = 0; i < 5; i++) {
        var s = bx(.05, .58, .05, chr, 0, 0, .17)
        s.rotation.z = i * Math.PI / 5
        w.add(s)
      }
      g.add(w, bx(.16, .22, .14, red, .2, 0, 0))
      g.position.set(q[0], .44, q[1])
      car.add(g)
      wheels.push(w)
    })
    /* seat + cockpit (hidden until X-ray) */
    var seat = new THREE.Group()
    seat.position.set(-.35, .5, .38)
    car.add(seat)
    function part(w, h, d, m, x, y, z, pp) { var o = bx(w, h, d, m, x, y, z); o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), sl)); pp.add(o); return o }
    var cush = part(.62, .14, .56, seatM, 0, .15, 0, seat), back = new THREE.Group()
    back.position.set(-.3, .22, 0)
    back.rotation.z = .2
    seat.add(back)
    var bk = part(.14, .72, .56, seatM, 0, .36, 0, back), head = part(.12, .24, .32, seatM, 0, .86, 0, back), lum = part(.06, .22, .42, lumM, .1, .3, 0, back), thg = part(.3, .06, .5, lumM, .12, .24, 0, seat)
    var sw = new THREE.Mesh(new THREE.TorusGeometry(.17, .02, 12, 32), chr)
    sw.position.set(.55, 1.02, .38)
    sw.rotation.y = Math.PI / 2
    car.add(sw, bx(.3, .18, 1.3, seatM, .78, .88, 0))
    function an(o, x, y, z) { var a = new THREE.Object3D(); a.position.set(x, y, z); o.add(a); return a }
    anch = [an(door, -1.2, .86, .12), an(head, 0, .05, .17), an(lum, .04, 0, .22), an(cush, 0, .07, .3), an(thg, .12, 0, .26)]
    var cv2 = document.createElement("canvas")
    cv2.width = cv2.height = 128
    var cx = cv2.getContext("2d"), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, "rgba(225,6,0, .6)")
    gr.addColorStop(1, "rgba(225,6,0, 0)")
    cx.fillStyle = gr
    cx.fillRect(0, 0, 128, 128)
    var glow = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    glow.rotation.x = -Math.PI / 2
    glow.position.y = .02
    drive = new THREE.Group()
    drive.add(car, glow)
    sc.add(drive)
    ok = true
  } catch (e) { console.error(e) }

  var P = { k: 0, d: 0, x: 0, z: 0 }, spinA = 0, bz = 8, TAU = Math.PI * 2, V = ok ? new THREE.Vector3() : null, tgs = [], TAGS = [["d", "l", "Q19 · Entry & exit", "Door access", "3.2/5", "avg. entry difficulty"], ["s", "l", "Q15 · Seat fit", "Headrest", "31%", "neck-fit problems"], ["s", "r", "Q11-12 · Discomfort", "Lumbar support", "52%", "lower-back discomfort"], ["s", "l", "Q13 · Onset", "Cushion", "48 min", "avg. time to discomfort"], ["s", "r", "Q15 · Seat fit", "Thigh support", "27%", "thigh-support problems"] ]
  function rs() { if (!ok) return; var w = H.clientWidth, h = H.clientHeight, a = w / h; R.setSize(w, h, false); cam.aspect = a; bz = Math.max(8, 9.2 / a); sx = bz * .43 * a + 4.5; cam.updateProjectionMatrix() }
  if (ok) {
    TAGS.forEach(function (t, i) {
      var el = document.createElement("div")
      el.className = "tg " + t[0] + " " + t[1]
      el.innerHTML = '<i class="dot"></i><div class="bx"><small>' + t[2] + '</small><b>' + t[3] + '</b> <u>' + t[4] + '</u><span>' + t[5] + '</span></div>'
      $("tags").appendChild(el)
      tgs.push({ el: el, a: anch[i] })
    })
    rs()
    addEventListener("resize", function () { rs(); ScrollTrigger.refresh() })
    drive.position.x = rm ? 0 : -sx
    gsap.ticker.add(function (t, dt) {
      wheels.forEach(function (w) { w.rotation.z -= (drive.position.x - px) / .44 })
      px = drive.position.x
      spinA += spin.v * (1 - P.k) * dt / 1000
      var a = ((spinA % TAU) + TAU) % TAU
      if (a > Math.PI) a -= TAU
      car.rotation.y = a * (1 - P.k)
      door.rotation.y = P.d * .85
      var op = 1 - .88 * P.x
      red.opacity = op
      red.depthWrite = op > .99
      gls.opacity = Math.max(.12, op)
      gls.depthWrite = op > .99
      lm.opacity = .2 + .5 * P.x
      sl.opacity = .2 + .8 * P.x
      lumM.emissiveIntensity = .4 + .8 * P.x
      var e = P.z, m = 1 - .75 * e, as = cam.aspect, f = as < 1 ? 1 + (1 / as - 1) * .45 : 1, bxp = mx * .8 * m, byp = 1.3 - my * .4 * m
      cam.position.set(bxp + ((-.3 + 2.7 * f) - bxp) * e, byp + ((.95 + .5 * f) - byp) * e, bz + ((.3 + 2.1 * f) - bz) * e)
      cam.lookAt(-.3 * e, .8 + .15 * e, .3 * e)
      cam.updateMatrixWorld()
      var W = H.clientWidth, Hh = H.clientHeight
      tgs.forEach(function (g) { g.a.getWorldPosition(V); V.project(cam); g.el.style.transform = "translate(" + ((V.x * .5 + .5) * W) + "px," + ((-V.y * .5 + .5) * Hh) + "px)"; g.el.style.visibility = V.z > 1 ? "hidden" : "visible" })
      R.render(sc, cam)
    })
  }

  /* streaks */
  for (var i = 0; i < 8; i++) {
    var l = document.createElement("div")
    l.className = "sl"
    l.style.top = (18 + Math.random() * 62) + "%"
    l.style.width = (20 + Math.random() * 30) + "vw"
    H.appendChild(l)
  }

  /* scroll story: rotate, open door, X-ray, zoom to seat, labels */
  var sT = gsap.timeline({ scrollTrigger: { trigger: H, start: "top top", end: "+=420%", pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } })
  sT.to(P, { k: 1, duration: 2, ease: "power2.inOut" }, 0)
    .to(".hc", { opacity: .15, scale: .92, duration: 2 }, 0)
    .to(".hmw", { opacity: 0, duration: 1 }, 0)
    .to(P, { d: 1, duration: 2, ease: "power2.inOut" }, 2)
    .to(".tg.d", { opacity: 1, duration: .6 }, 3.2)
    .to(P, { x: 1, duration: 1.6, ease: "power1.inOut" }, 4)
    .fromTo("#scan", { top: "8%", opacity: 1 }, { top: "92%", opacity: 0, duration: 1.6, ease: "none" }, 4)
    .to(P, { z: 1, duration: 2.4, ease: "power2.inOut" }, 4.8)
    .to("#hud", { opacity: 1, duration: .6 }, 5.2)
    .to(".tg.s", { opacity: 1, duration: .7, stagger: .9 }, 6.4)
    .to({}, { duration: 1.2 })

  /* standalone seat: exploded layers + heatmap */
  if (window.THREE) {
    try {
      var sv = $("cv2"), RS = new THREE.WebGLRenderer({ canvas: sv, alpha: true, antialias: true }), SS = new THREE.Scene(), CS = new THREE.PerspectiveCamera(30, 1, .1, 60), root = new THREE.Group(), vis2 = false, drag = false, lx = 0, ly = 0, ry = -.8, rx = .12, motors = [], heat = 0, zS = 6.6, OFF = [[.55, 1], [.28, .5], [0, 0], [-.3, -.7]]
      RS.setPixelRatio(Math.min(devicePixelRatio, 2))
      RS.toneMapping = THREE.ACESFilmicToneMapping
      RS.toneMappingExposure = 1.1
      RS.outputEncoding = THREE.sRGBEncoding
      SS.add(root)
      var pmS = new THREE.PMREMGenerator(RS), esS = new THREE.Scene()
      esS.background = new THREE.Color(0x0a0a0a)
      [[0, 6, 0, 10, .2, 10], [-7, 2, 0, .3, 4, 10], [7, 2, 0, .3, 4, 10], [0, 2, -7, 10, 4, 3]].forEach(function (q) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(q[3], q[4], q[5]), new THREE.MeshBasicMaterial({ color: 0xffffff }))
        m.position.set(q[0], q[1], q[2])
        esS.add(m)
      })
      SS.environment = pmS.fromScene(esS).texture
      var dl = new THREE.DirectionalLight(0xffffff, 1)
      dl.position.set(3, 6, 4)
      SS.add(dl)
      var rl2 = new THREE.PointLight(0xe10600, 2, 14)
      rl2.position.set(-3, 2, -3)
      SS.add(rl2)
      function rr(w, d, r) { var s = new THREE.Shape(), x = -d / 2, y = -w / 2; s.moveTo(x + r, y); s.lineTo(x + d - r, y); s.quadraticCurveTo(x + d, y, x + d, y + r); s.lineTo(x + d, y + w - r); s.quadraticCurveTo(x + d, y + w, x + d - r, y + w); s.lineTo(x + r, y + w); s.quadraticCurveTo(x, y + w, x, y + w - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
      function sb(w, d, h, r, bv, bk) { var g = new THREE.ExtrudeGeometry(rr(w - 2 * bv, d - 2 * bv, r), { depth: h, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -h / 2); g.rotateX(-Math.PI / 2); if (bk) g.rotateZ(Math.PI / 2); return g }
      function tex(part, hv) { var cn = document.createElement("canvas"); cn.width = cn.height = 256; var x = cn.getContext("2d"); x.fillStyle = "#161616"; x.fillRect(0, 0, 256, 256); if (!hv) { x.strokeStyle = "#e10600"; x.lineWidth = 3; x.beginPath(); x.moveTo(20, 20); for (var i = 0; i < 8; i++) { var y = 20 + i * 30; x.lineTo(i % 2 ? 20 : 236, y); if (i < 7) x.lineTo(i % 2 ? 20 : 236, y + 30) } x.stroke(); x.fillStyle = "#fff"; for (var u = 32; u < 256; u += 64) for (var v = 32; v < 256; v += 64) x.fillRect(u - 2, v - 2, 4, 4) } else { x.globalCompositeOperation = "lighter"; (part ? [[90, 80, 60, .7], [90, 176, 60, .7], [160, 128, 75, .9], [215, 128, 55, .5]] : [[80, 90, 58, .95], [80, 166, 58, .95], [175, 70, 50, .5], [175, 186, 50, .5], [140, 128, 42, .35]]).forEach(function (q) { var g = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); g.addColorStop(0, "rgba(255, 235, 220, " + q[3] + ")"); g.addColorStop(.4, "rgba(225, 6, 0, " + q[3] * .9 + ")"); g.addColorStop(1, "rgba(225, 6, 0, 0)") }); x.fillStyle = g; x.fillRect(0, 0, 256, 256) } var t = new THREE.CanvasTexture(cn); t.encoding = THREE.sRGBEncoding; return t }
      var T = [tex(0, 0), tex(0, 1), tex(1, 0), tex(1, 1)], lea = new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: .45, clearcoat: .4, clearcoatRoughness: .4 }), stM = new THREE.MeshStandardMaterial({ color: 0xe10600, roughness: .5 }), fo = new THREE.MeshStandardMaterial({ color: 0xd9d2bd, roughness: .95 }), steel = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 1, roughness: .3 }), dk = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: .6, roughness: .4 })
      function mk() { var g = new THREE.Group(), b = new THREE.Group(); b.position.set(-.42, .06, 0); b.rotation.z = .2; g.add(b); g.b = b; root.add(g); return g }
      var G = [mk(), mk(), mk(), mk()]
      /* 0 leather */
      var m1 = new THREE.Mesh(sb(.92, .84, .1, .12, .03), lea); m1.position.y = .1; G[0].add(m1)
      var m2 = new THREE.Mesh(sb(.88, .98, .1, .12, .03), lea); m2.position.x = .1; G[0].b.add(m2)
      [-.2, .2].forEach(function (z) { G[0].add(bx(.7, .012, .012, stM, 0, .188, z)); G[0].b.add(bx(.012, .8, .012, stM, .188, 0, z)) })
      /* 1 heat + massage + sensors */
      var pc = new THREE.PlaneGeometry(.8, .74); pc.rotateX(-Math.PI / 2)
      var pb = new THREE.PlaneGeometry(.74, .86); pb.rotateY(Math.PI / 2)
      function pm(t) { return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .7, roughness: .9, side: THREE.DoubleSide }) }
      var sC = new THREE.Mesh(pc, pm(T[0])), sB = new THREE.Mesh(pb, pm(T[2])); sC.position.y = .09; sB.position.x = .09; G[1].add(sC); G[1].b.add(sB)
      [[.2, .2], [.2, -.2], [-.2, .2], [-.2, -.2]].forEach(function (q) { var mo = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .04, 16), dk); mo.rotation.z = Math.PI / 2; mo.position.set(.11, q[0], q[1]); G[1].b.add(mo); motors.push(mo) })
      /* 2 foam */
      G[2].add(new THREE.Mesh(sb(.86, .78, .12, .12, .03), fo), bx(.7, .08, .1, fo, 0, .08, .4), bx(.7, .08, .1, fo, 0, .08, -.4))
      G[2].b.add(new THREE.Mesh(sb(.82, .92, .12, .12, .03), fo), bx(.1, .8, .1, fo, .07, 0, .4), bx(.1, .8, .1, fo, .07, 0, -.4))
      /* 3 steel frame */
      [.36, -.36].forEach(function (z) { G[3].add(bx(.9, .04, .04, steel, 0, -.12, z)) })
      [-.3, 0, .3].forEach(function (x) { G[3].add(bx(.04, .04, .78, steel, x, -.12, 0)) })
      zp = []; for (var k = 0; k <= 10; k++) zp.push(new THREE.Vector3(-.32 + k * .064, -.1, k % 2 ? .3 : -.3))
      G[3].add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zp), 100, .012, 6), steel))
      [.3, -.3].forEach(function (z) { var hc = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .06, 20), steel); hc.rotation.x = Math.PI / 2; hc.position.set(-.42, .06, z * 1.33); G[3].add(bx(1, .04, .05, steel, .05, -.3, z), bx(.04, .18, .05, steel, .35, -.21, z), bx(.04, .18, .05, steel, -.25, -.21, z), hc) })
      G[3].b.add(bx(.05, .84, .05, steel, -.1, 0, .36), bx(.05, .84, .05, steel, -.1, 0, -.36), bx(.05, .05, .78, steel, -.1, .42, 0), bx(.03, .3, .6, steel, -.1, 0, 0))
      LG = G
      heatFn = function () { heat = 1 - heat; [ [sC, 0], [sB, 2] ].forEach(function (q) { var m = q[0].material; m.map = m.emissiveMap = T[q[1] + heat]; m.needsUpdate = true }); hb.textContent = "Heatmap: " + (heat ? "on" : "off"); if (heat) { G[1].visible = true; document.querySelectorAll("#lg button")[1].classList.remove("off"); gsap.to(A, { e: Math.max(A.e, .8), duration: 1.4, ease: "power3.inOut", onUpdate: sync }) } }
      function rsS() { var w = sv.clientWidth, h = sv.clientHeight; if (!w || !h) return; RS.setSize(w, h, false); CS.aspect = w / h; zS = Math.max(6.6, 4.9 / CS.aspect); CS.updateProjectionMatrix() }
      rsS(); addEventListener("resize", rsS)
      sv.addEventListener("pointerdown", function (e) { drag = true; lx = e.clientX; ly = e.clientY; sv.setPointerCapture(e.pointerId) })
      sv.addEventListener("pointermove", function (e) { if (!drag) return; ry += (e.clientX - lx) * .008; rx = Math.max(-.5, Math.min(.5, rx + (e.clientY - ly) * .005)); lx = e.clientX; ly = e.clientY })
      ["pointerup", "pointercancel"].forEach(function (n) { sv.addEventListener(n, function () { drag = false }) })
      new IntersectionObserver(function (en) { vis2 = en[0].isIntersecting; if (vis2) rsS() }, { rootMargin: "100px" }).observe(sv)
      gsap.ticker.add(function (t, dt) { if (!vis2) return; if (!drag && !rm) ry += dt * .0003; G.forEach(function (g, i) { g.position.set(OFF[i][0] * A.e, OFF[i][1] * A.e, 0) }); motors.forEach(function (m, i) { m.scale.setScalar(1 + .18 * Math.sin(t * 6 + i)) }); CS.position.set(0, 1.5, zS); CS.lookAt(0, .5, 0); RS.render(SS, CS) })
      var enterAnatomy = function () { if (!rm) gsap.to(A, { e: .85, duration: 2.4, ease: "power3.inOut", delay: .4, onUpdate: sync }) }
ScrollTrigger.create({ trigger: "#anatomy", start: "top 55%", once: true, onEnter: enterAnatomy })
    } catch (e) { console.error(e) }
  }

  /* intro */
  if (rm) { if (ld) ld.remove(); return }
  var tl = gsap.timeline({ delay: .1 }), o = { v: 0 }
  tl.to(o, { v: 100, duration: 1.1, ease: "power2.inOut", onUpdate: function () { pc.textContent = Math.round(o.v) } })
    .to("#ld", { yPercent: -100, duration: .9, ease: "expo.inOut" }).set("#ld", { display: "none" })
    .from(".sc", { y: 50, opacity: 0, duration: 1.1, ease: "expo.out" }, "-=.4")
    .from(".big", { opacity: 0, scale: 1.18, duration: 1.5, ease: "expo.out" }, "<")
    .addLabel("go", "-=.8")
    .from(".sl", { x: "110vw", opacity: .9 }, { x: "-60vw", duration: .7, stagger: .05, ease: "power1.in" }, "go")
    .from(".hm", { opacity: 0, y: 20, stagger: .12, duration: .8 }, "go+=1.5")
  if (ok) {
    tl.to(drive.position, { x: 0, duration: 2.4, ease: "expo.out" }, "go")
      .fromTo(cam, { fov: 48 }, { fov: 35, duration: 2.6, ease: "expo.out", onUpdate: function () { cam.updateProjectionMatrix() } }, "go")
      .to(car.rotation, { z: -.05, duration: .35, ease: "power2.out" }, "go+=1.2")
      .to(car.rotation, { z: 0, duration: 1.4, ease: "elastic.out(1, .4)" })
      .to(spin, { v: .7, duration: 2.5, ease: "power2.in" }, "go+=2")
  }

  /* scroll reveals */
  gsap.fromTo("#stm span", { opacity: .15 }, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: "#stm", start: "top 80%", end: "bottom 45%", scrub: true } })
  gsap.utils.toArray(".row, .p, .kick, .lbl").forEach(function (e) { gsap.from(e, { y: 50, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: e, start: "top 92%" } }) })
  gsap.from(".big2", { yPercent: 30, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".big2", start: "top 95%" } })
})