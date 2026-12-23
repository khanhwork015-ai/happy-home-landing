// Bản điện ảnh cho máy bàn: ảnh 2.5D theo bản đồ chiều sâu, đi xuyên cảnh theo cuộn.
import gsap from 'gsap';
import Lenis from 'lenis';
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';

const vert = `attribute vec2 uv,position;varying vec2 v;void main(){v=uv;gl_Position=vec4(position,0.,1.);}`;
const frag = `precision highp float;varying vec2 v;
uniform sampler2D aT,aZ,bT,bZ,tat;uniform vec2 aS,bS,R,chuot;uniform float t,gio,den,aDen,bDen,aNang,bNang;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec2 phu(vec2 u,vec2 S){float r=R.x/R.y,s=S.x/S.y;vec2 k=r>s?vec2(1.,s/r):vec2(r/s,1.);return .5+(u-.5)*k;}
// day: máy quay tiến tới; điểm gần lớn nhanh hơn điểm xa
vec2 lech(sampler2D Z,vec2 u,vec2 S,float day,out float z){vec2 q=u;z=.5;for(int i=0;i<4;i++){z=texture2D(Z,clamp(q,.002,.998)).r;q=.5+(u-.5)/(1.05+day*(.25+1.1*z))+chuot*(z-.45);}return clamp(q,.002,.998);}
vec3 lay(sampler2D T,vec2 q,float laDen){vec3 c=texture2D(T,q).rgb;if(laDen>.5)c=mix(texture2D(tat,q).rgb,c,den);return c;}
void main(){
  float za,zb;vec2 ua=lech(aZ,phu(v,aS),aS,.05+t*.85,za);vec3 c=lay(aT,ua,aDen);
  float nang=mix(aNang,bNang,t);
  if(t>.001){
    vec2 ub=lech(bZ,phu(v,bS),bS,.05+(1.-t)*.0+(t-1.)*.045,zb);vec3 b=lay(bT,ub,bDen);
    // vật ở gần tan trước, như bước ngang qua nó
    float x=t*1.55-(1.-za)*.55-n(v*vec2(R.x/R.y,1.)*5.)*.28;float m=smoothstep(.0,.38,x);
    c=mix(c,b,m);c+=vec3(1.,.74,.4)*m*(1.-m)*1.1*sin(t*3.1416);
  }
  // nắng xiên
  float r=R.x/R.y;vec2 p=vec2(v.x*r,v.y);float g=p.x*.55+p.y;
  float tian=smoothstep(.42,.8,n(vec2(g*5.5,gio*.05)))*smoothstep(.1,1.1,v.x*.6+v.y*.6);
  c+=vec3(1.,.78,.46)*tian*nang*.16;
  // bụi sáng
  for(int i=0;i<16;i++){float k=float(i);vec2 o=vec2(fract(h(vec2(k,1.))+gio*.006*(.5+h(vec2(k,2.))))*r,fract(h(vec2(k,3.))+gio*.011*(.4+h(vec2(k,4.)))));o+=.02*vec2(sin(gio*.4+k),cos(gio*.3+k))-chuot*6.*h(vec2(k,5.));
    float s=.0016+.0042*h(vec2(k,6.));c+=vec3(1.,.85,.6)*smoothstep(s*2.4,0.,length(p-o))*(.2+.35*nang)*(.6+.4*sin(gio+k*2.));}
  vec2 w=v-.5;c*=1.-dot(w,w)*.55;c+=(h(v*R+fract(gio)*91.)-.5)*.035;
  gl_FragColor=vec4(c,1.);}`;

const NANG = [.7, .5, 1, 1, 0, 0];
const taiHinh = (src, lan = 3) => new Promise((ok, loi) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = loi; i.src = src; })
  .catch((e) => { if (lan < 2) throw e; return new Promise((r) => setTimeout(r, 900)).then(() => taiHinh(src, lan - 1)); });

export default async function dungPhim({ goi, viTri, CUOI, phong, dangChay }) {
  const canvas = document.getElementById('khung'), goc = document.documentElement;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const renderer = new Renderer({ canvas, dpr, alpha: false, antialias: false, powerPreference: 'high-performance' });
  const gl = renderer.gl; if (!gl) throw new Error('Không có WebGL');

  // Mỗi cảnh: ảnh + chiều sâu, nạp dần
  const kho = {};
  const nap = (k, anh, sau) => (kho[k] ??= Promise.all([taiHinh(anh), taiHinh(sau)]).then(([a, z]) => {
    const o = { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR };
    const c = { T: new Texture(gl, { image: a, ...o }), Z: new Texture(gl, { image: z, ...o }), S: [a.naturalWidth, a.naturalHeight] };
    c.T.update(); c.Z.update(); return (san[k] = c);
  }));
  const san = {};
  const canh = (i) => nap(i, `img/d${i + 1}.webp`, `img/z${i + 1}.webp`);
  const buong = (i) => (i === 0 ? canh(5) : nap('p' + i, `img/${phong[i]}-hero.webp`, `img/${phong[i]}-z.webp`));
  const dau = await canh(0);

  const u = { aT: { value: dau.T }, aZ: { value: dau.Z }, bT: { value: dau.T }, bZ: { value: dau.Z }, tat: { value: dau.T }, aS: { value: dau.S }, bS: { value: dau.S }, R: { value: [1, 1] }, chuot: { value: [0, 0] }, t: { value: 0 }, gio: { value: 0 }, den: { value: 0 }, aDen: { value: 0 }, bDen: { value: 0 }, aNang: { value: .7 }, bNang: { value: .7 } };
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program: new Program(gl, { vertex: vert, fragment: frag, uniforms: u, depthTest: false }) });
  let hep = 1;
  const co = () => { canvas.style.width = canvas.style.height = ''; renderer.dpr = dpr * hep; renderer.setSize(innerWidth, canvas.clientHeight || innerHeight * .74); canvas.style.width = canvas.style.height = ''; u.R.value = [gl.canvas.width, gl.canvas.height]; };
  addEventListener('resize', co); co();
  taiHinh('img/d5off.webp').then((i) => { const x = new Texture(gl, { image: i, generateMipmaps: false, minFilter: gl.LINEAR }); u.tat.value = x; });
  (async () => { for (let i = 1; i <= CUOI; i++) await canh(i); for (let i = 1; i < phong.length; i++) await buong(i); })();

  // Cuộn mượt; dừng tay giữa hai cảnh thì tự về cảnh gần nhất
  const lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, autoRaf: false });
  const cuon = (y, cham) => lenis.scrollTo(y, { duration: cham ? 2.8 : 1.9, easing: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), force: true });
  let henVe = 0;
  lenis.on('scroll', () => { goi(); clearTimeout(henVe); henVe = setTimeout(() => {
    if (dangChay() || document.querySelector('dialog[open]')) return;
    const p = viTri(), i = Math.floor(p), f = p - i; if (i >= CUOI || f < .52) return;
    const s = document.querySelectorAll('.canh'); cuon(f < .7 ? s[i].offsetTop + s[i].offsetHeight * .3 : s[i + 1].offsetTop);
  }, 260); });
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.target.closest('input,button,a') && e.key === ' ') return;
    const k = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!k) return; e.preventDefault();
    const s = [...document.querySelectorAll('.canh'), document.getElementById('ghe')], i = Math.round(viTri()); cuon(s[Math.max(0, Math.min(s.length - 1, (scrollY >= s[CUOI + 1].offsetTop - 9 ? CUOI + 1 : i) + k))].offsetTop);
  });

  // Tiêu đề tách từng chữ
  document.querySelectorAll('.canh h1,.canh h2').forEach((el) => { const s = el.textContent; el.setAttribute('aria-label', s); el.innerHTML = s.split(' ').map((w, i) => `<span class="tu" aria-hidden="true"><span style="--k:${i}">${w}</span></span>`).join(' '); });

  // Rê chuột lên tên phòng là đổi cảnh
  const p5 = { cu: 0, moi: 0, t: 1 }, dsp = [...document.querySelectorAll('.ds-phong button')];
  const doiPhong = async (i) => { dsp.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); doiPhong.muon = i; await buong(i); if (doiPhong.muon !== i || p5.moi === i) return; p5.cu = p5.t > .5 ? p5.moi : p5.cu; p5.moi = i; p5.t = 0; gsap.to(p5, { t: 1, duration: 1.1, ease: 'power2.inOut', overwrite: true }); };
  dsp.forEach((b, i) => { b.addEventListener('mouseenter', () => doiPhong(i)); b.addEventListener('focus', () => doiPhong(i)); });

  const chuot = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { chuot.tx = (e.clientX / innerWidth - .5) * -.026; chuot.ty = (e.clientY / innerHeight - .5) * .02; }, { passive: true });
  const den = { v: 0 }; let denBat = false;
  const gan = (chu, i, c) => { u[chu + 'T'].value = c.T; u[chu + 'Z'].value = c.Z; u[chu + 'S'].value = c.S; u[chu + 'Den'].value = i === 4 ? 1 : 0; u[chu + 'Nang'].value = NANG[i]; };
  let cham = 0, truoc = 0, khung = 0;
  function ve(ms) {
    lenis.raf(ms);
    const dt = ms - truoc; truoc = ms;
    if (document.body.classList.contains('o-ghe') && scrollY >= document.getElementById('ghe').offsetTop - 2) return;
    // máy yếu: hạ độ nét trước khi giật
    if (khung++ > 60 && dt < 200) { cham = cham * .96 + dt * .04; if (cham > 27 && hep > .5) { hep = Math.max(.5, hep - .2); cham = 16; khung = 0; co(); } }
    const p = Math.min(viTri(), CUOI), i = Math.floor(p), f = p - i;
    let a = san[i] ?? dau, b = san[Math.min(i + 1, CUOI)] ?? a, t = Math.min(1, Math.max(0, (f - .5) / .48)), ib = Math.min(i + 1, CUOI);
    t = t * t * (3 - 2 * t);
    if (i >= CUOI) { a = (p5.cu ? san['p' + p5.cu] : san[5]) ?? a; b = (p5.moi ? san['p' + p5.moi] : san[5]) ?? a; t = p5.t; }
    gan('a', i, a); gan('b', ib, b); u.t.value = t >= .999 && i < CUOI ? 1 : t;
    const toiDem = p > 3.72 && p < 4.9; if (toiDem !== denBat) { denBat = toiDem; gsap.to(den, toiDem ? { v: 1, duration: 1.5, delay: .55, ease: 'rough({strength:1.2,points:14,taper:"out",randomize:true})', overwrite: true } : { v: 0, duration: .5, overwrite: true }); }
    u.den.value = Math.min(1.05, Math.max(0, den.v)); u.gio.value = ms / 1000;
    chuot.x += (chuot.tx - chuot.x) * .05; chuot.y += (chuot.ty - chuot.y) * .05; u.chuot.value = [chuot.x, chuot.y];
    renderer.render({ scene: mesh });
  }
  const { RoughEase } = await import('gsap/EasePack'); gsap.registerPlugin(RoughEase);
  ve(performance.now());
  const vong = (ms) => { ve(ms); requestAnimationFrame(vong); }; requestAnimationFrame(vong);

  // Mở màn: mặt trời lên sau logo, dải phim mở ra
  const man = document.getElementById('man'), xong = () => { goc.classList.remove('mo-man'); gsap.set('header', { clearProps: 'opacity' }); };
  const tl = gsap.timeline({ onComplete: xong });
  const c0 = document.querySelector('#canh-0 .chu');
  gsap.set(c0, { opacity: 0 });
  tl.fromTo('#man i', { yPercent: 70, opacity: 0, scale: .7 }, { yPercent: 0, opacity: .5, scale: 1.5, duration: 1.7, ease: 'power2.out' })
    .fromTo('#man img', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, .25)
    .to(man, { opacity: 0, duration: .7 }, 1.95)
    .fromTo('#nen', { '--mo': 50 }, { '--mo': 0, duration: 1.5, ease: 'expo.inOut' }, 1.75)
    .add(() => { const s = document.getElementById('canh-0'); s.classList.remove('on'); gsap.set(c0, { clearProps: 'opacity' }); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on'))); }, 2.55)
    .to('header', { opacity: 1, duration: .9 }, 2.7);
  const boQua = () => { if (tl.progress() < 1) tl.timeScale(5); };
  for (const x of ['wheel', 'pointerdown', 'keydown']) addEventListener(x, boQua, { once: true, passive: true });

  return { cuon, khoa: (b) => (b ? lenis.stop() : lenis.start()) };
}
