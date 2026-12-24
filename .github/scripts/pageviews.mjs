function countPageview(websiteId, allowedPaths) {
  const production = 'https://subtlesayak.github.io';
  const page = new URL(location.href);
  const path = page.pathname.replace(/\/index\.html$/, '/');
  if (page.origin !== production || !allowedPaths.includes(path)) return;

  let referrer = '';
  try {
    const source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol) && source.origin !== production) referrer = source.origin;
  } catch {}

  const tracker = document.createElement('script');
  tracker.src = 'https://cloud.umami.is/script.js';
  tracker.referrerPolicy = 'no-referrer';
  tracker.dataset.websiteId = websiteId;
  tracker.dataset.autoTrack = 'false';
  tracker.dataset.domains = page.hostname;
  tracker.dataset.excludeSearch = 'true';
  tracker.dataset.excludeHash = 'true';
  function send(name, data) {
    try {
      window.umami?.track(defaults => ({
        website: websiteId,
        hostname: page.hostname,
        url: path,
        referrer,
        screen: defaults.screen,
        language: defaults.language,
        ...(name ? {name, data} : {}),
      }))?.catch?.(() => {});
    } catch {}
  }

  // Only send labels for known public links, never visitor-supplied URLs.
  const destinations = new Map([
    ['github.com/subtlesayak', 'github-profile'],
    ['x.com/sayaksajith', 'x-profile'],
    ['youtube.com/@subtlesayak', 'youtube-channel'],
    ['linkedin.com/in/sayaksajith', 'linkedin-profile'],
    ['behance.net/sayaksajith', 'behance-profile'],
    ['instagram.com/people.i.meet', 'instagram-photography'],
    ['redstudiocollective.com', 'red-studio-collective'],
    ['redproductions.in', 'red-productions'],
    ['morethanred.in', 'more-than-red'],
    ['nutrition-mcp.com', 'nutrition-mcp'],
    ['agelapse.com', 'agelapse'],
    ['subtlesayak.github.io/SayaQR', 'sayaqr-live'],
    ['github.com/subtlesayak/open-resolve-list', 'github-open-resolve-list'],
    ['github.com/subtlesayak/FastAid', 'github-fastaid'],
    ['github.com/subtlesayak/WardSen', 'github-wardsen'],
    ['github.com/subtlesayak/open-dash', 'github-open-dash'],
    ['github.com/subtlesayak/SayaQR', 'github-sayaqr'],
    ['github.com/subtlesayak/TokenSave', 'github-tokensave'],
    ['github.com/subtlesayak/dskcpy', 'github-dskcpy'],
    ['github.com/subtlesayak/nutriLog', 'github-nutrilog'],
    ['github.com/subtlesayak/WakeOnLan', 'github-wakeonlan'],
    ['github.com/subtlesayak/agelapse-Material', 'github-agelapse-material'],
    ['github.com/subtlesayak/portfolio-template', 'github-portfolio-template'],
  ]);

  function trackClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.protocol === 'mailto:') return send('portfolio_contact', {channel: 'email'});
    if (link.classList.contains('resume-button')) return send('portfolio_resume');
    if (!['http:', 'https:'].includes(link.protocol)) return;
    const host = link.hostname.replace(/^www\./, '');
    const key = host + link.pathname.replace(/\/+$/, '');
    const destination = destinations.get(key);
    if (destination) {
      return send('portfolio_outbound', {channel: host, destination});
    }
    if (link.origin === production) {
      const target = link.pathname.replace(/\/index\.html$/, '/');
      if (target.startsWith('/open-resolve-list/')) return send('portfolio_resolve', {destination: 'open-resolve-list'});
      if (target === path || !allowedPaths.includes(target)) return;
      const destination = target === '/' ? 'home' : target.split('/').pop().replace(/\.html$/, '');
      const name = target.startsWith('/Projects/') ? 'portfolio_project' : 'portfolio_navigation';
      return send(name, {destination});
    }
    if (link.protocol === 'https:') {
      const channels = ['github.com', 'behance.net', 'linkedin.com', 'instagram.com', 'youtube.com'];
      send('portfolio_outbound', {channel: channels.includes(host) ? host : 'other'});
    }
  }

  document.addEventListener('click', trackClick, true);
  document.addEventListener('auxclick', event => {
    if (event.button === 1) trackClick(event);
  }, true);
  tracker.addEventListener('load', () => send(), {once: true});
  document.head.append(tracker);
}
