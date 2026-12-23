const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let cuonMuot = null; // Lenis, chỉ có trên máy bàn
const goc = document.documentElement, { quan, canh: CANH } = JSON.parse($('#du-lieu').textContent);
const itDong = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NHIP = 3000; // mỗi cảnh 3 giây
const bam = (ds, i) => ds.forEach((b, k) => b.setAttribute('aria-pressed', k === i));

/* ---------- Ảnh: chỉ tải khi sắp thấy, lỗi thì thử lại ---------- */
const tai = (p) => { $$('[data-srcset]', p).forEach((s) => { s.srcset = s.dataset.srcset; delete s.dataset.srcset; }); const im = $('img', p); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im.decode().catch(() => {}); };
const nhin = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { tai(e.target); nhin.unobserve(e.target); } }), { rootMargin: '700px 1600px' });
$$('picture').forEach((p) => p.closest('.phim') || nhin.observe(p));
addEventListener('error', (e) => { const im = e.target; if (im.tagName === 'IMG' && im.currentSrc && !im.dataset.lai) { im.dataset.lai = 1; setTimeout(() => { im.src = im.getAttribute('src'); }, 1200); } }, true);
const khiThay = (el, f, tl = .45) => new IntersectionObserver(([e]) => f(e.isIntersecting), { threshold: tl }).observe(el);

/* ---------- Mở đầu: sáu cảnh, mỗi cảnh một tiêu đề và một kiểu chuyển ---------- */
let chonNhom = () => {};
{
  const s = $('#mo-dau'), c = $$('.phim .c'), nut = $$('.gio button'), h = $('#tieu-de'), chu = $('#loi'), di = $('#nut-canh'), dung = $('#dung-phim'); let nay = 0, muon = 0;
  const viet = (i) => {
    const [tua, ta, nhan, dich] = CANH[i];
    h.setAttribute('aria-label', tua);
    h.innerHTML = '<span class="dong-tua">' + tua.split(' ').map((w, k) => `<span class="tu" aria-hidden="true"><span style="--k:${k}">${w}</span></span>`).join(' ') + '</span>';
    chu.textContent = ta; di.textContent = nhan; di.href = '#' + dich;
    chu.classList.remove('moi-vao'); void chu.offsetWidth; chu.classList.add('moi-vao');
  };
  const toi = async (i) => {
    if (i === nay) return; muon = i; await tai(c[i]); if (muon !== i) return;
    c.forEach((x, k) => { x.classList.toggle('cu', k === nay); x.classList.toggle('on', k === i); });
    nay = i; viet(i); bam(nut, i); nut.forEach((b, k) => b.classList.toggle('qua', k < i));
    tai(c[(i + 1) % c.length]);
  };
  nut.forEach((b, i) => { b.onclick = () => toi(i); $('i', b).addEventListener('animationend', () => toi((i + 1) % c.length)); });
  di.addEventListener('click', () => { const n = CANH[nay][4]; if (n !== undefined) chonNhom(n); });
  dung.onclick = () => { const d = s.classList.toggle('dung'); dung.textContent = d ? 'Chạy tiếp' : 'Dừng hình'; };
  if (itDong) dung.hidden = true;
  khiThay(s, (t) => s.classList.toggle('khuat', !t), .3);
  addEventListener('load', () => tai(c[1]));
}

/* ---------- Nhóm tự chạy: dừng hẳn khi khách chạm vào ---------- */
const tuChay = (el, buoc) => {
  let hen = 0, thay = false, het = itDong;
  const chay = () => { clearInterval(hen); if (thay && !het) hen = setInterval(buoc, NHIP); };
  khiThay(el, (t) => { thay = t; chay(); }, .5);
  for (const x of ['pointerdown', 'keydown', 'mouseenter']) el.addEventListener(x, () => { het = true; chay(); }, { passive: true });
};

/* ---------- Phần chạy ngang ----------
   Máy bàn: khung ghim lại, cuộn dọc đẩy dải hình sang ngang. Điện thoại, tablet: vuốt ngang như bình thường. */
const ngang = matchMedia('(min-width:1024px)'), kep = (x) => Math.min(1, Math.max(0, x)), em = (x) => x * x * (3 - 2 * x);
const vong = $('#khong-gian'), goiY = $('#goi-y'), dai = $('#dai-anh'), nutGy = $$('[data-gy]');
const ray = $('.ray', vong), hinh = $$('.khung', ray), vach = $('.vach i', vong), rayGy = $('.ray', goiY), N = nutGy.length;
let quang = 0, viTriHinh = [];
const ghimGy = () => ngang.matches && !itDong && !goiY.classList.contains('dai'); // màn quá thấp thì phần gợi ý không ghim
const doDac = () => {
  if (!ngang.matches || itDong) { vong.style.height = goiY.style.height = ray.style.transform = rayGy.style.transform = ''; hinh.forEach((k) => k.firstElementChild.style.transform = ''); return; }
  quang = ray.scrollWidth - innerWidth; vong.style.height = `${quang * .85 + innerHeight}px`; 
  goiY.classList.remove('dai'); goiY.classList.toggle('dai', rayGy.offsetTop + Math.max(...[...rayGy.children].map((a) => Math.max(...[...a.children].map((x) => x.offsetHeight)))) + 16 > innerHeight);
  goiY.style.height = ghimGy() ? `${(N - 1) * 75 + 100}vh` : ''; if (!ghimGy()) rayGy.style.transform = '';
  viTriHinh = hinh.map((k) => k.parentNode.offsetLeft + k.offsetWidth / 2);
};
const tienDo = (el) => { const r = el.getBoundingClientRect(); return kep(-r.top / (r.height - innerHeight)); };
const chayNgang = () => {
  if (itDong) return;
  if (ngang.matches) {
    const a = vong.getBoundingClientRect();
    if (a.top < innerHeight && a.bottom > 0) {
      const x = tienDo(vong) * quang; ray.style.transform = `translate3d(${-x}px,0,0)`; vach.style.transform = `scaleX(${tienDo(vong)})`;
      hinh.forEach((k, i) => { const d = (viTriHinh[i] - x) / innerWidth - .5; if (Math.abs(d) < 1.2) k.firstElementChild.style.transform = `translate3d(${d * -7}%,0,0)`; });
    }
    const b = goiY.getBoundingClientRect();
    if (ghimGy() && b.top < innerHeight && b.bottom > 0) {
      // mỗi gợi ý đứng yên một nhịp rồi mới trượt sang
      const p = tienDo(goiY) * (N - 1), n = Math.floor(p), x = n + em(kep((p - n - .25) / .5));
      rayGy.style.transform = `translate3d(${-x * 100}%,0,0)`; bam(nutGy, Math.round(x));
    }
  }
  const c = dai.getBoundingClientRect();
  if (c.top < innerHeight && c.bottom > 0) { const p = (innerHeight - c.top) / (innerHeight + c.height); $$('.day', dai).forEach((d, i) => { const w = d.scrollWidth - innerWidth; d.style.transform = `translate3d(${-w * (i ? 1 - p : p)}px,0,0)`; }); }
};
new ResizeObserver(() => { doDac(); chayNgang(); }).observe(document.body);
ngang.addEventListener('change', doDac); addEventListener('resize', () => { doDac(); chayNgang(); });
addEventListener('scroll', () => requestAnimationFrame(chayNgang), { passive: true });
let gyNay = 0;
rayGy.addEventListener('scroll', () => { if (ghimGy()) return; const i = Math.round(rayGy.scrollLeft / rayGy.children[0].offsetWidth); if (i === gyNay) return; gyNay = i; bam(nutGy, i); const b = nutGy[i]; b.parentNode.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); }, { passive: true });
// điện thoại: tự lật từng hình, chạm vào là thôi
tuChay(ray, () => { if (ngang.matches) return; const o = [...ray.children].filter((x) => x.offsetWidth), i = o.findIndex((x) => x.offsetLeft - o[0].offsetLeft >= ray.scrollLeft - 8); const t = o[(i + 1) % o.length]; ray.scrollTo({ left: t.offsetLeft - o[0].offsetLeft, behavior: 'smooth' }); });
const toiGy = (i) => {
  if (ghimGy()) { const y = goiY.offsetTop + (goiY.offsetHeight - innerHeight) * i / (N - 1); cuonMuot ? cuonMuot.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: 'smooth' }); }
  else rayGy.scrollTo({ left: rayGy.children[i].offsetLeft - rayGy.children[0].offsetLeft, behavior: itDong ? 'instant' : 'smooth' });
};
nutGy.forEach((b, i) => b.onclick = () => toiGy(i));
rayGy.addEventListener('focusin', (e) => { const i = [...rayGy.children].findIndex((a) => a.contains(e.target)); if (ghimGy() && nutGy[i].getAttribute('aria-pressed') !== 'true') { $('.ghim', goiY).scrollLeft = 0; toiGy(i); } });

/* ---------- Đêm nhạc: trời tối theo tay cuộn, hình nhà tới giữa màn hình thì tối hẳn và lên đèn ---------- */
{
  const s = $('#dem-nhac'), nha = $('.nha', s), ct = $('#cong-tac'); let sang = null, tay = null;
  const den = (b) => { if (b === sang) return; sang = b; s.classList.toggle('sang-den', b); ct.setAttribute('aria-pressed', b); ct.textContent = b ? 'Tắt đèn' : 'Bật đèn'; };
  const ve = () => {
    const r = s.getBoundingClientRect(); if (r.top > innerHeight * 1.2) { s.style.setProperty('--toi', 0); s.classList.remove('dem'); tay = null; den(false); return; }
    const n = nha.getBoundingClientRect(), giua = n.top + n.height / 2, xa = giua - r.top + innerHeight / 2; // quãng đường từ lúc ló ra tới giữa màn
    const p = kep(1 - (giua - innerHeight / 2) / xa), t = itDong ? 1 : em(kep((p - .3) / .64));
    s.style.setProperty('--toi', t.toFixed(3)); s.classList.toggle('dem', t > .28);
    if (t < .7) tay = null; // cuộn ngược lên trời sáng lại, đèn tự tắt
    den(tay ?? (t >= .985 || (sang && t > .8)));
  };
  ct.onclick = () => { tay = !sang; den(tay); };
  addEventListener('scroll', () => requestAnimationFrame(ve), { passive: true }); addEventListener('resize', ve); addEventListener('load', ve); ve();
}

/* ---------- Thực đơn ---------- */
{
  const nut = $$('#thuc-don .nhom button'), nh = $$('[data-nh]'), tim = $('#tim-mon'); let i = 0;
  const sach = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const mon = $$('.bang li').map((li) => [li, sach($('span', li).textContent)]);
  const ve = () => {
    const q = sach(tim.value.trim()); let co = 0;
    mon.forEach(([li, t]) => { li.hidden = q && !t.includes(q); co += !li.hidden; });
    nh.forEach((u, k) => { u.hidden = q ? !$('li:not([hidden])', u) : k !== i; });
    bam(nut, q ? -1 : i); $('#khong-thay').hidden = co > 0;
  };
  chonNhom = (k) => { i = k; tim.value = ''; ve(); };
  nut.forEach((b, k) => b.onclick = () => { chonNhom(k); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
  tim.oninput = ve;
}

/* ---------- Phòng: từ trên cao bước vào từng góc ---------- */
{
  const nut = $$('[data-chon]'), ph = $$('.ph');
  nut.forEach((b, i) => b.onclick = () => { bam(nut, i); ph.forEach((a, k) => a.hidden = k !== i); });
  ph.forEach((a) => {
    const h = $$('.hinh', a), goc = $$('.goc button', a), cham = $('.cham', a); let i = 0;
    const vao = async (k) => { i = k; await tai(h[k]); if (i !== k) return; h.forEach((x, j) => x.classList.toggle('on', j === k)); bam(goc, k); cham?.classList.toggle('an', k > 0); };
    $$('[data-goc]', a).forEach((b) => b.onclick = () => vao(+b.dataset.goc));
    tuChay(a, () => vao((i + 1) % h.length));
  });
}

/* ---------- Hộp thoại ---------- */
const mo = (id, viec) => {
  const d = document.getElementById(id); if (d.open) return; ngung();
  d.showModal(); history.pushState({ hop: id }, ''); cuonMuot?.stop();
  if (viec !== undefined) $$('[data-viec]', d).forEach((a) => { const c = a.dataset.viec === viec; a.classList.toggle('vang', c); a.classList.toggle('xanh', !c); });
};
const dong = (d) => { if (d.open) { d.close(); if (history.state?.hop) history.back(); } };
addEventListener('popstate', () => $$('dialog[open]').forEach((d) => d.close()));
$$('dialog').forEach((d) => {
  $('.dong', d).onclick = () => dong(d);
  d.addEventListener('cancel', (e) => { e.preventDefault(); dong(d); });
  d.addEventListener('close', () => cuonMuot?.start());
  d.addEventListener('click', (e) => e.target === d && dong(d));
});
document.addEventListener('click', (e) => { const n = e.target.closest('[data-nhan]'), m = e.target.closest('[data-mo]'); if (n) { const c = n.closest('dialog'); if (c) { c.close(); history.replaceState(null, ''); } mo('nhan', n.dataset.nhan); } if (m) mo(m.dataset.mo); });

/* ---------- Tự xem cả trang: 3 giây mỗi phần ---------- */
let hen = 0, hen2 = 0, chang = 0, dangXem = false, tam = false;
const CHANG = ['gioi-thieu', 'khong-gian', 'dem-nhac', 'thuc-don', 'goi-y', 'phong', 'hoi', 'ghe'].map((i) => document.getElementById(i)), tx = $('#tu-xem');
const den = (el) => (cuonMuot ? cuonMuot.scrollTo(el, { offset: -76, duration: 1.1 }) : el.scrollIntoView({ behavior: itDong ? 'instant' : 'smooth' }));
const tiep = () => {
  clearTimeout(hen); if (chang >= CHANG.length) return ngung();
  const el = CHANG[chang++]; den(el); let cho = NHIP + 900;
  // phần chạy ngang: tự đi hết dải hình
  if (cuonMuot && el.classList.contains('ngang') && el.offsetHeight > innerHeight * 1.5) { cho = 8200; hen2 = setTimeout(() => dangXem && !tam && cuonMuot.scrollTo(el.offsetTop + el.offsetHeight - innerHeight, { duration: 6.4, easing: (t) => t }), 1300); }
  if (!tam) hen = setTimeout(tiep, cho);
};
function ngung() { if (!dangXem) return; dangXem = false; clearTimeout(hen); clearTimeout(hen2); tx.hidden = true; goc.classList.remove('dang-xem'); }
$('#xem-nhanh').onclick = () => { dangXem = true; tam = false; chang = 0; tx.hidden = false; goc.classList.add('dang-xem'); $('#tx-dung').textContent = 'Tạm dừng'; tiep(); };
$('#tx-dung').onclick = (e) => { tam = !tam; clearTimeout(hen); clearTimeout(hen2); if (tam) cuonMuot?.scrollTo(scrollY, { immediate: true }); e.target.textContent = tam ? 'Chạy tiếp' : 'Tạm dừng'; if (!tam) tiep(); };
$('#tx-tiep').onclick = tiep; $('#tx-thoat').onclick = ngung;
for (const x of ['wheel', 'touchmove']) addEventListener(x, ngung, { passive: true });

/* ---------- Đầu trang ---------- */
{
  const d = $('#dau'), ln = $$('#dau nav a');
  new IntersectionObserver(([e]) => d.classList.toggle('dac', !e.isIntersecting), { rootMargin: '-90px 0px 0px' }).observe($('#mo-dau'));
  const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) ln.forEach((a) => a.classList.toggle('nay', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
  $$('main>section').forEach((s) => o.observe(s));
}

/* ---------- Thông tin theo ngày ---------- */
{
  const nay = Date.now(), het = (s) => nay >= Date.parse(s);
  const gio = +new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' }).format(nay);
  $('#trang-thai').textContent = !het(quan.moBanThu) ? 'Mở bán thử từ Thứ Bảy 26/12.' : gio >= quan.gioMo && gio < quan.gioDong ? 'Quán đang mở cửa, đến 22:00.' : 'Quán mở lại lúc 06:00.';
  if (het(quan.demNhac.het)) { $('#ve-nhac').hidden = true; CANH[4][1] = 'Bolero, nhạc trẻ và live band thay phiên mỗi tuần.'; }
  if (het(quan.noel.het)) $('#ve-noel').hidden = true;
  if (het(quan.uuDai.het)) { $('#ve-uu-dai').hidden = true; $$('[data-giam]').forEach((x) => { x.hidden = true; const t = $('[data-tong]', x.parentNode); t.textContent = t.dataset.tong + 'K'; }); }
  if (het(quan.menuHetHan)) $('#gia-ghi-chu').textContent = 'Giá đang được cập nhật cho năm mới, bạn nhắn quán để hỏi giá mới nhất nhé.';
}
/* ---------- Ba cỡ chữ ---------- */
{
  const nut = $$('[data-co]'), dat = (c) => { goc.classList.toggle('chu-lon', c === 'lon'); goc.classList.toggle('chu-nho', c === 'nho'); nut.forEach((b) => b.setAttribute('aria-pressed', b.dataset.co === c)); };
  dat(goc.classList.contains('chu-lon') ? 'lon' : goc.classList.contains('chu-nho') ? 'nho' : 'vua');
  nut.forEach((b) => b.onclick = () => { dat(b.dataset.co); try { localStorage.coChu = b.dataset.co; } catch {} });
}
/* ---------- Menu trên điện thoại: đóng rồi mới cuộn tới phần đã chọn ---------- */
$$('#menu-chinh nav a').forEach((a) => a.onclick = (e) => { e.preventDefault(); const d = $('#menu-chinh'); d.close(); history.replaceState(null, ''); requestAnimationFrame(() => den($(a.hash))); });
/* Đầu trang trên điện thoại: cuộn xuống thì ẩn, cuộn lên là hiện */
{ let y0 = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) < 8) return; $('#dau').classList.toggle('an', y > y0 && y > innerHeight * .6); y0 = y; }, { passive: true }); }
$('#chep').onclick = async (e) => { try { await navigator.clipboard.writeText($('#dia-chi').textContent); e.target.textContent = 'Đã chép'; } catch { getSelection().selectAllChildren($('#dia-chi')); e.target.textContent = 'Đã chọn, bấm giữ để chép'; } setTimeout(() => { e.target.textContent = 'Chép địa chỉ'; }, 2500); };

/* ---------- Máy bàn: cuộn mượt ---------- */
if (!itDong && matchMedia('(min-width:1024px) and (pointer:fine)').matches) import('lenis').then(({ default: Lenis }) => { goc.style.scrollBehavior = 'auto'; cuonMuot = new Lenis({ autoRaf: true, lerp: .11, anchors: { offset: -76 } }); });
