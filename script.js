(() => {
  const root = document.documentElement; root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();

  // Contact email comes from <meta name="contact-email"> (set once in the site generator; see README).
  // The HTML already contains the address, so links still work without JS.
  const meta = document.querySelector('meta[name="contact-email"]');
  const EMAIL = meta && meta.content;
  if (EMAIL) {
    document.querySelectorAll('[data-email]').forEach(a => {
      const q = a.getAttribute('href').split('?')[1];
      a.setAttribute('href', 'mailto:' + EMAIL + (q ? '?' + q : ''));
    });
    document.querySelectorAll('[data-email-text] .addr').forEach(s => { s.textContent = EMAIL; });
  }

  const head = document.querySelector('.site-head');
  let t = false;
  addEventListener('scroll', () => { if (t) return; t = true; requestAnimationFrame(() => { head.classList.toggle('scrolled', scrollY > 8); t = false; }); }, { passive: true });

  // Services: on desktop only the first package starts open; on phones all start collapsed (HTML ships collapsed)
  const phone = matchMedia('(max-width: 760px)');
  const setSvc = () => document.querySelectorAll('details.svc').forEach((d, i) => { const want = !phone.matches && i === 0; if (d.open !== want) d.open = want; });
  setSvc(); phone.addEventListener('change', setSvc);

  const preview = document.querySelector('.hero-slide');
  const controls = preview.querySelector('.preview-controls');
  const cover = preview.querySelector('picture');
  const caption = preview.querySelector('figcaption span');
  const count = controls.querySelector('.preview-count');

  const slides = [
    {picture:cover,label:'Curb to Cubicle · Sales presentation',id:'curb-to-cubicle'},
    {picture:document.querySelector('#kelpra img'),label:'Kelpra · Seed pitch deck',id:'kelpra'},
    {picture:document.querySelector('#helioport img'),label:'Helioport · Sales proposal',id:'helioport'},
    {picture:document.querySelector('#ev img'),label:'The Electric Decade · Market research',id:'ev'},
    {picture:document.querySelector('#onboarding img'),label:'Saudi Arabia · Team onboarding',id:'onboarding'},
    {picture:document.querySelector('#halffried img'),label:'Half Fried · Website concept',id:'halffried'}
  ];
  const jump = preview.querySelector('.jump');
  if (slides.length > 1) {
    let current = 0;
    let start = null;
    const show = step => {
      const next = (current + step + slides.length) % slides.length;
      const picture = slides[next].picture.cloneNode(true);
      const replacement = picture.tagName === 'PICTURE' ? picture : document.createElement('picture');
      if (replacement !== picture) replacement.append(picture);
      const img = replacement.querySelector('img');
      img.loading = 'eager';
      img.sizes = cover.querySelector('img').sizes;
      preview.querySelector('picture').replaceWith(replacement);
      current = next;
      caption.textContent = slides[current].label; jump.href = '#' + slides[current].id;
      count.textContent = (current + 1) + ' / ' + slides.length;
    };
    count.textContent = '1 / ' + slides.length;
    controls.hidden = false;
    controls.querySelectorAll('[data-slide-step]').forEach(button => {
      button.addEventListener('click', () => show(Number(button.dataset.slideStep)));
    });
    controls.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(event.key === 'ArrowLeft' ? -1 : 1);
    });
    preview.addEventListener('touchstart', event => {
      start = event.target.closest('picture') && event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    preview.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? 1 : -1);
    }, { passive: true });
    preview.addEventListener('touchcancel', () => { start = null; });
  }

  const els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .04 });
  els.forEach(e => io.observe(e));
})();

(() => {
 const viewer=document.createElement('dialog');
 viewer.className='viewer';
 viewer.setAttribute('aria-label','Project image');
 viewer.innerHTML='<header><span></span><button type="button">Zoom in</button><button type="button">Close</button></header><div><img alt=""></div>';
 document.body.append(viewer);
 const [zoom,close]=viewer.querySelectorAll('button'), frame=viewer.querySelector('div'), full=viewer.querySelector('img');
 zoom.onclick=()=>{zoom.textContent=frame.classList.toggle('large')?'Fit image':'Zoom in'};
 close.onclick=()=>viewer.close();
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 function openImage(img,label){
   frame.className='';zoom.textContent='Zoom in';
   viewer.querySelector('span').textContent=label;
   full.alt=img.alt;full.src=img.srcset?.split(',').pop().trim().split(' ')[0]||img.src;
   viewer.showModal();frame.scrollTo(0,0);
 }
 document.querySelectorAll('.gallery').forEach(g=>{
   const figures=[...g.querySelectorAll('figure')], row=document.createElement('div');
   row.className='choices';g.classList.add('enhanced');
   let current=0;
   const buttons=figures.map((f,i)=>{
     const img=f.querySelector('img'),label=f.dataset.label;
     const expand=document.createElement('button');
     expand.className='expand';expand.setAttribute('aria-label','Enlarge '+label);
     expand.onclick=()=>openImage(img,label);
     f.append(expand);expand.append(img);
     const b=document.createElement('button');b.textContent=label;
     b.onclick=()=>select(i);row.append(b);return b;
   });
   function select(i){
     current=i;
     figures.forEach((f,n)=>{f.hidden=n!==i;buttons[n].setAttribute('aria-pressed',String(n===i))});
   }
   select(0);
   const read=document.createElement('button');read.className='read';read.textContent='Enlarge';
   read.onclick=()=>figures[current].querySelector('button').click();
   row.append(read);g.append(row);
 });
})();
