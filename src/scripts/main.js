const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const goc = document.documentElement, { quan, loi } = JSON.parse($('#du-lieu').textContent);
const itDong = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NHIP = 3000; // mỗi cảnh 3 giây
const bam = (ds, i) => ds.forEach((b, k) => b.setAttribute('aria-pressed', k === i));

/* ---------- Ảnh: chỉ tải khi sắp thấy, lỗi thì thử lại ---------- */
const tai = (p) => { $$('[data-srcset]', p).forEach((s) => { s.srcset = s.dataset.srcset; delete s.dataset.srcset; }); const im = $('img', p); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im.decode().catch(() => {}); };
const nhin = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { tai(e.target); nhin.unobserve(e.target); } }), { rootMargin: '700px 300px' });
$$('picture').forEach((p) => p.closest('.phim') || nhin.observe(p));
addEventListener('error', (e) => { const im = e.target; if (im.tagName === 'IMG' && im.currentSrc && !im.dataset.lai) { im.dataset.lai = 1; setTimeout(() => { im.src = im.getAttribute('src'); }, 1200); } }, true);
const khiThay = (el, f, tl = .45) => new IntersectionObserver(([e]) => f(e.isIntersecting), { threshold: tl }).observe(el);

/* ---------- Mở đầu: sáu cảnh tự chạy ---------- */
{
  const s = $('#mo-dau'), c = $$('.phim .c'), nut = $$('.gio button'), chu = $('#loi'), dung = $('#dung-phim'); let nay = 0;
  const toi = async (i) => {
    if (i === nay) return; await tai(c[i]);
    c.forEach((x, k) => { x.classList.toggle('cu', k === nay); x.classList.toggle('on', k === i); });
    nay = i; bam(nut, i); nut.forEach((b, k) => b.classList.toggle('qua', k < i)); chu.textContent = loi[i];
    tai(c[(i + 1) % c.length]);
  };
  nut.forEach((b, i) => { b.onclick = () => toi(i); $('i', b).addEventListener('animationend', () => toi((i + 1) % c.length)); });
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

/* ---------- Không gian ---------- */
{
  const x = $('.xep'), o = $$('.o', x), rong = matchMedia('(min-width:1024px)'); let i = 0;
  const mo = (k) => { i = k; o.forEach((b, j) => { b.classList.toggle('on', j === k); b.setAttribute('aria-expanded', j === k); }); if (!rong.matches) x.scrollTo({ left: o[k].offsetLeft - o[0].offsetLeft, behavior: 'smooth' }); };
  o.forEach((b, k) => { b.onclick = () => mo(k); b.addEventListener('mouseenter', () => rong.matches && mo(k)); });
  tuChay(x, () => mo((i + 1) % o.length));
}

/* ---------- Đêm nhạc: trời tối rồi lên đèn ---------- */
{
  const s = $('#dem-nhac'), ct = $('#cong-tac'); let h1, h2, tuTay = false;
  const den = (b) => {
    clearTimeout(h1); clearTimeout(h2);
    s.classList.toggle('toi', b); ct.setAttribute('aria-pressed', b); ct.textContent = b ? 'Tắt đèn' : 'Bật đèn';
    if (b) h2 = setTimeout(() => s.classList.add('sang-den'), itDong ? 0 : 1300); else s.classList.remove('sang-den');
  };
  ct.onclick = () => { tuTay = true; den(!s.classList.contains('toi')); };
  khiThay(s, (t) => { if (tuTay) return; clearTimeout(h1); if (t) h1 = setTimeout(() => den(true), 700); }, .35);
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
  nut.forEach((b, k) => b.onclick = () => { i = k; tim.value = ''; ve(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
  tim.oninput = ve;
}

/* ---------- Gợi ý ---------- */
{
  const nut = $$('[data-gy]'), g = $$('[data-g]');
  nut.forEach((b, i) => b.onclick = () => { bam(nut, i); g.forEach((a, k) => a.hidden = k !== i); });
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
document.addEventListener('click', (e) => { const n = e.target.closest('[data-nhan]'), m = e.target.closest('[data-mo]'); if (n) mo('nhan', n.dataset.nhan); if (m) mo(m.dataset.mo); });

/* ---------- Tự xem cả trang: 3 giây mỗi phần ---------- */
let cuonMuot = null, hen = 0, chang = 0, dangXem = false, tam = false;
const CHANG = ['gioi-thieu', 'khong-gian', 'dem-nhac', 'thuc-don', 'goi-y', 'phong', 'hoi', 'ghe'].map((i) => document.getElementById(i)), tx = $('#tu-xem');
const den = (el) => (cuonMuot ? cuonMuot.scrollTo(el, { offset: -76, duration: 1.1 }) : el.scrollIntoView({ behavior: itDong ? 'instant' : 'smooth' }));
const tiep = () => { clearTimeout(hen); if (chang >= CHANG.length) return ngung(); den(CHANG[chang++]); if (!tam) hen = setTimeout(tiep, NHIP + 900); };
function ngung() { if (!dangXem) return; dangXem = false; clearTimeout(hen); tx.hidden = true; goc.classList.remove('dang-xem'); }
$('#xem-nhanh').onclick = () => { dangXem = true; tam = false; chang = 0; tx.hidden = false; goc.classList.add('dang-xem'); $('#tx-dung').textContent = 'Tạm dừng'; tiep(); };
$('#tx-dung').onclick = (e) => { tam = !tam; clearTimeout(hen); e.target.textContent = tam ? 'Chạy tiếp' : 'Tạm dừng'; if (!tam) tiep(); };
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
  if (het(quan.demNhac.het)) $('#ve-nhac').hidden = true;
  if (het(quan.noel.het)) $('#ve-noel').hidden = true;
  if (het(quan.uuDai.het)) { $('#ve-uu-dai').hidden = true; $$('[data-giam]').forEach((x) => { x.hidden = true; const t = $('[data-tong]', x.parentNode); t.textContent = t.dataset.tong + 'K'; }); }
  if (het(quan.menuHetHan)) $('#gia-ghi-chu').textContent = 'Giá đang được cập nhật cho năm mới, bạn nhắn quán để hỏi giá mới nhất nhé.';
}
{
  const b = $('#chu-lon'), dat = (c) => { goc.classList.toggle('chu-lon', c); b.setAttribute('aria-pressed', c); b.textContent = c ? 'Chữ thường' : 'Chữ lớn'; };
  dat(goc.classList.contains('chu-lon'));
  b.onclick = () => { const c = !goc.classList.contains('chu-lon'); dat(c); try { localStorage.chuLon = c ? '1' : '0'; } catch {} };
}
$('#chep').onclick = async (e) => { try { await navigator.clipboard.writeText($('#dia-chi').textContent); e.target.textContent = 'Đã chép'; } catch { getSelection().selectAllChildren($('#dia-chi')); e.target.textContent = 'Đã chọn, bấm giữ để chép'; } setTimeout(() => { e.target.textContent = 'Chép địa chỉ'; }, 2500); };

/* ---------- Máy bàn: cuộn mượt ---------- */
if (!itDong && matchMedia('(min-width:1024px) and (pointer:fine)').matches) import('lenis').then(({ default: Lenis }) => { goc.style.scrollBehavior = 'auto'; cuonMuot = new Lenis({ autoRaf: true, lerp: .11, anchors: { offset: -76 } }); });
