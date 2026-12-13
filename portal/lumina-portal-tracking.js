

/* --------------------------------------------------------------------------
 * 8. USAGE TRACKING — Umami (anonymous page views, tagged by client)
 *
 * Loads Umami for the portal (website "Lumina Client Portal") and tags each
 * visit with the signed-in client's business name and Lumina Reference ID,
 * so the Umami dashboard shows which client viewed which portal page.
 * It also passes the client to the Lumina Help Center page (embedded from
 * GitHub Pages) so help center visits are tagged the same way.
 * Needs section 1 (Core) above it. No personal contact details are sent.
 * -------------------------------------------------------------------------- */
(function () {
  var WEBSITE_ID = '2af26616-e90a-44c6-a9a2-0f430c4cf35e';
  var HELP_ORIGIN = 'https://keegan-orellana.github.io';

  // Load Umami once (skips if the short tracking snippet is also pasted).
  if (!document.getElementById('lumina-umami') && !document.querySelector('script[data-website-id="' + WEBSITE_ID + '"]')) {
    var s = document.createElement('script');
    s.id = 'lumina-umami';
    s.defer = true;
    s.src = 'https://cloud.umami.is/script.js';
    s.setAttribute('data-website-id', WEBSITE_ID);
    s.setAttribute('data-tag', 'portal');
    s.setAttribute('data-domains', 'clients.theluminaadvisory.com');
    document.head.appendChild(s);
  }

  if (!window.MoxiePortal) return;
  window.MoxiePortal.ready(function (portal) {
    var live = true, sent = '', info = null;

    function clientInfo() {
      var ctx = portal.store.state.clientPortalContext;
      var c = ctx && ctx.client;
      if (!c) return null;
      var name = c.name || c.clientName || c.businessName || '';
      var values = portal.clientValues(), ref = '';
      Object.keys(values).forEach(function (k) {
        if (!ref && /ref|lumina.?id|client.?id/i.test(k) && /^LR-/i.test(String(values[k] || ''))) ref = String(values[k]);
      });
      return name ? { client: String(name).slice(0, 80), ref: ref.slice(0, 20) } : null;
    }

    function tellHelpCenter() {
      if (!info) return;
      var frames = document.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        if ((frames[i].src || '').indexOf(HELP_ORIGIN) === 0) {
          try { frames[i].contentWindow.postMessage({ type: 'lumina-client', client: info.client, ref: info.ref }, HELP_ORIGIN); } catch (e) {}
        }
      }
    }

    function onMessage(e) {
      if (e.origin === HELP_ORIGIN && e.data && e.data.type === 'lumina-help-ready') tellHelpCenter();
    }
    window.addEventListener('message', onMessage);

    (function tick(tries) {
      if (!live) return;
      info = info || clientInfo();
      if (info && window.umami && window.umami.identify && sent !== info.client) {
        try { window.umami.identify(info); sent = info.client; } catch (e) {}
      }
      tellHelpCenter();
      if (tries < 40) setTimeout(function () { tick(tries + 1); }, 500);
    })(0);

    return function () { live = false; window.removeEventListener('message', onMessage); };
  });
})();
