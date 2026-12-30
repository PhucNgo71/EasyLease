// Default search-first homepage. Reuse the original form and journey events.
(() => {
  const classic = document.documentElement.dataset.layout === 'classic';
  const switchLayout = document.createElement('a');
  switchLayout.href = classic ? location.pathname : '?layout=classic';
  switchLayout.textContent = classic ? 'Skyline layout ↗' : 'Classic layout ↗';
  const footer=document.querySelector('footer');
  if (classic) {footer.querySelector('.logo').after(switchLayout);return;}
  const get = id => document.getElementById(id);
  const flow = get('flow-info');
  const hero = get('hero');
  const tabs = flow.querySelector('.sector-switch');
  const form = get('intake-form');
  const grid = form.parentElement;
  const rail = flow.querySelector('.flow-rail');
  const icons = {
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a7 5 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m2 2.5q4 1 4 5"/>',
    date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
    filter: '<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
    office: '<path d="M4 21V3h11v18M15 9h5v12M2 21h20M8 7h3m-3 4h3m-3 4h3m-2 6v-3"/>',
    coworking: '<path d="M2 12h20M4 12v8m16-8v8M7 12V4h10v8m-9 4h8"/>',
    warehouse: '<path d="M2 21V8l10-5 10 5v13H2Zm4 0V11h12v10M6 14h12M6 17h12"/>'
  };
  const icon = name => `<svg class="sky-icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
  const intro = document.createElement('section');
  intro.className = 'sky-intro';
  const gallery=[
    {src:'office-lounge.jpg',caption:'Office interiors',alt:'Sunlit lounge beside glass meeting rooms',credit:'Aalo Lens',photo:'QVVHV24DA_o'},
    {src:'saigon.jpg',caption:'Ho Chi Minh City',alt:'Ho Chi Minh City skyline across the river',credit:'Thompson Le',photo:'aSrCiMu5fpQ'},
    {src:'dragon-bridge.jpg',caption:'Da Nang',alt:'Dragon Bridge illuminated at night',credit:'Vincent Yap',photo:'2XxLDEq7YqA'}
  ];
  intro.innerHTML = `<div class="sky-gallery" aria-hidden="true"></div>
    <div class="sky-copy"><div class="sky-kicker">Commercial leasing in Vietnam</div>
      <h1>Find your next<br><em>workspace.</em></h1>
      <p>Compare rents, test a floor plan and see what your office will cost over three or five years.</p>
    </div>
    <div class="sky-controls" role="group" aria-label="Workspace gallery">
      <span aria-live="polite"></span>
      <button type="button" aria-label="Previous photo">${icon('arrow')}</button>
      <button type="button" aria-label="Next photo">${icon('arrow')}</button>
    </div>`;
  let current=0;
  const photos=intro.querySelector('.sky-gallery');
  const caption=intro.querySelector('.sky-controls span');
  function showPhoto(i){
    current=(i+gallery.length)%gallery.length;
    const item=gallery[current];
    const img=document.createElement('img');
    img.alt=item.alt;
    img.src=item.src;
    img.onload=()=>{
      if(gallery[current]!==item) return;
      photos.replaceChildren(img);
      caption.textContent=item.caption;
      caption.title='Photography by '+item.credit+' on Unsplash';
    };
  }
  showPhoto(0);
  intro.querySelectorAll('.sky-controls button').forEach((button,i)=>button.onclick=()=>showPhoto(current+(i?1:-1)));
  tabs.before(intro);
  const nav = document.querySelector('.header-links');
  const home = nav.querySelector('.workspace-link');
  home.textContent = 'Find space';
  home.onclick = () => {
    if (!get('office-sector').classList.contains('sector-active')) get('office-sector').click();
    rail.querySelector('[data-step="1"]').click();
  };
  document.querySelector('header .logo').onclick = e => { e.preventDefault(); home.click(); };
  const market = document.createElement('a');
  market.href = '#market-channel';
  market.textContent = 'Market analysis';
  market.onclick = e => { e.preventDefault(); window.showMarket('office'); };
  const guideButton = document.querySelector('.guide-fab');
  const compare=document.createElement('button');
  compare.className='sky-compare';
  compare.type='button';
  compare.textContent='Compare costs';
  compare.onclick=()=>document.querySelector('.cmp-open').click();
  get('planner-nav').textContent='Test-fit & budget';
  home.after(compare);
  nav.append(market, guideButton);
  for (const id of ['office','coworking','warehouse']) {
    const tab = get(id+'-sector');
    if (id === 'warehouse') tab.textContent = 'Warehouse';
    tab.insertAdjacentHTML('afterbegin', icon(id));
  }
  const reflectSector = () => {
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.classList.contains('sector-active')));
    home.classList.toggle('sky-inactive', hero.dataset.sector !== 'office');
    market.classList.toggle('sky-active', hero.dataset.sector === 'report');
  };
  new MutationObserver(reflectSector).observe(hero, {attributes:true, attributeFilter:['data-sector']});
  reflectSector();

  const main = document.createElement('div');
  main.className = 'sky-fields';
  for (const [id, title, glyph] of [['zone','Location','pin'],['people','Team size','team'],['date','Move-in date','date']]) {
    const label = get('brief-'+id).closest('label');
    label.firstChild.textContent = title;
    label.insertAdjacentHTML('afterbegin', icon(glyph));
    main.append(label);
  }
  const date=main.querySelector('#brief-date');
  const dateLabel=date.closest('label');
  const dateHint=document.createElement('span');
  dateHint.className='sky-date-hint';
  dateHint.textContent='Flexible';
  dateHint.setAttribute('aria-hidden','true');
  dateLabel.append(dateHint);
  const syncDate=()=>dateLabel.classList.toggle('is-flexible',!date.value);
  date.addEventListener('input',syncDate);
  date.addEventListener('change',syncDate);
  syncDate();
  const advanced = form.querySelector('.intake-fields');
  advanced.id = 'sky-options';
  advanced.hidden = true;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'sky-toggle';
  toggle.setAttribute('aria-label', 'Attendance, budget and work style');
  toggle.title = 'Attendance, budget and work style';
  toggle.setAttribute('aria-controls', advanced.id);
  toggle.innerHTML = icon('filter');
  function expand(open) {
    advanced.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    form.querySelector('.helper').hidden = !open;
  }
  toggle.onclick = () => expand(advanced.hidden);
  form.addEventListener('invalid', e => { if (advanced.contains(e.target)) expand(true); }, true);
  expand(false);
  const submit = form.querySelector('[type="submit"]');
  submit.innerHTML = icon('search')+'Search';
  main.append(toggle, submit);
  form.prepend(main);
  const browse = get('browse-buildings');
  browse.innerHTML = 'View all '+BUILDINGS.length+' buildings '+icon('arrow');
  const locations = document.createElement('section');
  locations.className = 'sky-areas';
  locations.innerHTML = '<div class="sky-heading"><h2>Explore by location</h2></div><div class="sky-tiles"></div>';
  locations.firstElementChild.append(browse);
  for (const [id, title, photo] of [['saigon','District 1','bitexco'],['thu-thiem','Thu Thiem','thu-thiem'],['da-nang','Da Nang','dragon-bridge']]) {
    const tile = document.createElement('button');
    const group = BUILDINGS.filter(b => b.district === id);
    const count=group.length;
    const rates=group.map(b=>OFFICE_RATES[b.id]).filter(r=>r&&!r.average&&r.service!=='pending');
    const price=rates.length?'From $'+Math.min(...rates.map(r=>r.low))+'/m² per month':'';
    tile.type = 'button';
    tile.innerHTML = `<img src="${photo}.jpg" alt=""><span class="sky-tile-caption"><small>${count} ${count===1?'building':'buildings'}</small><strong>${title}</strong>${price}</span>${icon('diagonal')}`;
    tile.onclick = () => {
      const zone = get('brief-zone');
      zone.value = id;
      zone.dispatchEvent(new Event('input',{bubbles:true}));
      zone.dispatchEvent(new Event('change',{bubbles:true}));
      form.requestSubmit();
    };
    locations.lastElementChild.append(tile);
  }
  locations.insertAdjacentHTML('beforeend','<p class="sky-rate-note">Indicative asking rents. Service charges and VAT may apply. Confirm availability with each building.</p>');
  form.querySelector('.intake-actions').remove();
  const strip = grid.querySelector('.market-strip');
  const guide = flow.querySelector('.guide-intro');
  tabs.after(grid, locations, hero, rail, strip);
  flow.append(guide);
  hero.querySelector('.hero-copy').innerHTML = '<span class="hero-kicker">BUILDING PREVIEW</span><h2>Explore in 3D</h2><p>Preview a building, then choose a floor to try a sample office layout. Models are illustrative. Availability and rent need confirmation.</p>';
  hero.querySelector('.hero-line').remove();
  const cta=compare.cloneNode(false);
  cta.className='sky-cost-link';
  cta.innerHTML='Compare lease costs '+icon('arrow');
  cta.onclick=compare.onclick;
  hero.querySelector('.hero-copy').append(cta);
  const footerNav=document.createElement('div');
  footerNav.className='sky-footer-links';
  for(const [text,fn] of [['Compare costs',compare.onclick],['Market analysis',()=>market.click()],['Maze Guide',()=>guideButton.click()]]){
    const link=document.createElement('button');
    link.type='button';
    link.textContent=text;
    link.onclick=fn;
    footerNav.append(link);
  }
  footer.querySelector('.logo').after(footerNav);
  footer.querySelector('.logo').onclick=e=>{e.preventDefault();home.click();};
  document.body.classList.add('skyline');
})();
