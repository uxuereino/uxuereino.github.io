(() => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.navlinks');
  const backTop = document.querySelector('.back-top');
  const mobile = window.matchMedia('(max-width: 760px)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (toggle && menu) {
    const closeMenu = (returnFocus = false) => {
      toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) toggle.focus();
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
    });

    menu.addEventListener('click', event => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    document.addEventListener('pointerdown', event => {
      if (!event.target.closest('header')) closeMenu();
    });

    mobile.addEventListener('change', () => closeMenu());
  }

  if (backTop) {
    const updateBackTop = () => {
      const visible = window.scrollY > 420;
      backTop.classList.toggle('is-visible', visible);
      backTop.disabled = !visible;
    };
    window.addEventListener('scroll', updateBackTop, { passive: true });
    updateBackTop();

    backTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  // Reflect the current page in the main navigation, including case-study pages.
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash;
  const pageKey = path.includes('/proyectos/') ? 'proyectos'
    : path.endsWith('investigacion-ia.html') ? 'ia'
    : path.endsWith('sobre-mi.html') ? 'sobre'
    : hash === '#contacto' ? 'contacto'
    : hash === '#proyectos' ? 'proyectos'
    : 'inicio';
  const pageNavLinks = [...document.querySelectorAll('header [data-nav]')];
  if (pageNavLinks.length && pageKey !== 'inicio') {
    pageNavLinks.forEach(link => {
      if (link.dataset.nav === pageKey) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  // Home-page section state: the active item is reflected in the main navigation.
  const mainLinks = [...document.querySelectorAll('header [data-nav]')];
  const homeSections = ['investigacion', 'proyectos', 'experiencia', 'contacto']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if (homeSections.length && mainLinks.some(link => link.dataset.nav === 'inicio')) {
    const setActiveNav = () => {
      let active = 'inicio';
      for (const section of homeSections) {
        if (section.getBoundingClientRect().top <= 145) {
          active = section.id === 'investigacion' ? 'ia'
            : section.id === 'experiencia' ? 'sobre'
            : section.id;
        }
      }
      mainLinks.forEach(link => {
        if (link.dataset.nav === active) {
          link.setAttribute('aria-current', active === 'inicio' ? 'page' : 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };
    window.addEventListener('scroll', setActiveNav, { passive: true });
    setActiveNav();
  }

  // Case-study index: keep the current section visible to orient long-page readers.
  const caseLinks = [...document.querySelectorAll('[data-case-section]')];
  if (caseLinks.length && 'IntersectionObserver' in window) {
    const targets = caseLinks
      .map(link => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      caseLinks.forEach(link => {
        if (link.getAttribute('href') === `#${visible.target.id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-22% 0px -65% 0px', threshold: 0 });
    targets.forEach(target => observer.observe(target));
  }


  // Progressive reveal: content remains visible if JavaScript/observers are unavailable.
  const revealItems = [...document.querySelectorAll(
    'main > section, .projects > .project, .case-overview, .casebody > section, .contact-options > *'
  )];
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    revealItems.forEach((item, index) => {
      item.setAttribute('data-reveal', '');
      if (item.classList.contains('project')) item.style.setProperty('--reveal-delay', `${(index % 2) * 70}ms`);
    });
    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  document.documentElement.classList.add('nav-ready');
})();
