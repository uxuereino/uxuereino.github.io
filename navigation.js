(() => {
 const toggle=document.querySelector('.menu-toggle'), menu=document.querySelector('.navlinks'), top=document.querySelector('.back-top');
 const mobile=matchMedia('(max-width: 760px)');
 function close(focus=false){toggle.setAttribute('aria-expanded','false'); if(focus)toggle.focus();}
 toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true')));
 menu.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true')close(true);});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))close();});
 mobile.addEventListener('change',()=>close());
 function update(){top.classList.toggle('is-visible',scrollY>350);top.disabled=scrollY<=350;}
 addEventListener('scroll',update,{passive:true});update();
 top.addEventListener('click',()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('.brand').focus({preventScroll:true});});
 document.documentElement.classList.add('nav-ready');
})();
;(() => {
 const links=[...document.querySelectorAll('header [data-nav]')];
 if(!links.some(a=>a.dataset.nav==='inicio'&&a.hasAttribute('aria-current')))return;
 const sections=['investigacion','proyectos','experiencia','contacto'].map(id=>document.getElementById(id)).filter(Boolean);
 function mark(){let active='inicio';for(const section of sections){if(section.getBoundingClientRect().top<=150)active=section.id==='investigacion'?'ia':section.id==='experiencia'?'sobre':section.id;}for(const a of links){if(a.dataset.nav===active)a.setAttribute('aria-current',active==='inicio'?'page':'location');else a.removeAttribute('aria-current');}}
 addEventListener('scroll',mark,{passive:true});mark();
})();
