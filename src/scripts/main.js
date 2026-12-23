const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const goc = document.documentElement, { quan, phong } = JSON.parse($('#du-lieu').textContent);
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const em = (x) => x * x * (3 - 2 * x);
const canh = $$('.canh'), lop = $$('.lop'), ghe = $('#ghe'), CUOI = canh.length - 1;
const itDong = matchMedia('(prefers-reduced-motion:reduce)').matches;
let phim = null; // bản điện ảnh, chỉ có trên máy bàn
goc.classList.add('js');

/* ---------- Ảnh: tải cảnh đầu trước, phần còn lại sau khi trang đã hiện ---------- */
const taiLop = (i) => {
  const p = lop[i]; if (!p || p.dataset.xong) return; p.dataset.xong = 1;
  const s = $('source', p), im = $('img', p);
  if (!s.srcset) s.srcset = s.dataset.srcset;
  if (!im.getAttribute('src')) im.src = im.dataset.src;
  return im.decode().catch(() => {});
};
const taiAnh = (r) => $$('img[data-src]', r).forEach((im) => { im.src = im.dataset.src; delete im.dataset.src; });

// Mạng chập chờn: ảnh lỗi thì tự tải lại một lần
addEventListener('error', (e) => { const im = e.target; if (im.tagName === 'IMG' && im.currentSrc && !im.dataset.lai) { im.dataset.lai = 1; setTimeout(() => { im.src = im.src; }, 1200); } }, true);

/* ---------- Vị trí trong ngày ---------- */
let moc = [];
const doMoc = () => { moc = canh.map((c) => c.offsetTop); moc.push(ghe.offsetTop); };
const viTri = () => {
  const y = scrollY; let i = 0;
  while (i < moc.length - 2 && y >= moc[i + 1]) i++;
  return i + kep((y - moc[i]) / (moc[i + 1] - moc[i]));
};
const mt = $('.mt'), tia = $('.tia'), nutGio = $$('.mat-troi button');
let hienTai = -1, cho = false;
function ve() {
  cho = false;
  const p = viTri(), q = Math.min(p, CUOI);
  // Mặt trời: chưa mọc ở cảnh mở đầu, lên tới "Sáng" rồi đi dần sang "Phòng"
  const x = kep(q - 1, 0, CUOI - 1) / (CUOI - 1), moc0 = em(kep(q)), rong = tia.offsetWidth;
  mt.style.transform = `translate(${x * rong}px,${(1 - moc0) * 9}px) scale(${.35 + .65 * moc0})`;
  mt.style.opacity = .7 + .3 * moc0;
  tia.style.transform = `scaleX(${x})`;
  if (!phim) lop.forEach((l, i) => {
    const a = i === 0 ? 1 : em(kep((q - i + .72) / .5)), an = Math.abs(q - i) >= 1.02 && !(i < q && q - i < 1.02);
    l.style.visibility = an ? 'hidden' : 'visible';
    if (an) return;
    l.style.opacity = a;
    if (!itDong) l.style.transform = `translate3d(0,${(i - q) * 3}%,0) scale(${1.07 + .05 * Math.abs(q - i)})`;
  });
  const i = phim ? Math.floor(p + .22) : Math.round(q);
  const trongKhoang = !phim || p - i < .5 || i >= CUOI;
  canh.forEach((c, k) => c.classList.toggle('on', k === i && trongKhoang));
  document.body.classList.toggle('o-ghe', scrollY > moc[CUOI + 1] - innerHeight * .5);
  const so = kep(i, 0, CUOI);
  if (so !== hienTai) {
    hienTai = so; taiLop(so); taiLop(so + 1);
    nutGio.forEach((b, k) => { b.classList.toggle('nay', k + 1 === so); k + 1 === so ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
  }
}
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
const toi = (i, cham) => {
  const y = i > CUOI ? moc[CUOI + 1] : moc[kep(i, 0, CUOI)];
  phim ? phim.cuon(y, cham) : scrollTo({ top: y, behavior: itDong ? 'instant' : 'smooth' });
};
addEventListener('scroll', goi, { passive: true });
new ResizeObserver(() => { const i = Math.round(viTri()); doMoc(); if (dangChay) scrollTo({ top: moc[i], behavior: 'instant' }); goi(); }).observe(document.body);

/* ---------- Xem nhanh 45 giây ---------- */
const MOI_CANH = 8700, dk = $('#dieu-khien'), dung = $('#dung');
let dangChay = false, tam = false, hen = 0, batDau = 0, conLai = 0, chan = 0;
const henCanh = (ms) => { clearTimeout(hen); batDau = performance.now(); conLai = ms; hen = setTimeout(quaCanh, ms); };
function quaCanh() {
  const i = Math.round(Math.min(viTri(), CUOI));
  if (i >= CUOI) { ketThuc(); toi(CUOI + 1); return; }
  chan = performance.now() + 1800; toi(i + 1, true); if (!tam) henCanh(MOI_CANH);
}
function chay() {
  dangChay = true; tam = false; goc.classList.add('chay'); dk.hidden = false; dung.textContent = 'Tạm dừng';
  chan = performance.now() + 1500; toi(1, true); henCanh(MOI_CANH); dung.focus({ preventScroll: true });
}
function ketThuc() { if (!dangChay) return; dangChay = false; clearTimeout(hen); goc.classList.remove('chay'); dk.hidden = true; }
function tamDung(b) {
  if (!dangChay || b === tam) return; tam = b;
  if (b) { clearTimeout(hen); conLai -= performance.now() - batDau; } else henCanh(Math.max(1200, conLai));
  dung.textContent = b ? 'Chạy tiếp' : 'Tạm dừng';
}
$('#xem-nhanh').onclick = chay; dung.onclick = () => tamDung(!tam); $('#tiep').onclick = quaCanh; $('#thoat').onclick = ketThuc;
// Khách tự cuộn thì trang nhường ngay; chạm vào ảnh thì tạm dừng.
addEventListener('wheel', () => ketThuc(), { passive: true });
addEventListener('touchmove', (e) => { if (!e.target.closest('dialog')) ketThuc(); }, { passive: true });
canh.forEach((c) => c.addEventListener('click', (e) => { if (dangChay && !e.target.closest('button,a')) tamDung(!tam); }));
document.addEventListener('visibilitychange', () => document.hidden && tamDung(true));

/* ---------- Tấm trượt ---------- */
const mo = (id, tuyChon = {}) => {
  const d = document.getElementById(id); if (d.open) return;
  tamDung(true); d.showModal(); history.pushState({ tam: id }, ''); phim?.khoa(true);
  if (id === 'anh') taiAnh(d);
  if (id === 'phong') chonPhong(tuyChon.phong ?? 0);
  if (id === 'nhan') $$('.lua', d).forEach((a) => a.classList.toggle('chon', a.dataset.viec === tuyChon.chuDe));
  $('.than', d).scrollTop = 0;
};
const dong = (d) => { if (d.open) { d.close(); if (history.state?.tam) history.back(); } };
addEventListener('popstate', () => $$('dialog[open]').forEach((d) => d.close()));
$$('dialog').forEach((d) => {
  $('.dong', d).onclick = () => dong(d);
  d.addEventListener('cancel', (e) => { e.preventDefault(); dong(d); });
  d.addEventListener('close', () => phim?.khoa(false));
  d.addEventListener('click', (e) => e.target === d && dong(d));
  // kéo xuống để đóng
  const dau = $('.dau', d); let y0 = null;
  dau.addEventListener('pointerdown', (e) => { if (goc.classList.contains('phim') || e.target.closest('button')) return; y0 = e.clientY; dau.setPointerCapture(e.pointerId); d.style.transition = 'none'; });
  dau.addEventListener('pointermove', (e) => { if (y0 !== null) d.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
  const tha = (e) => { if (y0 === null) return; const k = e.clientY - y0; y0 = null; d.style.transition = d.style.transform = ''; if (k > 110) dong(d); };
  dau.addEventListener('pointerup', tha); dau.addEventListener('pointercancel', tha);
});
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-toi]'), m = e.target.closest('[data-mo]');
  if (t) { ketThuc(); toi(+t.dataset.toi); }
  if (m) mo(m.dataset.mo, { phong: m.dataset.phong && +m.dataset.phong, chuDe: m.dataset.chuDe });
});

/* ---------- Thực đơn ---------- */
{
  const than = $('#menu .than'), nut = $$('#menu .nhom button'), nh = $$('.nh'), tim = $('#tim-mon');
  const sach = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const mon = $$('.nh li').map((li) => [li, sach($('span', li).textContent)]);
  const chon = (i) => nut.forEach((b, k) => { const c = k === i; if (c && b.getAttribute('aria-pressed') !== 'true') b.parentNode.scrollTo({ left: b.offsetLeft - 22, behavior: 'smooth' }); b.setAttribute('aria-pressed', c); });
  let khoa = 0;
  nut.forEach((b, i) => b.onclick = () => { if (tim.value) { tim.value = ''; loc(); } chon(i); khoa = performance.now() + 700; than.scrollTo({ top: nh[i].offsetTop - than.offsetTop, behavior: itDong ? 'instant' : 'smooth' }); });
  than.addEventListener('scroll', () => { if (performance.now() < khoa) return; let i = 0; nh.forEach((s, k) => { if (s.offsetTop - than.offsetTop <= than.scrollTop + 60) i = k; }); chon(i); }, { passive: true });
  function loc() {
    const q = sach(tim.value.trim()); let co = 0;
    mon.forEach(([li, t]) => { const h = t.includes(q); li.hidden = !h; co += h; });
    nh.forEach((s) => s.hidden = !$('li:not([hidden])', s)); $('#khong-thay').hidden = co > 0;
  }
  tim.oninput = loc;
}

/* ---------- Phòng ---------- */
const chonPhong = (i) => {
  $$('#phong .nhom button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $$('.ph').forEach((a, k) => { a.hidden = k !== i; if (k === i) { taiAnh(a); $('.dai', a).scrollLeft = 0; } });
};
$$('#phong .nhom button').forEach((b, i) => b.onclick = () => chonPhong(i));
$$('.ph').forEach((a) => {
  const dai = $('.dai', a), n = dai.children.length, dem = $('.dem', a);
  const o = () => Math.round(dai.scrollLeft / (dai.children[1].offsetLeft - dai.children[0].offsetLeft));
  const lat = (k) => { const i = (o() + k + n) % n; dai.scrollTo({ left: dai.children[i].offsetLeft - dai.children[0].offsetLeft, behavior: itDong ? 'instant' : 'smooth' }); };
  dai.addEventListener('scroll', () => dem.textContent = `${o() + 1} / ${n}`, { passive: true });
  $$('[data-lat]', a).forEach((b) => b.onclick = () => lat(+b.dataset.lat));
  dai.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); lat(k); } };
});

/* ---------- Thông tin theo ngày giờ ---------- */
{
  const nay = Date.now(), het = (s) => nay >= Date.parse(s);
  const gio = +new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' }).format(nay);
  $('#trang-thai').textContent = !het(quan.moBanThu) ? 'Mở bán thử từ Thứ Bảy 26/12'
    : gio >= quan.gioMo && gio < quan.gioDong ? 'Đang mở cửa đến 22:00' : 'Mở cửa lại lúc 06:00';
  if (het(quan.demNhac.het)) $('#ve-nhac').hidden = true;
  if (het(quan.uuDai.het)) $('#ve-uu-dai').hidden = true;
  if (het(quan.menuHetHan)) $('#gia-ghi-chu').textContent = 'Giá đang được cập nhật cho năm mới, bạn nhắn quán để hỏi giá mới nhất nhé.';
}
{
  const b = $('#chu-lon'), dat = (c) => { goc.classList.toggle('chu-lon', c); b.setAttribute('aria-pressed', c); b.textContent = c ? 'Chữ thường' : 'Chữ lớn'; };
  dat(goc.classList.contains('chu-lon'));
  b.onclick = () => { const c = !goc.classList.contains('chu-lon'); dat(c); try { localStorage.chuLon = c ? '1' : '0'; } catch {} requestAnimationFrame(() => { doMoc(); toi(CUOI + 1); }); };
}

/* ---------- Khởi động ---------- */
history.scrollRestoration = 'manual';
doMoc(); lop[0].dataset.xong = 1; ve();
if (goc.classList.contains('phim')) {
  import('./cinema.js').then((m) => m.default({ toi, goi, viTri, CUOI, lop, taiLop, phong, ketThuc, dangChay: () => dangChay }))
    .then((x) => { phim = x; doMoc(); ve(); })
    .catch((e) => { console.error(e); goc.classList.remove('phim', 'mo-man'); doMoc(); ve(); });
}
const nap = async () => { for (let i = 1; i <= CUOI; i++) await taiLop(i); };
document.readyState === 'complete' ? nap() : addEventListener('load', nap);
