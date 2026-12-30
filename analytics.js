(() => {
  const config = window.PORTFOLIO_ANALYTICS || {};
  const consentKey = 'uxue_portfolio_analytics_consent_v1';
  const banner = document.getElementById('cookie-consent');
  const validGtmId = /^GTM-[A-Z0-9]+$/i.test(config.tagManagerId || '');
  let loaded = false;
  const getConsent = () => { try { return localStorage.getItem(consentKey); } catch (_) { return null; } };
  const setBanner = visible => {
    if (!banner) return;
    banner.hidden = !visible;
    document.body.classList.toggle('has-cookie-banner', visible);
  };
  const loadTagManager = () => {
    if (loaded || !validGtmId || getConsent() !== 'accepted') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', wait_for_update:500 });
    window.gtag('consent', 'update', { analytics_storage:'granted' });
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event:'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.tagManagerId)}`;
    document.head.appendChild(script);
  };
  const saveConsent = choice => {
    try { localStorage.setItem(consentKey, choice); } catch (_) {}
    setBanner(false);
    if (choice === 'accepted') loadTagManager();
  };
  if (banner) {
    const current = getConsent();
    if (!validGtmId) setBanner(false);
    else if (!current) setBanner(true);
    else if (current === 'accepted') loadTagManager();
    banner.querySelectorAll('[data-cookie-choice]').forEach(button => button.addEventListener('click', () => saveConsent(button.dataset.cookieChoice)));
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    if (!validGtmId || !banner) return;
    setBanner(true);
    banner.querySelector('[data-cookie-choice="accepted"]')?.focus();
  }));
  const pushEvent = (eventName, params = {}) => {
    if (getConsent() !== 'accepted' || !loaded) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event:eventName, ...params });
  };
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-analytics-event]');
    if (!target) return;
    const params = {};
    if (target.dataset.project) params.project_name = target.dataset.project;
    if (target.dataset.navigation) params.direction = target.dataset.navigation;
    if (target.href) { try { const url = new URL(target.href, location.href); if (url.hostname !== location.hostname) params.link_domain = url.hostname; } catch (_) {} }
    pushEvent(target.dataset.analyticsEvent, params);
  });
  const milestones = [25,50,75,90], sent = new Set();
  let ticking = false;
  const checkDepth = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const percent = Math.round(window.scrollY / max * 100);
    milestones.forEach(mark => { if (percent >= mark && !sent.has(mark)) { sent.add(mark); pushEvent('scroll_depth', { percent_scrolled:mark }); } });
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; window.requestAnimationFrame(checkDepth); } }, { passive:true });
})();
