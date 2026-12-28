/* ============================================================================
 * LUMINA ADVISORY — Moxie Client Portal Widget Configuration
 * 
 * Paste this ENTIRE block into:
 *   Moxie → Settings → Client Portal → Advanced → JavaScript embed code
 *
 * Widgets included:
 *   1. Core (MoxiePortal parent — required by all widgets)
 *   2. Custom CSS (Lumina brand colours)
 *   3. Greeting band ("Hi {name}, here's where things stand")
 *   4. Waiting on you card
 *   5. Need help? box (left nav)
 *   6. Welcome tour (first visit; lights up each part of the portal, with the mascot)
 *   7. Nav rename (Meetings → Schedule a Call, Requests → Submit a Request)
 *   8. Usage tracking (Umami page views, tagged by client)
 *   9. Quick links card on Home (Help Center, Book a Call, and more)
 *  10. Contact card on Home (email, call or text, hours, replay the tour)
 *  11. Request guide on the Requests page (clickable, opens the chosen type)
 *  12. Call guide on the Book a Call page (what each call is for, book buttons)
 *  13. Tech Stack data for the Tech Stack dashboard page (sent only to that page)
 *
 * IMPORTANT: Do NOT turn on "Use as landing page" until Keegan previews.
 *
 * To add the walkthrough video later, find VIDEO_URL in section 6 and paste
 * the Tella/Loom/YouTube embed URL between the quotes.
 *
 * To add the webhook for first-login tracking, find WEBHOOK_URL in section 6
 * and paste the Make webhook URL.
 * ============================================================================ */


/* --------------------------------------------------------------------------
 * 1. CORE — MoxiePortal parent script
 * -------------------------------------------------------------------------- */
/*!
 * MoxiePortal - shared plumbing for Moxie client-portal snippets.
 *
 * Paste this first in Moxie under Settings > Client Portal > Advanced >
 * JavaScript embed code, then paste the snippets you want below it.
 * Snippets register with MoxiePortal.ready(function (portal) { ... }).
 *
 * Copyright (c) 2026 Cathy Sarisky, Spectral Web Services. MIT License.
 */
// Mascot images. A preview page can point this somewhere else before the script loads.
window.LUMINA_MASCOT = window.LUMINA_MASCOT || 'https://keegan-orellana.github.io/Lumina-Advisory/portal/assets/mascot-';
(function () {
  if (window.MoxiePortal) return;

  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------

  // Run snippets only for clients whose custom fields match every entry here, e.g.
  // { ClientType: 'TNC' }. Keys are the custom field's mapping key; values are compared
  // ignoring case. null runs for every client. Each snippet can narrow this further
  // with its own ONLY_FOR setting.
  var CLIENT_FILTER = null;

  // Task status labels that mean the client has to do something.
  var WAITING_STATUSES = ['Waiting on Client', 'Client Approval', 'Awaiting Client'];
  // Any open task with a client contact assigned counts as waiting on the client. A task
  // assigned only to Lumina never does. (Client contacts have negative user IDs in Moxie;
  // Lumina team members are positive.)
  var COUNT_CLIENT_ASSIGNED = true;

  // Ticket (request) status labels that mean the client has to do something.
  var TICKET_WAITING_STATUSES = ['Waiting on Client', 'Options Sent'];

  // Home page cards, in display order. Each inner list is one row of cards shown side by
  // side (they stack on narrow screens); a name on its own is a row by itself. Remove a
  // name to drop that card. Pasted cards missing from this list are shown after it, one
  // per row.
  var HOME_CARDS = [
    'greeting',
    'quicklinks',
    ['waiting', 'contact']
  ];

  // ---------------------------------------------------------------------------
  // Shared look and feel
  // ---------------------------------------------------------------------------

  // Lucide icon paths, the same stroke style as the portal's own icons.
  var ICONS = {
    tasks: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M8 10v4"/><path d="M12 10v2"/><path d="M16 10v6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    listChecks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>'
  };

  var shared = document.createElement('style');
  shared.id = 'mp-shared-style';
  shared.textContent = [
    '.mp-card { overflow: hidden; border: 1px solid var(--portal-border); border-radius: var(--portal-radius-md); background: var(--portal-surface); box-shadow: 0 1px 2px rgba(16, 17, 15, .04); }',
    '.mp-card .mp-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 16px 13px; border-bottom: 1px solid var(--portal-border); }',
    '.mp-card .mp-title { min-width: 0; display: flex; align-items: center; gap: 11px; }',
    '.mp-card .mp-icon { width: 36px; height: 36px; flex: 0 0 36px; display: grid; place-items: center; border-radius: 11px; background: var(--v-blue_5-base); color: var(--v-primary-base); }',
    '.mp-card h3 { overflow: hidden; margin: 0; color: var(--portal-text); font-size: 16px; font-weight: 600; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; }',
    '.mp-card .mp-count { min-width: 24px; height: 24px; display: grid; place-items: center; padding: 0 7px; border-radius: 99px; background: var(--v-gray_20-base); color: var(--portal-muted); font-size: 12px; font-weight: 600; }',
    '.mp-card .mp-open { width: 34px; height: 34px; flex: 0 0 34px; display: grid; place-items: center; border: 0; border-radius: var(--brand-button-radius, 10px); background: transparent; color: var(--portal-muted); cursor: pointer; }',
    '.mp-card .mp-open:hover { background: var(--v-gray_20-base); color: var(--portal-text); }',
    '.mp-card .mp-list { display: grid; }',
    '.mp-card .mp-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; vertical-align: 0; }',
    '.mp-card .mp-empty { margin: 0; padding: 16px; color: var(--portal-muted); font-size: 14px; }',
    '.mp-card .mp-footer { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border: 0; border-top: 1px solid var(--portal-border); background: transparent; color: var(--v-primary-base); font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; }',
    '.mp-card .mp-footer:hover { background: var(--v-gray_10-base); }',
    '#mp-home { margin-bottom: 28px; }',
    '#mp-home .mp-row { display: flex; flex-wrap: wrap; gap: 18px; margin-bottom: 18px; }',
    '#mp-home .mp-row:last-child { margin-bottom: 0; }',
    // Cards in a row share its height and split the width; lists grow so footers sit at the bottom.
    '#mp-home .mp-row > .mp-card { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; }',
    '#mp-home .mp-list, #mp-home .mp-empty { flex: 1; align-content: start; }',
    '@media (max-width: 599px) {',
    '  #mp-home { margin-bottom: 20px; }',
    '  #mp-home .mp-row { gap: 14px; margin-bottom: 14px; }',
    '}',
    // Colour tokens for every Lumina widget: light by default, swapped when the portal is in dark mode.
    '.v-application { --mp-surface: #ffffff; --mp-tile: #ffffff; --mp-soft: #F6F4EF; --mp-soft-hover: #EFEBE2; --mp-line: #E8E5DE; --mp-text: #1A3D27; --mp-accent: #527D38; --mp-chip: #E8E5DE; --mp-chip-strong: #FBF3D5; --mp-btn: #527D38; --mp-btn-text: #ffffff; --mp-btn-hover: #1A3D27; }',
    '.v-application.theme--dark { --mp-surface: var(--portal-surface, #527D38); --mp-tile: rgba(255,255,255,.06); --mp-soft: rgba(255,255,255,.07); --mp-soft-hover: rgba(255,255,255,.12); --mp-line: rgba(232,229,222,.16); --mp-text: #E8E5DE; --mp-accent: #FDC60A; --mp-chip: rgba(253,198,10,.16); --mp-chip-strong: rgba(253,198,10,.2); --mp-btn: #FDC60A; --mp-btn-text: #1A3D27; --mp-btn-hover: #FFD43B; }',
    '[data-mp-hidden] { display: none !important; }'
  ].join('\n');
  document.head.appendChild(shared);

  // ---------------------------------------------------------------------------
  // Helpers that need nothing from the app
  // ---------------------------------------------------------------------------

  function warn(what, err) { console.warn('[MoxiePortal] ' + what, err); }
  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function svg(paths, size) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    node.setAttribute('width', size);
    node.setAttribute('height', size);
    node.setAttribute('viewBox', '0 0 24 24');
    node.setAttribute('fill', 'none');
    node.setAttribute('stroke', 'currentColor');
    node.setAttribute('stroke-width', '1.75');
    node.setAttribute('stroke-linecap', 'round');
    node.setAttribute('stroke-linejoin', 'round');
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('class', 'portal-icon');
    node.innerHTML = paths;
    return node;
  }

  function button(className, onClick) {
    var node = el('button', className);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  // A clickable list row in the portal's own style, with an optional status dot.
  function row(title, meta, dotColor, onClick) {
    var node = button('portal-action-row', onClick);
    var copy = el('span', 'action-row-copy');
    copy.appendChild(el('strong', null, title));
    if (meta) {
      var small = el('small');
      if (dotColor) {
        var dot = el('span', 'mp-dot');
        dot.style.background = dotColor;
        small.appendChild(dot);
      }
      small.appendChild(document.createTextNode(meta));
      copy.appendChild(small);
    }
    node.appendChild(copy);
    node.appendChild(svg(ICONS.chevron, 18));
    return node;
  }

  function empty(text) { return el('p', 'mp-empty', text); }

  function timeAgo(time) {
    var mins = Math.round((Date.now() - time) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    var days = Math.round(hours / 24);
    return days === 1 ? 'yesterday' : days + ' days ago';
  }

  // Seconds as h:mm, rounded to the nearest minute: 5400 -> "1:30".
  function hours(seconds) {
    var mins = Math.round((Number(seconds) || 0) / 60);
    var m = mins % 60;
    return Math.floor(mins / 60) + ':' + (m < 10 ? '0' : '') + m;
  }

  // ---------------------------------------------------------------------------
  // Registration. Works before the portal's app has been found.
  // ---------------------------------------------------------------------------

  var snippets = [];   // { fn, onlyFor, notFor } for every ready() call
  var active = null;   // { cleanups: [], styles: [] } while a matching client is active
  var portal = null;   // built in start()

  // True when a client's custom values satisfy a filter such as { ClientType: 'TNC' }.
  // A null filter matches everyone.
  function matches(filter, values) {
    if (!filter) return true;
    return Object.keys(filter).every(function (key) {
      return norm(values[key]) === norm(filter[key]);
    });
  }

  // ready(fn), or ready(fn, { onlyFor: { ClientType: 'TNC' } }) to narrow the client filter,
  // or ready(fn, { notFor: { ClientType: 'Retainer' } }) to skip clients whose fields match.
  function ready(fn, options) {
    if (typeof fn !== 'function') return;
    var snippet = { fn: fn, onlyFor: (options && options.onlyFor) || null, notFor: (options && options.notFor) || null };
    snippets.push(snippet);
    if (active) runSnippet(snippet);
  }

  function runSnippet(snippet) {
    var values = portal.clientValues();
    if (!matches(snippet.onlyFor, values)) return;
    if (snippet.notFor && matches(snippet.notFor, values)) return;
    var activation = active;
    try {
      var cleanup = snippet.fn(portal);
      if (typeof cleanup === 'function' && activation === active) activation.cleanups.push(cleanup);
    } catch (err) {
      warn('snippet failed', err);
    }
  }

  window.MoxiePortal = { ready: ready };

  // ---------------------------------------------------------------------------
  // Find the portal's Vue app (Vue 2 exposes it on #app.__vue__).
  // ---------------------------------------------------------------------------

  (function whenReady(tries) {
    var app = document.querySelector('#app');
    var vm = app && app.__vue__;
    if (vm && vm.$store && vm.$router && vm.$store.getters.getClientId) return start(vm.$store, vm.$router);
    if (tries < 100) setTimeout(function () { whenReady(tries + 1); }, 100);
  })(0);

  function start(store, router) {
    function go(path) { router.push(path).catch(function () {}); }
    function clientId() { return store.getters.getClientId; }
    function clientValues() {
      var ctx = store.state.clientPortalContext;
      var out = {};
      ((ctx && ctx.client && ctx.client.customValues) || []).forEach(function (cv) { out[cv.mappingKey] = cv.value; });
      return out;
    }
    function user() { return store.state.loggedInUser || {}; }
    function features() { return store.getters.getFeatures || {}; }

    function formatDue(value) {
      if (!value) return null;
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
      var date = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value);
      if (isNaN(date)) return null;
      var label = date.toLocaleDateString(store.state.locale || undefined, { month: 'short', day: 'numeric' });
      var today = new Date(); today.setHours(0, 0, 0, 0);
      return (date < today ? 'Overdue · was due ' : 'Due ') + label;
    }

    // An amount in the workspace currency, e.g. "$1,234.50".
    function money(amount) {
      var value = Number(amount) || 0;
      try {
        return new Intl.NumberFormat(store.state.locale || undefined, {
          style: 'currency', currency: store.state.defaultCurrency || 'USD'
        }).format(value);
      } catch (err) {
        return '$' + value.toFixed(2);
      }
    }

    // A card shell: header with icon, title, count badge and optional arrow to openPath.
    function card(opts) {
      var node = el('section', 'mp-card');
      var head = el('header', 'mp-head');
      var title = el('div', 'mp-title');
      var icon = el('span', 'mp-icon');
      icon.appendChild(svg(opts.icon || ICONS.folder, 20));
      title.appendChild(icon);
      title.appendChild(el('h3', null, opts.title));
      if (opts.count != null) title.appendChild(el('span', 'mp-count', String(opts.count)));
      head.appendChild(title);
      if (opts.openPath) {
        var open = button('mp-open', function () { go(opts.openPath); });
        open.setAttribute('aria-label', opts.title);
        open.appendChild(svg(ICONS.arrow, 18));
        head.appendChild(open);
      }
      node.appendChild(head);
      return node;
    }

    // Full-width link at the bottom of a card, e.g. "View whole task board".
    function footer(text, onClick) {
      var node = button('mp-footer', onClick);
      node.appendChild(el('span', null, text));
      node.appendChild(svg(ICONS.arrow, 18));
      return node;
    }

    function api(path) {
      var g = store.getters;
      return fetch(g.getPodUrl + 'api/v1/' + g.getAccountId + '/portal/' + g.getClientId + path, {
        headers: { Authorization: 'Bearer ' + store.state.accessToken }
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
    }

    // --- styles and hooks, all dropped on deactivation ------------------------
    var routeHooks = [];
    var domHooks = [];

    // Registrations are only accepted while a matching client is active, so there is
    // always an activation to clean them up. Late calls (after the client changed) are dropped.
    function style(css) {
      var node = document.createElement('style');
      node.textContent = css;
      if (!active) return node;
      document.head.appendChild(node);
      active.styles.push(node);
      return node;
    }
    function onRoute(fn) { if (active) routeHooks.push(fn); }
    function onDom(fn) { if (active) domHooks.push(fn); }
    function runHooks(list, what, args) {
      list.slice().forEach(function (fn) {
        try { fn.apply(null, args || []); } catch (err) { warn(what + ' hook failed', err); }
      });
    }

    // --- cached data, per client ---------------------------------------------
    var cache = {};

    function cached(key, make) {
      if (!cache[key]) {
        cache[key] = make().then(null, function (err) {
          delete cache[key];
          throw err;
        });
      }
      return cache[key];
    }

    function statusOf(type, statusId) {
      var list = type.statusList || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === statusId) return list[i];
      return null;
    }

    var tasks = {
      // Same rule the portal uses before it shows a project's task views.
      visible: function (project) {
        return !!project.active &&
          (project.portalAccess === 'Full access' || project.portalAccess === 'Read only') &&
          project.lifecycleStatus !== 'PAUSED' && project.lifecycleStatus !== 'CANCELED';
      },
      // Opens the task side panel; resolves when it closes. Falls back to the board.
      open: function (item) {
        return api('/deliverables/' + item.task.id).then(function (detail) {
          return store.state.globalModalController.openModal(
            { name: 'DeliverableDetail' },
            { origDeliverable: detail, project: item.project, statusList: item.statusList, subtasks: [] },
            true, false, 'right-panel'
          );
        }).then(function () { refreshHome(); }, function () {
          go('/projects/' + item.project.id + '?v=tasks');
        });
      }
    };

    var tickets = {
      // Same colour lookup the portal uses for ticket status dots. types is ticketSettings().
      statusColor: function (ticket, types) {
        var type = (types || []).filter(function (x) { return String(x.id) === String(ticket.type); })[0];
        var match = type && (type.statusColors || []).filter(function (c) { return c && c.status === ticket.status; })[0];
        return match && /^#[0-9a-f]{3,8}$/i.test(match.hexColor) ? match.hexColor : 'var(--v-accent-base)';
      }
    };

    var data = {
      refresh: function () { cache = {}; },
      projects: function () {
        return cached('projects', function () {
          return features().projectsEnabled ? api('/projects') : Promise.resolve([]);
        });
      },
      projectTypes: function () {
        return cached('projectTypes', function () {
          return features().projectsEnabled ? api('/projectTypes') : Promise.resolve([]);
        });
      },
      // Every task the viewer may see, as { task, project, status, statusList }.
      tasks: function () {
        return cached('tasks', function () {
          return Promise.all([data.projects(), data.projectTypes()]).then(function (res) {
            var me = user();
            var visible = {};
            res[0].forEach(function (p) { if (tasks.visible(p)) visible[p.id] = p; });
            return Promise.all(res[1].map(function (type) {
              return api('/deliverables?projectTypeId=' + encodeURIComponent(type.id)).then(function (list) {
                return list.filter(function (t) {
                  var p = visible[t.projectId];
                  if (!p || t.archived || t.isDeleted) return false;
                  if (p.portalAccessAssignedOnly && (t.assignedToList || []).indexOf(me.id) === -1) return false;
                  return true;
                }).map(function (t) {
                  return { task: t, project: visible[t.projectId], status: statusOf(type, t.statusId), statusList: type.statusList };
                });
              });
            }));
          }).then(function (groups) { return [].concat.apply([], groups); });
        });
      },
      waitingTasks: function () {
        return data.tasks().then(function (items) {
          var wanted = WAITING_STATUSES.map(norm);
          var waiting = items.filter(function (item) {
            var t = item.task;
            if (!item.status || item.status.complete || t.completed) return false;
            if (wanted.indexOf(norm(item.status.label)) !== -1) return true;
            if (!COUNT_CLIENT_ASSIGNED) return false;
            var who = t.assignedToList || t.assignedTo || [];
            if (!Array.isArray(who)) who = [who];
            return who.some(function (id) { return Number(id) < 0; });
          });
          waiting.sort(function (a, b) {
            var da = a.task.dueDate || '9999', db = b.task.dueDate || '9999';
            return da < db ? -1 : da > db ? 1 : a.task.name.localeCompare(b.task.name);
          });
          return waiting;
        });
      },
      tickets: function () {
        return cached('tickets', function () {
          if (!features().ticketsEnabled) return Promise.resolve([]);
          return api('/tickets?open=true').then(function (list) {
            var open = list.filter(function (t) { return t.open !== false && !t.archived; });
            open.sort(function (a, b) { return (Date.parse(b.updated) || 0) - (Date.parse(a.updated) || 0); });
            return open;
          });
        });
      },
      waitingTickets: function () {
        return data.tickets().then(function (list) {
          var wanted = TICKET_WAITING_STATUSES.map(norm);
          return list.filter(function (t) { return wanted.indexOf(norm(t.status)) !== -1; });
        });
      },
      ticketSettings: function () {
        return cached('ticketSettings', function () {
          return features().ticketsEnabled ? api('/tickets/settings') : Promise.resolve([]);
        });
      }
    };

    // --- home page cards -------------------------------------------------------
    var mounts = [];   // { name, replaces, render, node, seq }

    function onHomeRoute() { return router.currentRoute.path === '/welcome'; }

    // Finds one of the portal's own Home cards by Vue component name. "Tickets" is the
    // built-in Requests card; "Deliverables" without taskMode is the built-in "Projects"
    // card (tasks awaiting approval).
    function builtInCard(dashboard, componentName) {
      var cards = dashboard.querySelectorAll(':scope > .portal-action-card');
      for (var i = 0; i < cards.length; i++) {
        for (var vm = cards[i].__vue__; vm && vm.$el === cards[i]; vm = vm.$parent) {
          if (vm.$options.name === componentName && !vm.taskMode) return cards[i];
        }
      }
      return null;
    }

    function setHidden(wanted) {
      var current = document.querySelectorAll('[data-mp-hidden]');
      for (var i = 0; i < current.length; i++) {
        if (wanted.indexOf(current[i]) === -1) current[i].removeAttribute('data-mp-hidden');
      }
      wanted.forEach(function (node) {
        if (!node.hasAttribute('data-mp-hidden')) node.setAttribute('data-mp-hidden', '');
      });
    }

    function unplace(m) {
      if (m.node) { m.node.remove(); m.node = null; }
    }

    function clearHome() {
      mounts.forEach(function (m) { m.seq++; unplace(m); });
      var block = document.getElementById('mp-home');
      if (block) block.remove();
      setHidden([]);
    }

    // Rows of rendered cards: HOME_CARDS first, then any pasted card it does not name, one per row.
    function homeRows() {
      var byName = {};
      mounts.forEach(function (m) { if (m.node) byName[m.name] = m; });
      var rows = [];
      var seen = {};
      (HOME_CARDS || []).forEach(function (entry) {
        var names = Array.isArray(entry) ? entry : [entry];
        var row = [];
        names.forEach(function (name) {
          var m = byName[name];
          if (m && !seen[name]) { seen[name] = true; row.push(m); }
        });
        if (row.length) rows.push(row);
      });
      mounts.forEach(function (m) {
        if (m.node && !seen[m.name]) { seen[m.name] = true; rows.push([m]); }
      });
      return rows;
    }

    // Puts rendered cards where they belong. Cheap and idempotent; runs after every DOM change.
    function place() {
      if (!onHomeRoute()) { clearHome(); return; }
      var root = document.querySelector('.welcome-page');
      if (!root) return;
      var anchor = root.querySelector(':scope > .action-dashboard, :scope > .dashboard-loading, :scope > .dashboard-state, :scope > .upcoming-dashboard');
      var dashboard = root.querySelector(':scope > .action-dashboard');

      var rows = homeRows();
      var block = document.getElementById('mp-home');
      if (!rows.length) {
        if (block) block.remove();
      } else {
        if (!block) { block = el('div'); block.id = 'mp-home'; }
        var misplaced = anchor ? block.nextElementSibling !== anchor : block.parentElement !== root;
        if (misplaced) root.insertBefore(block, anchor);
        rows.forEach(function (row, i) {
          var rowNode = block.children[i];
          if (!rowNode) { rowNode = el('div', 'mp-row'); block.appendChild(rowNode); }
          row.forEach(function (m, j) {
            if (rowNode.children[j] !== m.node) rowNode.insertBefore(m.node, rowNode.children[j] || null);
          });
          while (rowNode.children.length > row.length) rowNode.lastElementChild.remove();
        });
        while (block.children.length > rows.length) block.lastElementChild.remove();
      }

      // Hide the built-in cards that our cards replace.
      var hidden = [];
      if (dashboard) {
        mounts.forEach(function (m) {
          var builtIn = m.node && m.replaces ? builtInCard(dashboard, m.replaces) : null;
          if (builtIn) hidden.push(builtIn);
        });
      }
      setHidden(hidden);
    }

    // Renders a card off-screen, then swaps it in, so cards never show half-filled.
    function renderCard(m) {
      var seq = ++m.seq;
      Promise.resolve().then(function () { return m.render(); }).then(function (node) {
        if (seq !== m.seq) return;
        if (!node) { unplace(m); place(); return; }
        node.id = 'mp-' + m.name;
        node.classList.add('mp-card');
        var old = m.node;
        m.node = node;
        if (old && old.parentNode) old.parentNode.replaceChild(node, old);
        place();
      }).then(null, function (err) {
        // Catches render rejections and anything the swap above threw (e.g. a non-element).
        if (seq !== m.seq) return;
        warn('card mp-' + m.name + ' failed', err);
        unplace(m);
        place();
      });
    }

    function renderHome() { if (active && onHomeRoute()) mounts.forEach(renderCard); }
    function refreshHome() { cache = {}; renderHome(); }

    var home = {
      mount: function (spec) {
        if (!active) return;
        if (!spec || !spec.name) { warn('home.mount needs a name', spec); return; }
        var m = {
          name: String(spec.name),
          replaces: spec.replaces || null,
          render: spec.render,
          node: null,
          seq: 0
        };
        mounts.push(m);
        if (onHomeRoute()) renderCard(m);
      },
      refresh: refreshHome
    };

    portal = {
      store: store, router: router, go: go,
      clientId: clientId, clientValues: clientValues, user: user, features: features,
      api: api, style: style, onRoute: onRoute, onDom: onDom,
      data: data, tasks: tasks, tickets: tickets, home: home,
      el: el, svg: svg, button: button, card: card, row: row, empty: empty, footer: footer,
      norm: norm, timeAgo: timeAgo, formatDue: formatDue, money: money, hours: hours, icons: ICONS
    };

    // --- lifecycle -----------------------------------------------------------
    function passes() { return matches(CLIENT_FILTER, clientValues()); }

    function activate() {
      active = { cleanups: [], styles: [] };
      snippets.slice().forEach(function (snippet) { runSnippet(snippet); });
    }

    function deactivate() {
      if (!active) return;
      var finished = active;
      active = null;
      finished.cleanups.forEach(function (fn) {
        try { fn(); } catch (err) { warn('cleanup failed', err); }
      });
      finished.styles.forEach(function (node) { node.remove(); });
      routeHooks = [];
      domHooks = [];
      clearHome();
      mounts = [];
      cache = {};
    }

    function sync() {
      deactivate();
      if (passes()) activate();
    }

    // --- one observer and one route hook for everyone ------------------------
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        place();
        runHooks(domHooks, 'onDom');
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    router.afterEach(function (to, from) {
      setTimeout(function () {
        if (to.path === '/welcome') refreshHome(); else place();
        runHooks(routeHooks, 'onRoute', [to, from]);
      }, 0);
    });

    store.watch(function () { return clientId() + '|' + JSON.stringify(clientValues()); }, sync);
    sync();
  }
})();



/* --------------------------------------------------------------------------
 * 2. CUSTOM CSS — Lumina brand colours
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: custom CSS.
 * Adds your own style rules to the portal, for every client or only for the clients you
 * name. Paste below the MoxiePortal parent script. */
(function () {
  // One rule per line, each inside quotes and ending with a comma. Use double quotes
  // inside a rule, e.g. url("https://example.com/bg.png").
  // The portal takes most of its colours from CSS variables set on the app container, so
  // a '#app { --name: value !important; }' line changes everything that uses that variable.
  // See docs/css-variables.md for the list. The lines below recolour the left menu;
  // replace them with your own.
  var CSS = [
    /* Lumina Advisory brand colours */
    '#app { --v-sidebar-base: #1A3D27 !important; }',
    '#app { --brand-primary: #527D38 !important; }',
    '#app { --brand-accent: #FDC60A !important; }',
    '#left-nav .portal-nav-link.is-active::before { border-left-color: #FDC60A !important; }',
    '#left-nav .portal-nav-link.is-active { color: #FDC60A !important; }',
    /* Accent button colour */
    '.v-btn.primary { background-color: #527D38 !important; border-color: #527D38 !important; }',
    '.v-btn.primary:hover { background-color: #1A3D27 !important; border-color: #1A3D27 !important; }',
    /* Website-style refresh (Dec 2026): brand colours and fonts, website shapes */
    '#app { --v-sidebar-base: #527D38 !important; }',
    '.v-main h1, .v-main .page-title, .mp-cg h3, .mp-rg h3, #mp-greeting h2 { font-family: Fraunces, Georgia, serif !important; font-weight: 600 !important; letter-spacing: -0.01em; }',
    '.v-btn:not(.v-btn--icon):not(.v-btn--fab):not(.v-btn--round) { border-radius: 999px !important; }',
    'html body #mp-home #mp-greeting { border-radius: 28px !important; background: radial-gradient(circle at 88% 10%, rgba(253,198,10,.45) 0%, rgba(253,198,10,.14) 28%, rgba(253,198,10,0) 55%), #527D38 !important; }',
    'html body #mp-greeting h2 { font-size: 34px !important; line-height: 1.1 !important; }',
    'html body #mp-greeting .mp-g-btn { border-radius: 999px !important; padding: 12px 24px !important; }',
    'html body #mp-greeting .mp-g-panel { border-radius: 22px !important; }',
    'html body .mp-card { border: 0 !important; border-radius: 22px !important; box-shadow: 0 1px 2px rgba(26,61,39,.05), 0 10px 30px rgba(26,61,39,.06) !important; }',
    'html body .mp-card .mp-icon { border-radius: 50% !important; background: var(--mp-chip-strong) !important; color: var(--mp-accent) !important; }',
    'html body .mp-rg, html body .mp-cg { border: 0 !important; border-radius: 26px !important; box-shadow: 0 1px 2px rgba(26,61,39,.05), 0 10px 30px rgba(26,61,39,.06); }',
    'html body .mp-rg h3, html body .mp-cg h3 { font-size: 26px !important; }',
    'html body .mp-rg-item, html body .mp-cg-item { border-radius: 18px !important; }',
    'html body .mp-cg-btn { border-radius: 999px !important; }',
    '#left-nav .need-help, #left-nav [class*="mp-help"] { border-radius: 18px !important; }'
  ];
  // Brand fonts (Fraunces headlines, Inter body, Space Grotesk accents), loaded once.
  if (!document.getElementById('lumina-fonts')) {
    var lf = document.createElement('link');
    lf.id = 'lumina-fonts'; lf.rel = 'stylesheet';
    lf.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Space+Grotesk:wght@500;600&display=swap';
    document.head.appendChild(lf);
  }
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  // White logo in the green left menu, made the same way as the website header
  // (a white filter over the colour logo uploaded in Moxie).
  var PORTAL_LOGO_ID = '3f8e73d9-2f6c-4417-b7b7-8d3e72b0f2ea'; // the colour logo uploaded in Moxie

  MoxiePortal.ready(function (portal) {
    portal.style(CSS.join('\n'));
    // Only where the logo sits on a dark background (the green menu), never on white.
    function onDark(el) {
      for (var n = el; n && n !== document.body; n = n.parentElement) {
        var m = getComputedStyle(n).backgroundColor.match(/\d+(\.\d+)?/g);
        if (m && (m.length < 4 || +m[3] > 0)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 110;
      }
      return false;
    }
    function whiteLogo() {
      var imgs = document.querySelectorAll('img.brand-logo, #left-nav img');
      for (var i = 0; i < imgs.length; i++) {
        var src = imgs[i].getAttribute('src') || '';
        if (src.indexOf(PORTAL_LOGO_ID) > -1) imgs[i].style.filter = onDark(imgs[i]) ? 'brightness(0) invert(1)' : '';
      }
    }
    portal.onDom(whiteLogo);
    whiteLogo();
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 3. GREETING BAND — 'Hi {name}, here's where things stand'
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: "Where things stand" greeting band on Home.
 * A full-width band at the top of Home, in the left menu's colour. Left: "Hi {first name},
 * here's where things stand.", a sentence counting what is waiting on the client ("3 items
 * need something from you: 2 to approve and 1 request reply."), two buttons and a status
 * line. Right: a "Next up" panel with the next booked meeting (or the soonest-due waiting
 * task when nothing is booked) and one progress bar per active project: retainer hours used
 * this month for retainer projects, otherwise time until the due date, otherwise tasks done.
 * Put 'greeting' first in the parent's HOME_CARDS so the band opens the page.
 * Paste below the MoxiePortal parent script. */
(function () {
  var HEADLINE = 'Hi {name}, here\'s where things stand.';
  var EMPTY_HEADLINE = 'Hi {name}, nothing needs you right now.';
  var EMPTY_TEXT = 'Nothing is waiting on you. When something does, it shows up here first.';
  var PRIMARY = 'See what\'s waiting';   // scrolls to the Waiting on you card
  var PRIMARY_EMPTY = 'See your projects';
  var SECONDARY = 'Schedule a call';
  // Where the secondary button and the "pick a time" link go.
  // Portal page where clients book (Moxie's built-in Meetings tab).
  var SCHEDULE_PATH = '/meetings/schedulers';
  var PANEL_TITLE = 'Next up';
  var NO_CALL = 'No call booked';
  var PICK_TIME = 'pick a time';
  // How each waiting task status reads in the sentence: "2 to approve, 1 to send".
  // Keys are status labels from the parent's WAITING_STATUSES (case is ignored).
  var VERBS = { 'Client Approval': 'to approve', 'Awaiting Client': 'to review' };
  var VERB_DEFAULT = 'to complete';
  var TICKET_NOUN = ['request reply', 'request replies'];
  // Client custom-field mapping key holding a monthly retainer cap in hours. Clients without
  // a value get no hours bar.
  var RETAINER_FIELD = 'RetainerHours';
  // Project type names whose projects show the hours bar (when the client has a cap).
  var RETAINER_TYPES = [];
  // Hide the portal's own Home heading and welcome banner, so the band opens the page.
  var HIDE_HEADING = true;
  var HIDE_WELCOME = true;
  // Show the waving mascot beside the greeting. He is left out when something is overdue.
  var SHOW_MASCOT = true;
  // Colours. The defaults follow the portal's menu colour and accent.
  var BAND_BACKGROUND = '#527D38';
  var BAND_TEXT = '#ffffff';
  var ACCENT = '#FDC60A';
  var ACCENT_TEXT = '#1A3D27';
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  var CSS = [
    '#mp-greeting { --mp-g-bg: ' + BAND_BACKGROUND + '; --mp-g-text: ' + BAND_TEXT + '; --mp-g-accent: ' + ACCENT + '; --mp-g-accent-text: ' + ACCENT_TEXT + '; }',
    // The parent lays every card out as a column; this one has its own layout, so the overrides are !important.
    '#mp-home #mp-greeting { display: flex !important; flex-direction: column !important; gap: 22px; box-sizing: border-box; padding: 32px 36px; border: 0 !important; border-radius: 18px !important; background: var(--mp-g-bg) !important; color: var(--mp-g-text); box-shadow: none !important; text-align: left; }',
    '#mp-greeting .mp-g-row { display: flex; flex-wrap: wrap; align-items: stretch; justify-content: space-between; gap: 28px; }',
    '#mp-greeting .mp-g-left { flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 28px; padding-right: 8px; }',
    '#mp-greeting .mp-g-top { display: flex; flex-direction: column; gap: 12px; }',
    '#mp-greeting .mp-g-eyebrow { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; opacity: .75; }',
    '#mp-greeting h2 { margin: 10px 0 0; font-size: 26px; font-weight: 700; line-height: 1.25; letter-spacing: -0.015em; color: var(--mp-g-text); max-width: 560px; }',
    '#mp-greeting .mp-g-text { margin: 0; font-size: 16px; line-height: 1.65; opacity: .85; max-width: 520px; }',
    '#mp-greeting .mp-g-buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }',
    '#mp-greeting .mp-g-btn { display: inline-flex; align-items: center; padding: 11px 22px; border: 1.5px solid var(--mp-g-accent); border-radius: var(--brand-button-radius, 8px); background: var(--mp-g-accent); color: var(--mp-g-accent-text); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }',
    '#mp-greeting .mp-g-btn:hover { filter: brightness(.95); }',
    '#mp-greeting .mp-g-btn.is-ghost { background: transparent; color: var(--mp-g-text); }',
    '#mp-greeting .mp-g-btn.is-ghost:hover { background: rgba(255,255,255,.1); filter: none; }',
    '#mp-greeting .mp-g-status { padding-top: 16px; border-top: 1px solid rgba(255,255,255,.2); font-size: 14px; opacity: .7; }',
    // The frosted panel.
    '#mp-greeting .mp-g-panel { flex: 1 1 320px; max-width: 440px; min-width: 0; box-sizing: border-box; padding: 18px 22px 10px; border-radius: 14px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); box-shadow: inset 0 1px 0 rgba(255,255,255,.14); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); display: flex; flex-direction: column; gap: 6px; }',
    '#mp-greeting .mp-g-next { display: flex; flex-direction: column; gap: 4px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,.14); }',
    '#mp-greeting .mp-g-next strong { font-size: 16px; font-weight: 700; }',
    '#mp-greeting .mp-g-next span { font-size: 14px; opacity: .75; }',
    '#mp-greeting .mp-g-next small { font-size: 13px; opacity: .75; margin-top: 2px; }',
    '#mp-greeting .mp-g-next button { color: var(--mp-g-accent); background: none; border: 0; padding: 0; font: inherit; cursor: pointer; }',
    '#mp-greeting .mp-g-bar { display: flex; flex-direction: column; gap: 6px; padding: 10px 0 4px; }',
    '#mp-greeting .mp-g-bar-head { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }',
    '#mp-greeting .mp-g-bar-head span { opacity: .75; }',
    '#mp-greeting .mp-g-bar-head b { font-weight: 600; white-space: nowrap; }',
    '#mp-greeting .mp-g-track { height: 6px; border-radius: 9999px; background: rgba(255,255,255,.14); overflow: hidden; }',
    '#mp-greeting .mp-g-fill { height: 100%; border-radius: 9999px; background: var(--mp-g-accent); }',
    '#mp-greeting .mp-g-bar small { font-size: 13px; opacity: .65; }',
    '#mp-greeting .mp-g-hello { display: flex; align-items: center; gap: 20px; }',
    '#mp-greeting .mp-g-hello > .mp-g-top { flex: 1 1 0; min-width: 0; }',
    '#mp-greeting .mp-g-bird { flex: none; width: 190px; height: auto; margin-left: -14px; }',
    // Not enough room beside the text: he sits above it instead.
    '@media (max-width: 1320px) { #mp-greeting .mp-g-hello { flex-direction: column; align-items: flex-start; gap: 6px; } #mp-greeting .mp-g-bird { width: 150px; margin-left: -8px; } #mp-greeting .mp-g-hello > .mp-g-top { flex: none; width: 100%; } }',
    '@media (max-width: 599px) { #mp-home #mp-greeting { padding: 24px 20px; } #mp-greeting .mp-g-panel { max-width: none; } #mp-greeting .mp-g-hello { flex-direction: column; align-items: flex-start; gap: 6px; } #mp-greeting .mp-g-bird { width: 130px; margin-left: -8px; } #mp-greeting .mp-g-hello > .mp-g-top { flex: none; width: 100%; } }'
  ].join('\n');

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // "4 items need something from you: 2 to approve, 1 to send and 1 request reply."
  function sentence(portal, waiting, tickets) {
    var byVerb = {};
    var order = [];
    waiting.forEach(function (item) {
      var label = portal.norm(item.status.label);
      var verb = VERB_DEFAULT;
      Object.keys(VERBS).forEach(function (k) { if (portal.norm(k) === label) verb = VERBS[k]; });
      if (!byVerb[verb]) { byVerb[verb] = 0; order.push(verb); }
      byVerb[verb]++;
    });
    var parts = order.map(function (verb) { return byVerb[verb] + ' ' + verb; });
    if (tickets.length) parts.push(plural(tickets.length, TICKET_NOUN[0], TICKET_NOUN[1]));
    var total = waiting.length + tickets.length;
    var list = parts.length > 1 ? parts.slice(0, -1).join(', ') + (parts.length > 2 ? ',' : '') + ' and ' + parts[parts.length - 1] : parts[0];
    return plural(total, 'item needs', 'items need') + ' something from you: ' + list + '.';
  }

  // A date is its calendar day: "2026-10-31" and "2026-10-31T00:00:00.000Z" both mean Oct 31
  // (the same prefix match as the parent's formatDue; parsing the latter as UTC would put it on
  // Oct 30 west of Greenwich). No value is no date (new Date(null) would be 1970, which reads
  // as long overdue).
  function toDate(value) {
    if (!value) return null;
    var m = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value);
    return isNaN(d) ? null : d;
  }
  function fmtDate(portal, value, style) {
    var date = value instanceof Date ? value : toDate(value);
    if (!date) return null;
    var opts = style === 'time' ? { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : style === 'day' ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' };
    return date.toLocaleString(portal.store.state.locale || undefined, opts);
  }

  // Next booked meeting. The endpoint shape is not documented, so this is defensive: any
  // array whose items carry a start time works; anything else falls back to the next task.
  function nextMeeting(portal) {
    return portal.api('/meetings').then(function (list) {
      if (!Array.isArray(list)) return null;
      var now = Date.now();
      var next = null;
      list.forEach(function (m) {
        var start = m.startTime || m.start || m.dateStart || m.scheduledStart;
        var t = start ? new Date(start).getTime() : NaN;
        if (isNaN(t) || t < now) return;
        if (!next || t < next.t) next = { t: t, name: m.name || m.title || m.meetingTypeName || 'Meeting' };
      });
      return next;
    }, function () { return null; });
  }

  // Hours logged this calendar month (billable or not), for the retainer bar.
  function hoursThisMonth(entries) {
    var start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
    var secs = 0;
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var when = new Date(e.timerStart || e.date || 0);
      if (when >= start) secs += Number(e.duration) || 0;
    });
    return Math.round(secs / 360) / 10;
  }

  function daysBetween(from, to) { return Math.round((to - from) / 86400000); }
  function mondayOf(date) {
    var monday = new Date(date);
    monday.setDate(date.getDate() - (date.getDay() + 6) % 7);
    return monday;
  }

  function isDone(item) { return !!(item.task.completed || (item.status && item.status.complete)); }

  function bar(portal, panel, name, value, pct, caption) {
    var block = portal.el('div', 'mp-g-bar');
    var head = portal.el('div', 'mp-g-bar-head');
    head.appendChild(portal.el('span', null, name));
    head.appendChild(portal.el('b', null, value));
    block.appendChild(head);
    var track = portal.el('div', 'mp-g-track');
    var fill = portal.el('div', 'mp-g-fill');
    fill.style.width = Math.max(0, Math.min(100, Math.round(pct))) + '%';
    track.appendChild(fill);
    block.appendChild(track);
    if (caption) block.appendChild(portal.el('small', null, caption));
    panel.appendChild(block);
  }

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    if (HIDE_HEADING) portal.style('.welcome-page > header.welcome-heading { display: none !important; } .welcome-page #mp-home { margin-top: 8px; }');
    if (HIDE_WELCOME) {
      portal.style('.welcome-page section.welcome-message[data-mp-greeting-hidden] { display: none !important; }');
      portal.onDom(function () {
        document.querySelectorAll('.welcome-page section.welcome-message').forEach(function (sec) {
          if (!sec.hasAttribute('data-mp-greeting-hidden')) sec.setAttribute('data-mp-greeting-hidden', '');
        });
      });
    }
    portal.home.mount({
      name: 'greeting',
      render: function () {
        var f = portal.features();
        var cap = Number(portal.clientValues()[RETAINER_FIELD]);
        return Promise.all([
          f.projectsEnabled ? portal.data.waitingTasks() : [],
          portal.data.waitingTickets(), // resolves [] when tickets are off
          f.projectsEnabled ? portal.data.projects() : [],
          f.projectsEnabled ? portal.data.tasks() : [],
          f.projectsEnabled ? portal.data.projectTypes() : [],
          (f.timeEnabled && cap > 0 && RETAINER_TYPES.length) ? portal.api('/timer').then(null, function () { return []; }) : [],
          f.meetingsEnabled === false ? null : nextMeeting(portal)
        ]).then(function (res) {
          var waiting = res[0], tickets = res[1];
          var allTasks = res[3];
          var typeName = {};
          res[4].forEach(function (t) { typeName[t.id] = t.name; });
          // The Tech Stack project is a vendor inventory, not active work, so it is left out here.
          var projects = res[2].filter(portal.tasks.visible).filter(function (p) { return typeName[p.projectTypeId] !== 'Tech Stack'; });
          var meeting = res[6];
          var total = waiting.length + tickets.length;
          var name = (portal.user().firstName || '').trim() || 'there';
          var today = new Date(); today.setHours(0, 0, 0, 0);
          var overdue = waiting.filter(function (i) { var d = toDate(i.task.dueDate); return d && d < today; }).length;

          var band = portal.el('section');
          var row = portal.el('div', 'mp-g-row');

          // Left column
          var left = portal.el('div', 'mp-g-left');
          var top = portal.el('div', 'mp-g-top');
          top.appendChild(portal.el('p', 'mp-g-eyebrow', 'Week of ' + fmtDate(portal, mondayOf(today))));
          top.appendChild(portal.el('h2', null, (total ? HEADLINE : EMPTY_HEADLINE).replace('{name}', name)));
          top.appendChild(portal.el('p', 'mp-g-text', total ? sentence(portal, waiting, tickets) : EMPTY_TEXT));
          var buttons = portal.el('div', 'mp-g-buttons');
          var primary = portal.button('mp-g-btn', function () {
            // Something waiting: jump to the Waiting on you card. Nothing waiting: open Projects.
            var card = total && document.getElementById('mp-waiting');
            if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
            portal.go(portal.features().projectsEnabled ? '/projects' : '/requests');
          });
          primary.textContent = total ? PRIMARY : PRIMARY_EMPTY;
          buttons.appendChild(primary);
          var ghost = portal.button('mp-g-btn is-ghost', function () { portal.go(SCHEDULE_PATH); });
          ghost.textContent = SECONDARY;
          buttons.appendChild(ghost);
          top.appendChild(buttons);
          if (SHOW_MASCOT && !overdue) {
            var hello = portal.el('div', 'mp-g-hello');
            var bird = portal.el('img', 'mp-g-bird');
            bird.src = window.LUMINA_MASCOT + 'waving.webp';
            bird.alt = '';
            bird.width = 500; bird.height = 405;
            bird.onerror = function () { bird.remove(); };
            hello.appendChild(bird);
            hello.appendChild(top);
            left.appendChild(hello);
          } else {
            left.appendChild(top);
          }
          var status = [plural(projects.length, 'project active', 'projects active'), overdue ? plural(overdue, 'item overdue', 'items overdue') : 'nothing overdue', 'updated just now'].join(' · ');
          left.appendChild(portal.el('div', 'mp-g-status', status));
          row.appendChild(left);

          // Right: the frosted panel
          var panel = portal.el('div', 'mp-g-panel');
          panel.appendChild(portal.el('p', 'mp-g-eyebrow', PANEL_TITLE));
          var next = portal.el('div', 'mp-g-next');
          if (meeting) {
            next.appendChild(portal.el('strong', null, meeting.name));
            next.appendChild(portal.el('span', null, fmtDate(portal, new Date(meeting.t), 'time')));
          } else if (waiting.length) {
            var first = waiting[0];
            next.appendChild(portal.el('strong', null, first.task.name));
            next.appendChild(portal.el('span', null, [first.task.dueDate ? 'Due ' + fmtDate(portal, first.task.dueDate, 'day') : null, first.project.name].filter(Boolean).join(' · ')));
          } else {
            next.appendChild(portal.el('strong', null, 'Nothing waiting on you'));
          }
          if (!meeting) {
            var small = portal.el('small');
            small.appendChild(document.createTextNode(NO_CALL + ' · '));
            var pick = portal.button(null, function () { portal.go(SCHEDULE_PATH); });
            pick.textContent = PICK_TIME;
            small.appendChild(pick);
            next.appendChild(small);
          }
          panel.appendChild(next);

          // The cap is per client and the time entries are the client's, so retainer projects
          // share one hours bar.
          var retainerTypes = RETAINER_TYPES.map(portal.norm);
          var retainers = cap > 0 ? projects.filter(function (p) {
            return retainerTypes.indexOf(portal.norm(typeName[p.projectTypeId] || '')) !== -1;
          }) : [];
          if (retainers.length) {
            var used = hoursThisMonth(res[5]);
            var reset = new Date(today.getFullYear(), today.getMonth() + 1, 1);
            var label = retainers.length === 1 ? retainers[0].name + ' · retainer' : 'Retainer';
            bar(portal, panel, label, used + ' of ' + cap + ' h', used / cap * 100, 'Hours used this month · resets ' + fmtDate(portal, reset));
          }
          projects.forEach(function (p) {
            if (retainers.indexOf(p) !== -1) return;
            var mine = allTasks.filter(function (i) { return i.project.id === p.id; });
            var done = mine.filter(isDone).length;
            var tasksCaption = mine.length ? done + ' of ' + mine.length + ' tasks done' : null;
            var due = toDate(p.dueDate);
            if (due) {
              var start = toDate(p.startDate) || toDate(p.created) || today;
              var span = Math.max(1, daysBetween(start, due));
              var elapsed = daysBetween(start, today);
              var daysLeft = daysBetween(today, due);
              var value = daysLeft < 0 ? plural(-daysLeft, 'day over', 'days over') : daysLeft === 0 ? 'due today' : plural(daysLeft, 'day left', 'days left');
              var caption = [fmtDate(portal, start) + ' to ' + fmtDate(portal, due), tasksCaption].filter(Boolean).join(' · ');
              bar(portal, panel, p.name, value, elapsed / span * 100, caption);
            } else if (mine.length) {
              bar(portal, panel, p.name, done + ' of ' + mine.length + ' done', done / mine.length * 100, null);
            }
          });
          row.appendChild(panel);
          band.appendChild(row);
          return band;
        });
      }
    });
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 4. WAITING ON YOU — tasks and tickets needing client action
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: "Waiting on you" Home card.
 * Lists tasks whose status is one of the parent's WAITING_STATUSES and open tickets whose
 * status is one of its TICKET_WAITING_STATUSES, with a link to each project's task board.
 * Paste below the MoxiePortal parent script. */
(function () {
  var TITLE = 'Waiting on you';
  var EMPTY = 'Nothing is waiting on you right now.';
  var BOARD_LINK = 'View whole task board';
  var TICKET_PREFIX = 'Request #';
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  MoxiePortal.ready(function (portal) {
    portal.home.mount({
      name: 'waiting',
      render: function () {
        var features = portal.features();
        if (!features.projectsEnabled && !features.ticketsEnabled) return false;
        return Promise.all([
          features.projectsEnabled ? portal.data.waitingTasks() : [],
          features.projectsEnabled ? portal.data.projects() : [],
          portal.data.waitingTickets(), // resolves [] when tickets are off
          portal.data.ticketSettings() // resolves [] when tickets are off
        ]).then(function (res) {
          var waiting = res[0];
          var boards = res[1].filter(portal.tasks.visible);
          var tickets = res[2];
          var types = res[3];
          boards.sort(function (a, b) { return a.name.localeCompare(b.name); });

          var total = waiting.length + tickets.length;
          var card = portal.card({ title: TITLE, icon: portal.icons.tasks, count: total });
          if (!total) {
            card.appendChild(portal.empty(EMPTY));
          } else {
            var list = portal.el('div', 'mp-list');
            // Tickets first (newest activity first), then tasks (soonest due first).
            tickets.forEach(function (t) {
              var meta = TICKET_PREFIX + t.ticketNumber + ' · ' + t.status;
              list.appendChild(portal.row(t.subject, meta, portal.tickets.statusColor(t, types), function () { portal.go('/requests/' + t.id); }));
            });
            waiting.forEach(function (item) {
              var meta = [item.status.label, item.project.name, portal.formatDue(item.task.dueDate)].filter(Boolean).join(' · ');
              list.appendChild(portal.row(item.task.name, meta, item.status.hexColor, function () { portal.tasks.open(item); }));
            });
            card.appendChild(list);
          }
          // One board link per project; name the project only when there is more than one.
          var several = boards.length > 1;
          boards.forEach(function (p) {
            var text = several ? BOARD_LINK + ' (' + p.name + ')' : BOARD_LINK;
            card.appendChild(portal.footer(text, function () { portal.go('/projects/' + p.id + '?v=tasks'); }));
          });
          return card;
        });
      }
    });
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 5. NEED HELP? — frosted box in left nav
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: "Need help?" box in the left menu.
 * Adds a small frosted block under the menu links: a title, a line about response times, a
 * link to the help desk and, when the welcome-tour snippet is pasted too, a link that replays
 * the tour. Hidden while the menu is collapsed to icons.
 * Paste below the MoxiePortal parent script. */
(function () {
  var TITLE = 'Need help?';
  var TEXT = 'Find step-by-step guides in the Help Center, or open a request for help.';
  var HELP_LINK = 'Browse the Help Center →';
  var HELP_PATH = '/pages/help-center';
  var LINK = 'Open a request →';
  var LINK_PATH = '/requests';
  // Shown only when the welcome-tour snippet is pasted too (in any order); '' hides it.
  var TOUR_LINK = 'Replay the welcome tour';
  // Link colour. The default follows the menu's own text colour, so it works on light and
  // dark menus; set e.g. '#F4B4A8' for a coloured link.
  var LINK_COLOR = '#FDC60A';
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  var CSS = [
    '.mp-help { box-sizing: border-box; margin: 8px 12px 12px; padding: 14px 16px; border-radius: 12px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); box-shadow: inset 0 1px 0 rgba(255,255,255,.14); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); color: var(--portal-nav-text, inherit); display: flex; flex-direction: column; gap: 8px; text-align: left; }',
    '.mp-help-title { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 10px; }',
    '.mp-help-title img { flex: none; width: 40px; height: 40px; border-radius: 50%; }',
    '.mp-help-text { font-size: 13px; line-height: 1.5; color: var(--portal-nav-muted, inherit); }',
    '.mp-help-link { margin-top: 4px; padding: 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 600; color: ' + LINK_COLOR + '; text-align: left; cursor: pointer; }',
    '.mp-help-link:hover { text-decoration: underline; }',
    '.mp-help[data-collapsed] { display: none; }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    // The link goes to the help desk by default; with tickets off there is nothing to open.
    if (LINK_PATH.indexOf('/requests') === 0 && !portal.features().ticketsEnabled) return;
    portal.style(CSS);
    var live = true;

    function build() {
      var box = portal.el('aside', 'mp-help');
      var title = portal.el('div', 'mp-help-title');
      var face = portal.el('img');
      face.src = window.LUMINA_MASCOT + 'head.webp';
      face.alt = '';
      face.width = 40; face.height = 40;
      face.onerror = function () { face.remove(); };
      title.appendChild(face);
      title.appendChild(portal.el('span', null, TITLE));
      box.appendChild(title);
      box.appendChild(portal.el('div', 'mp-help-text', TEXT));
      if (HELP_LINK) {
        var help = portal.button('mp-help-link', function () { portal.go(HELP_PATH); });
        help.textContent = HELP_LINK;
        box.appendChild(help);
      }
      var link = portal.button('mp-help-link', function () { portal.go(LINK_PATH); });
      link.textContent = LINK;
      box.appendChild(link);
      return box;
    }

    // The tour link follows window.MoxiePortalTour, which welcome-tour sets up whether it is
    // pasted above or below this snippet.
    function syncTour(box) {
      var tour = box.querySelector('.mp-help-tour');
      var want = !!(TOUR_LINK && window.MoxiePortalTour);
      if (want && !tour) {
        tour = portal.button('mp-help-link mp-help-tour', function () { if (window.MoxiePortalTour) window.MoxiePortalTour.open(); });
        tour.textContent = TOUR_LINK;
        box.appendChild(tour);
      } else if (!want && tour) {
        tour.remove();
      }
    }

    function remove() { var b = document.querySelector('.mp-help'); if (b) b.remove(); }

    function sync() {
      var group = document.querySelector('#left-nav .rail-navigation .navigation-group');
      if (!live || !group) { remove(); return; }
      var box = document.querySelector('.mp-help') || build();
      if (group.nextElementSibling !== box) group.after(box);
      syncTour(box);
      // Follow the menu's collapsed (icon-only) mode. Attributes are only written when they
      // change, because DOM changes wake the parent's hook.
      var anyLink = group.querySelector('.portal-nav-link');
      var collapsed = !!(anyLink && anyLink.classList.contains('is-collapsed'));
      if (box.hasAttribute('data-collapsed') !== collapsed) {
        if (collapsed) box.setAttribute('data-collapsed', ''); else box.removeAttribute('data-collapsed');
      }
    }

    portal.onDom(sync);
    portal.onRoute(sync);
    sync();

    return function () { live = false; remove(); };
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 6. WELCOME TOUR — first-visit guided tour
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: first-login welcome tour + login webhook.
 * On a client's FIRST visit it opens a guided tour that dims the page and lights up each part
 * in turn, with an optional video (Tella, Loom, YouTube: any embed URL) offered on the first card. "First visit" is judged by a client custom field that your
 * automation sets after the first login, plus a localStorage marker so the modal does not
 * repeat before the field is set.
 * Optionally, once per browser session, it POSTs a small JSON event to a webhook (Make,
 * Zapier, anything that accepts JSON): "first_login" on the first visit, "login" after that.
 * The automation side is two steps: Webhook, then Moxie "Update client" setting the field
 * named in ONBOARDED_FIELD to "Yes". The portal reads custom fields at sign-in, so the flag
 * takes effect on the client's next visit.
 * Other snippets can reopen the modal with window.MoxiePortalTour.open() (present while
 * SHOW_TOUR is on), and can listen for the "mp:tour-done" window event, fired when the client
 * closes it.
 * Paste below the MoxiePortal parent script. */
(function () {
  // Webhook that receives the login events, e.g. 'https://hook.us1.make.com/xxxxxxxx'.
  // Empty sends nothing.
  var WEBHOOK_URL = '';
  // Client custom-field mapping key your automation sets to "Yes" after the first login.
  var ONBOARDED_FIELD = 'accessed_portal';
  // Video embed URL, e.g. 'https://www.tella.tv/video/XXXXXXXX/embed'. When set, the first
  // card also offers the video.
  var VIDEO_URL = '';
  // The video's height as a percentage of its width: '56.25%' for 16:9. Tella and Loom embed
  // codes include it as the wrapper's padding-bottom.
  var VIDEO_RATIO = '56.25%';
  var TITLE = 'Portal tour';
  var BUTTON = 'Got it, let\'s go';
  var START = 'Show me around';
  var SKIP = 'Skip the tour';
  var WATCH = 'Watch the video instead';
  // false = webhook events only, never the modal.
  var SHOW_TOUR = true;
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  // Each step lights up a real part of the portal. `target` is a CSS selector on Home;
  // `menu` is one or more left-menu labels (any that exist are lit together). A step is
  // skipped when its part is turned off for the client. No target = a centred card.
  var STEPS = [
    { pose: 'waving', title: 'Welcome to your Lumina Advisory portal', text: 'Everything about your work with Lumina Advisory is in one place. This quick tour shows where to find it.' },
    { target: '#mp-greeting', title: 'Start here', text: 'Each visit opens with what needs your attention, your next call, and how your projects are moving.' },
    { target: '#mp-quicklinks', title: 'Quick links', text: 'Jump to the Help Center, book a call, or see what Lumina can source for you.' },
    { target: '#mp-waiting', title: 'Anything waiting on you', text: 'Tasks to finish and requests that need your reply show up here. An empty card means you\'re all caught up.' },
    { menu: ['Projects'], title: 'Projects', text: 'See every project, its tasks, and its timeline.' },
    { menu: ['Submit a Request', 'Requests'], title: 'Submit a Request', text: 'Need help, a new vendor, or have feedback to share? Start a request here and follow it until it\'s done.' },
    { menu: ['Files', 'Invoices', 'Agreements'], title: '{items}', text: 'Your documents and billing live here, ready whenever you need them.' },
    { menu: ['Book a Call', 'Meetings'], title: 'Book a Call', text: 'Pick a time that works for you. Your next call shows on Home.' },
    { target: '.mp-help', title: 'Need a hand?', text: 'The Help Center has step-by-step guides. You can replay this tour from here anytime.' },
    { pose: 'celebrating', title: 'You\'re all set', text: 'Questions anytime: support@theluminaadvisory.com, or call or text (765) 577-6646, Monday to Friday, 9 to 5 Eastern.' }
  ];

  var CSS = [
    '.mp-tour-backdrop { position: fixed; inset: 0; z-index: 9999; overflow: hidden; font-size: 16px; }',
    '.mp-tour-backdrop.is-centred { background: rgba(9,28,18,.66); }',
    '.mp-tour-light { position: fixed; border-radius: 18px; box-shadow: 0 0 0 4px #FDC60A, 0 0 34px 8px rgba(253,198,10,.45), 0 0 0 200vmax rgba(9,28,18,.66); transition: left .5s cubic-bezier(.22,1,.36,1), top .5s cubic-bezier(.22,1,.36,1), width .5s cubic-bezier(.22,1,.36,1), height .5s cubic-bezier(.22,1,.36,1); pointer-events: none; }',
    '.mp-tour-backdrop.is-centred .mp-tour-light { display: none; }',
    '.mp-tour-light::after { content: ""; position: absolute; inset: -4px; border-radius: 22px; border: 3px solid #FDC60A; animation: mp-tour-pulse 1.8s ease-out .5s infinite; }',
    '.mp-tour-veil { position: absolute; background: rgba(9,28,18,.66); }',
    '@keyframes mp-tour-pulse { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.06); } }',
    '.mp-tour { box-sizing: border-box; position: fixed; width: 380px; max-width: calc(100vw - 24px); padding: 22px 24px 20px; border-radius: 22px; background: #fff; color: #1A3D27; box-shadow: 0 18px 50px rgba(0,0,0,.34); text-align: left; transition: left .5s cubic-bezier(.22,1,.36,1), top .5s cubic-bezier(.22,1,.36,1); }',
    // He perches on the card's top edge.
    '.mp-tour-bird { position: absolute; right: 18px; bottom: calc(100% - 13px); width: 148px; height: auto; pointer-events: none; }',
    '.is-centred .mp-tour { width: 460px; padding: 28px 30px 26px; }',
    '.is-centred .mp-tour-bird { width: 230px; right: auto; left: 50%; transform: translateX(-50%); bottom: calc(100% - 20px); }',
    '.mp-tour h2 { margin: 0 34px 8px 0; font: 600 24px/1.2 Fraunces, Georgia, serif; letter-spacing: -0.01em; color: #1A3D27; }',
    '.is-centred .mp-tour h2 { font-size: 30px; }',
    '.mp-tour p { margin: 0; font-size: 16px; line-height: 1.55; color: #2B4636; }',
    '.mp-tour-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 18px; }',
    '.mp-tour button { font: inherit; cursor: pointer; }',
    '.mp-tour-btn { min-height: 44px; padding: 0 22px; border: 0; border-radius: 999px; background: #527D38; color: #fff; font-weight: 600 !important; }',
    '.mp-tour-btn:hover { background: #1A3D27; }',
    '.mp-tour-link { min-height: 44px; padding: 0 4px; border: 0; background: none; color: #47702F; font-weight: 600 !important; font-size: 15px !important; }',
    '.mp-tour-link:hover { text-decoration: underline; }',
    '.mp-tour-count { margin-left: auto; font-size: 14px; color: #4B5D50; }',
    '.mp-tour-close { position: absolute; top: 12px; right: 12px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; color: #4B5D50; font-size: 22px !important; line-height: 1; }',
    '.mp-tour-close:hover { background: #F4F3EF; }',
    '.mp-tour button:focus-visible { outline: 3px solid #FDC60A; outline-offset: 2px; }',
    '.mp-tour-video { position: relative; margin-top: 16px; padding-top: ' + VIDEO_RATIO + '; border-radius: 12px; overflow: hidden; background: #111; }',
    '.mp-tour-video iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }',
    '.is-video .mp-tour { width: 760px; } .is-video .mp-tour-bird { display: none; }',
    '@media (max-width: 719px) { .mp-tour, .is-centred .mp-tour { width: calc(100vw - 24px); padding: 20px; } .mp-tour-bird { width: 112px; } .is-centred .mp-tour-bird { width: 190px; } }',
    '@media (prefers-reduced-motion: reduce) { .mp-tour, .mp-tour-light { transition: none; } .mp-tour-light::after { animation: none; } }'
  ].join('\n');

  function storageGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function storageSet(key, value) { try { window.localStorage.setItem(key, value); } catch (e) {} }
  function sessionGet(key) { try { return window.sessionStorage.getItem(key); } catch (e) { return null; } }
  function sessionSet(key, value) { try { window.sessionStorage.setItem(key, value); } catch (e) {} }

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    var clientId = portal.clientId();
    var user = portal.user();
    var sessionKey = 'mp-login-sent:' + clientId;

    function send(event) {
      if (!WEBHOOK_URL) return;
      var body = {
        event: event,
        clientId: clientId,
        contactId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        when: new Date().toISOString(),
        page: location.pathname
      };
      try {
        fetch(WEBHOOK_URL, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
          .catch(function () {});
      } catch (e) {}
    }

    // "Done" means the client has been through the welcome (modal closed, or no modal to show).
    function markDone() {
      storageSet('mp-tour-done:' + clientId, '1');
      try { window.dispatchEvent(new CustomEvent('mp:tour-done', { detail: { clientId: clientId } })); } catch (e) {}
    }

    var tour = null;   // { backdrop, stop } while the tour is open
    function removeTour() {
      if (!tour) return;
      var t = tour;
      tour = null;
      t.stop();
      t.backdrop.remove();
      document.documentElement.style.overflow = t.overflow;
      if (t.returnTo && t.returnTo.isConnected) t.returnTo.focus();
    }
    function closeTour() { removeTour(); markDone(); }

    function menuLinks() { return [].slice.call(document.querySelectorAll('#left-nav .portal-nav-link')); }
    function labelOf(link) {
      return (link.getAttribute('aria-label') || (link.querySelector('.nav-label') || link).textContent || '').trim();
    }
    function shown(node) {
      var b = node.getBoundingClientRect();
      return b.width > 4 && b.height > 4 && b.right > 4 && b.left < window.innerWidth - 4;
    }
    // The parts of the page a step lights up, looked up fresh because cards re-render.
    function partsOf(step) {
      if (step.target) return [].slice.call(document.querySelectorAll(step.target)).slice(0, 1);
      if (step.menu) return menuLinks().filter(function (l) { return step.menu.indexOf(labelOf(l)) !== -1; });
      return [];
    }
    function joinNames(list) {
      return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
    }
    // Steps for this client: drop any whose part is switched off. When the menu is folded
    // away (phones), its steps stay as plain cards.
    function stepsNow() {
      return STEPS.filter(function (step) {
        if (!step.target && !step.menu) return true;
        if (step.target) return partsOf(step).some(shown);
        return partsOf(step).length > 0;
      });
    }

    function openTour() {
      if (tour) return;
      // The tour points at Home, so go there first and wait for its cards.
      if (portal.router.currentRoute.path !== '/welcome') portal.go('/welcome');
      (function whenHome(tries) {
        var ready = document.getElementById('mp-greeting') && document.getElementById('mp-quicklinks');
        if (ready || tries >= 40) return startTour();
        setTimeout(function () { whenHome(tries + 1); }, 100);
      })(0);
    }

    function startTour() {
      if (tour) return;
      var steps = stepsNow(), at = 0, frame = 0, moved = '';
      var backdrop = portal.el('div', 'mp-tour-backdrop is-centred');
      var light = portal.el('div', 'mp-tour-light');
      var card = portal.el('div', 'mp-tour');
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      card.setAttribute('aria-label', TITLE);
      var bird = portal.el('img', 'mp-tour-bird');
      bird.alt = '';
      bird.width = 500; bird.height = 405;   // keeps his shape while the picture loads
      bird.onerror = function () { bird.style.visibility = 'hidden'; };
      var words = portal.el('div');
      words.setAttribute('aria-live', 'polite');
      var titleEl = portal.el('h2');
      var textEl = portal.el('p');
      words.appendChild(titleEl);
      words.appendChild(textEl);
      var close = portal.button('mp-tour-close', closeTour);
      close.setAttribute('aria-label', 'Close the tour');
      close.textContent = '\u00d7';
      var actions = portal.el('div', 'mp-tour-actions');
      var next = portal.button('mp-tour-btn', function () { if (at < steps.length - 1) goTo(at + 1); else closeTour(); });
      var back = portal.button('mp-tour-link', function () { goTo(at - 1); });
      back.textContent = 'Back';
      var skip = portal.button('mp-tour-link', closeTour);
      skip.textContent = SKIP;
      var watch = portal.button('mp-tour-link', function () {
        backdrop.classList.add('is-video');
        watch.style.display = 'none';
        var box = portal.el('div', 'mp-tour-video');
        var f = portal.el('iframe');
        f.src = VIDEO_URL;
        f.title = 'Portal tour video';
        f.setAttribute('allow', 'autoplay; fullscreen');
        f.setAttribute('allowfullscreen', '');
        box.appendChild(f);
        words.appendChild(box);
      });
      watch.textContent = WATCH;
      var count = portal.el('span', 'mp-tour-count');
      [next, back, watch, skip, count].forEach(function (n) { actions.appendChild(n); });
      [bird, words, close, actions].forEach(function (n) { card.appendChild(n); });
      backdrop.appendChild(light);
      backdrop.appendChild(card);

      function setBird(pose) {
        var src = window.LUMINA_MASCOT + pose + '.webp';
        if (bird.getAttribute('src') !== src) { bird.style.visibility = ''; bird.src = src; }
      }
      function px(node, box) {
        ['left', 'top', 'width', 'height'].forEach(function (k) { if (box[k] != null) node.style[k] = Math.round(box[k]) + 'px'; });
      }

      // Runs every frame while open, so the light follows scrolling, resizing and re-renders.
      function place() {
        frame = requestAnimationFrame(place);
        var vw = window.innerWidth, vh = window.innerHeight;
        var cw = card.offsetWidth, ch = card.offsetHeight;
        var perch = (bird.offsetHeight || 0) - 10;   // room he needs above the card
        var nodes = partsOf(steps[at]).filter(shown);
        var key = [at, vw, vh, cw, ch, perch].concat(nodes.map(function (n) { var b = n.getBoundingClientRect(); return [b.left | 0, b.top | 0, b.width | 0, b.height | 0]; })).join();
        if (key === moved) return;
        moved = key;
        backdrop.classList.toggle('is-centred', !nodes.length);
        if (!nodes.length) {
          px(card, { left: (vw - cw) / 2, top: Math.max(perch + 12, Math.min(vh - ch - 12, (vh - ch + perch) / 2)) });
          if (!steps[at].pose) setBird('waving');
          return;
        }
        var l = 1e9, t = 1e9, r = -1e9, b = -1e9;
        nodes.forEach(function (n) { var q = n.getBoundingClientRect(); l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); });
        l = Math.max(8, l - 8); t = Math.max(8, t - 8); r = Math.min(vw - 8, r + 8); b = Math.min(vh - 8, b + 8);
        px(light, { left: l, top: t, width: r - l, height: Math.max(24, b - t) });
        // Menu links caught between two lit ones stay dim.
        light.textContent = '';
        if (steps[at].menu && nodes.length > 1) menuLinks().forEach(function (n) {
          if (nodes.indexOf(n) !== -1 || !shown(n)) return;
          var q = n.getBoundingClientRect();
          if (q.top < t || q.bottom > b) return;
          var veil = portal.el('span', 'mp-tour-veil');
          px(veil, { left: 0, top: q.top - t, width: r - l, height: q.height });
          light.appendChild(veil);
        });
        var gap = 22, x, y;
        if (vw - r >= cw + gap + 12) { x = r + gap; y = (t + b) / 2 - ch / 2; }
        else if (vh - b >= ch + perch + gap + 12) { x = (l + r) / 2 - cw / 2; y = b + gap + perch; }
        else if (t >= ch + perch + gap + 12) { x = (l + r) / 2 - cw / 2; y = t - gap - ch; }
        else if (l >= cw + gap + 12) { x = l - gap - cw; y = (t + b) / 2 - ch / 2; }
        else { x = vw - cw - 24; y = vh - ch - 16; }
        x = Math.max(12, Math.min(vw - cw - 12, x));
        y = Math.max(perch + 8, Math.min(vh - ch - 12, y));
        px(card, { left: x, top: y });
        setBird(x + cw / 2 >= (l + r) / 2 ? 'pointing-left' : 'pointing-right');
      }

      function goTo(i) {
        at = Math.max(0, Math.min(steps.length - 1, i));
        var step = steps[at], nodes = partsOf(step).filter(shown);
        var box = words.querySelector('.mp-tour-video');
        if (box) box.remove();
        backdrop.classList.remove('is-video');
        titleEl.textContent = step.title.replace('{items}', joinNames(partsOf(step).map(labelOf)));
        textEl.textContent = step.text + (step.menu && !nodes.length ? ' Open the menu to find it.' : '');
        if (step.pose) setBird(step.pose);
        if (nodes.length) {
          // Zoom in: the light opens wide around the part, then closes on it.
          var q = nodes[0].getBoundingClientRect();
          if (backdrop.classList.contains('is-centred')) {
            light.style.transition = 'none';
            px(light, { left: q.left - 160, top: q.top - 160, width: q.width + 320, height: q.height + 320 });
            void light.offsetWidth;
            light.style.transition = '';
          }
          nodes[0].scrollIntoView({ block: window.innerHeight < q.height + 320 ? 'start' : 'center', behavior: 'auto' });
        }
        var first = at === 0, last = at === steps.length - 1;
        if (last) window.scrollTo(0, 0);
        next.textContent = first ? START : last ? BUTTON : 'Next';
        back.style.display = first ? 'none' : '';
        skip.style.display = first ? '' : 'none';
        watch.style.display = first && VIDEO_URL ? '' : 'none';
        count.textContent = first || last ? '' : at + ' of ' + (steps.length - 2);
        moved = '';
        next.focus({ preventScroll: true });
      }

      tour = {
        backdrop: backdrop,
        overflow: document.documentElement.style.overflow,
        returnTo: document.activeElement,
        stop: function () { cancelAnimationFrame(frame); },
        next: function () { if (at < steps.length - 1) goTo(at + 1); },
        back: function () { if (at > 0) goTo(at - 1); }
      };
      document.body.appendChild(backdrop);
      document.documentElement.style.overflow = 'hidden';
      goTo(0);
      place();
    }

    function onKey(e) {
      if (!tour) return;
      if (e.key === 'Escape') closeTour();
      else if (e.key === 'ArrowRight') tour.next();
      else if (e.key === 'ArrowLeft') tour.back();
      else if (e.key === 'Tab') {
        // Keep the keyboard inside the card.
        var f = [].slice.call(tour.backdrop.querySelectorAll('button')).filter(function (b) { return b.offsetParent; });
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    document.addEventListener('keydown', onKey);

    // Lets other snippets (such as nav-help-box) replay the tour.
    if (SHOW_TOUR) window.MoxiePortalTour = { open: openTour };

    // The portal can know the client id before the client record (and its custom fields) has
    // loaded. Judged against an empty record, every visit would look like the first, so wait
    // for the record (briefly) before deciding.
    var waiting = null;
    (function whenClientLoaded(tries) {
      var ctx = portal.store.state.clientPortalContext;
      if ((ctx && ctx.client) || tries >= 100) return decide();
      waiting = setTimeout(function () { whenClientLoaded(tries + 1); }, 100);
    })(0);

    function decide() {
      if (sessionGet(sessionKey)) return;
      sessionSet(sessionKey, '1');
      var onboarded = portal.norm(portal.clientValues()[ONBOARDED_FIELD]) === 'yes' || storageGet('mp-tour-seen:' + clientId) === '1';
      if (!onboarded) {
        send('first_login');
        storageSet('mp-tour-seen:' + clientId, '1');
        if (SHOW_TOUR) openTour(); else markDone();
      } else {
        send('login');
      }
    }

    // A client switch takes the modal away without counting as the client having seen it.
    return function () {
      clearTimeout(waiting);
      document.removeEventListener('keydown', onKey);
      removeTour();
      if (window.MoxiePortalTour && window.MoxiePortalTour.open === openTour) delete window.MoxiePortalTour;
    };
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 7. NAV RENAME — friendlier menu labels
 * -------------------------------------------------------------------------- */
/* MoxiePortal snippet: rename menu links.
 * Gives Moxie's built-in left-menu links a different name and icon, and renames the
 * matching page heading. Paste below the MoxiePortal parent script. */
(function () {
  // Built-in menu names and what to show instead. `label` is the new menu text, tooltip
  // and page heading. `icon` is a name from the parent's icon set, such as 'calendar',
  // or your own SVG markup such as '<circle cx="12" cy="12" r="9"/>'. Leave either out
  // to keep the portal's own.
  var RENAMES = {
    Meetings: { label: 'Book a Call', icon: 'calendar' },
    Requests: { label: 'Submit a Request', icon: 'ticket' }
  };
  // Run only for clients whose custom fields match, e.g. { ClientType: 'TNC' }.
  // null means every client the parent script allows.
  var ONLY_FOR = null;
  // Skip clients whose custom fields match, e.g. { ClientType: 'Retainer' }. null skips nobody.
  var NOT_FOR = null;

  MoxiePortal.ready(function (portal) {
    var ATTR = 'data-mp-renamed';
    var live = true;
    var touched = [];   // what we changed, so cleanup can put it back

    // Records the portal's own value the first time we change something, and the value we
    // put there, so cleanup restores only what is still ours.
    function remember(node, kind, value, set) {
      for (var i = 0; i < touched.length; i++) {
        if (touched[i].node === node && touched[i].kind === kind) { touched[i].set = set; return; }
      }
      touched.push({ node: node, kind: kind, value: value, set: set });
    }

    // Icons this snippet brings along, so it also works with an older parent script.
    var LOCAL_ICONS = {
      calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>'
    };

    // An icon name from the parent or the list above, or raw SVG markup. A name nobody
    // knows leaves the portal's own icon in place.
    function iconMarkup(icon) {
      if (!icon) return null;
      var markup = portal.icons[icon] || LOCAL_ICONS[icon] || String(icon);
      return markup.indexOf('<') === -1 ? null : markup;
    }

    function setAttr(node, name, value) {
      if (node.getAttribute(name) === value) return;
      remember(node, 'attr:' + name, node.getAttribute(name), value);
      node.setAttribute(name, value);
    }

    function setText(node, value) {
      if (node.textContent === value) return;
      remember(node, 'text', node.textContent, value);
      node.textContent = value;
    }

    function applyLink(btn, name, spec) {
      var label = spec.label || null;
      var icon = iconMarkup(spec.icon);
      if (btn.getAttribute(ATTR) !== name) btn.setAttribute(ATTR, name);
      if (label) {
        setAttr(btn, 'aria-label', label);
        setAttr(btn, 'content', label);
        var span = btn.querySelector('.nav-label');
        if (span && span.textContent.trim() === name) setText(span, label);
      }
      if (icon) {
        var svg = btn.querySelector('.nav-icon-shell svg');
        if (svg && svg.getAttribute('data-mp-icon') !== name) {
          remember(svg, 'svg', svg.innerHTML, null);
          svg.innerHTML = icon;
          svg.setAttribute('data-mp-icon', name);
        }
      }
    }

    function applyHeading(name, spec) {
      if (!spec.label) return;
      var spans = document.querySelectorAll('.tabs-component .module-title span');
      for (var i = 0; i < spans.length; i++) {
        if (spans[i].textContent.trim() === name) setText(spans[i], spec.label);
      }
    }

    function apply() {
      if (!live) return;
      var btns = document.querySelectorAll('#left-nav .portal-nav-link');
      Object.keys(RENAMES).forEach(function (name) {
        var spec = RENAMES[name] || {};
        for (var i = 0; i < btns.length; i++) {
          var aria = (btns[i].getAttribute('aria-label') || '').trim();
          var ours = btns[i].getAttribute(ATTR) === name && aria === spec.label;
          if (aria === name || ours) applyLink(btns[i], name, spec);
        }
        applyHeading(name, spec);
      });
    }

    apply();
    portal.onDom(apply);
    portal.onRoute(apply);

    return function () {
      live = false;
      touched.reverse().forEach(function (t) {
        if (!t.node.isConnected) return;
        if (t.kind === 'svg') {
          if (t.node.hasAttribute('data-mp-icon')) { t.node.innerHTML = t.value; t.node.removeAttribute('data-mp-icon'); }
        } else if (t.kind === 'text') {
          if (t.node.textContent === t.set) t.node.textContent = t.value;
        } else {
          var attr = t.kind.slice(5);
          if (t.node.getAttribute(attr) !== t.set) return;
          if (t.value == null) t.node.removeAttribute(attr); else t.node.setAttribute(attr, t.value);
        }
      });
      var marked = document.querySelectorAll('[' + ATTR + ']');
      for (var i = 0; i < marked.length; i++) marked[i].removeAttribute(ATTR);
    };
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();

/* ── Section 8 · Request form descriptions ─────────────────────────────────── */
/* Injects helper text below the request type dropdown so clients know what each
 * form is for. Watches for the request creation view and adds descriptions
 * whenever the dropdown options are visible. */
(function () {
  var DESCRIPTIONS = {
    'General & Support': 'Questions, issues, or anything that needs attention.',
    'Vendor/Procurement': 'Requests related to vendor selection, purchases, or procurement decisions.',
    'Project Feedback': 'Share feedback, approvals, or input on active project deliverables.'
  };

  var CSS = [
    '.mp-form-desc { display: block; margin: 8px 0 0; padding: 10px 14px; border-radius: 8px; background: var(--mp-soft); font-size: 13px; line-height: 1.5; color: var(--mp-text); opacity: .9; }',
    '.mp-form-desc strong { color: var(--mp-text); font-weight: 600; }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    var live = true;

    function inject() {
      if (!live) return;
      // Only run on the requests pages
      if (location.pathname.indexOf('/requests') === -1) return;
      // Look for Vuetify select menus that contain our form type names
      var items = document.querySelectorAll('.v-list-item__title, .v-select-list .v-list-item .v-list-item__content');
      items.forEach(function (el) {
        var text = el.textContent.trim();
        if (DESCRIPTIONS[text] && !el.getAttribute('data-mp-desc')) {
          el.setAttribute('data-mp-desc', '1');
          var desc = document.createElement('small');
          desc.className = 'mp-form-desc';
          desc.textContent = DESCRIPTIONS[text];
          el.parentNode.insertBefore(desc, el.nextSibling);
        }
      });
      // Also inject a helper block near the form type selector on the page itself
      var selects = document.querySelectorAll('.v-select__selection, .v-input .v-select__selections');
      selects.forEach(function (sel) {
        var text = sel.textContent.trim();
        var parent = sel.closest('.v-input');
        if (parent && DESCRIPTIONS[text] && !parent.getAttribute('data-mp-desc-hint')) {
          parent.setAttribute('data-mp-desc-hint', text);
          var hint = document.createElement('div');
          hint.className = 'mp-form-desc';
          hint.innerHTML = '<strong>' + text + ':</strong> ' + DESCRIPTIONS[text];
          parent.parentNode.insertBefore(hint, parent.nextSibling);
        } else if (parent && parent.getAttribute('data-mp-desc-hint') && parent.getAttribute('data-mp-desc-hint') !== text) {
          // Selection changed — update hint
          var oldHint = parent.nextElementSibling;
          if (oldHint && oldHint.classList.contains('mp-form-desc')) {
            if (DESCRIPTIONS[text]) {
              oldHint.innerHTML = '<strong>' + text + ':</strong> ' + DESCRIPTIONS[text];
              parent.setAttribute('data-mp-desc-hint', text);
            } else {
              oldHint.remove();
              parent.removeAttribute('data-mp-desc-hint');
            }
          }
        }
      });
    }

    portal.onDom(inject);
    portal.onRoute(inject);
    inject();

    return function () { live = false; };
  });
})();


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

    // Portal paths the Help Center may open (its "Submit a request" link and similar).
    // Embedded pages (Help Center, What We Can Source) may also pass ?type= / ?book=
    // and ask for a Help Center article, which is opened once the Help Center loads.
    var HELP_PATHS = /^\/(requests(\/new)?|meetings\/(schedulers|booked)|projects(\/[a-f0-9]{24}(\?v=tasks)?)?|invoices|agreements|welcome|pages\/[a-z0-9-]+)(\?(type|book)=[a-z]+)?$/;
    var pendingArticle = null;
    function openArticle() {
      if (!pendingArticle) return;
      var frames = document.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        if ((frames[i].src || '').indexOf(HELP_ORIGIN + '/Lumina-Advisory/help-center') === 0) {
          try { frames[i].contentWindow.postMessage({ type: 'lumina-open', id: pendingArticle }, HELP_ORIGIN); } catch (e) {}
        }
      }
    }
    // Tell embedded Lumina pages whether the portal is in dark mode, so they match it.
    var lastTheme = null;
    function isDark() { return !!document.querySelector('.v-application.theme--dark'); }
    function sendTheme(force) {
      var dark = isDark();
      if (!force && dark === lastTheme) return;
      lastTheme = dark;
      var frames = document.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        if ((frames[i].src || '').indexOf(HELP_ORIGIN) === 0) {
          try { frames[i].contentWindow.postMessage({ type: 'lumina-theme', dark: dark }, HELP_ORIGIN); } catch (e) {}
        }
      }
    }
    portal.onDom(function () { sendTheme(false); });
    // A link like /pages/help-center?article=zapier-client-access (for example in a task)
    // opens that Help Center article once the Help Center has loaded.
    function articleFromUrl() {
      var r = portal.router.currentRoute;
      var id = r && r.path === '/pages/help-center' && r.query && r.query.article;
      if (id && /^[a-z0-9-]+$/.test(String(id)) && id !== lastUrlArticle) { lastUrlArticle = id; pendingArticle = String(id); openArticle(); }
    }
    var lastUrlArticle = null;
    portal.onRoute(function () { lastUrlArticle = null; articleFromUrl(); });
    articleFromUrl();
    function onMessage(e) {
      if (e.origin !== HELP_ORIGIN || !e.data) return;
      if (e.data.type === 'lumina-help-ready' || e.data.type === 'lumina-frame-ready') sendTheme(true);
      if (e.data.type === 'lumina-help-ready') { tellHelpCenter(); openArticle(); pendingArticle = null; }
      if (e.data.type === 'lumina-go' && HELP_PATHS.test(String(e.data.path || ''))) {
        if (/^[a-z0-9-]+$/.test(String(e.data.article || ''))) pendingArticle = e.data.article;
        portal.go(e.data.path);
      }
    }
    window.addEventListener('message', onMessage);

    (function tick(tries) {
      if (!live) return;
      info = info || clientInfo();
      if (info && window.umami && window.umami.identify && sent !== info.client) {
        try { window.umami.identify(info); sent = info.client; } catch (e) {}
      }
      tellHelpCenter();
      sendTheme(true);
      if (tries < 40) setTimeout(function () { tick(tries + 1); }, 500);
    })(0);

    return function () { live = false; window.removeEventListener('message', onMessage); };
  });
})();


/* --------------------------------------------------------------------------
 * 9. QUICK LINKS — Home card linking to the portal's own pages
 *
 * Shown on Home below the greeting band (see HOME_CARDS in section 1).
 * Each link opens a portal page; edit LINKS to add, remove or reorder.
 * Paths come from the portal menu (Settings > Client portal > Pages).
 * -------------------------------------------------------------------------- */
(function () {
  var TITLE = 'Quick links';
  var LINKS = [
    { label: 'Help Center', text: 'Step-by-step guides and answers', path: '/pages/help-center',
      icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
    { label: 'Book a Call', text: 'Schedule time with Lumina', path: '/meetings/schedulers',
      icon: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' },
    { label: 'Submit a Request', text: 'Get help or start something new', path: '/requests',
      icon: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>' },
    { label: 'Sourcing & Renewals', text: 'Need something new? Start here', path: '/pages/what-we-can-source',
      icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21"/>' },
    { label: 'Our Partners', text: 'Trusted providers in the network', path: '/pages/our-partners',
      icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { label: 'Out of Office Dates', text: 'Planned time off', path: '/pages/out-of-office-dates',
      icon: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="m14 14-4 4M10 14l4 4"/>' },
    { label: 'Leave a Review', text: 'Share a review or testimonial', path: '/pages/leave-a-review',
      icon: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>' }
  ];
  var LINK_ICON = '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>';
  var ONLY_FOR = null;
  var NOT_FOR = null;

  var CSS = [
    '.mp-ql { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; padding: 4px 16px 16px; }',
    '.mp-ql-item { display: flex; gap: 12px; align-items: center; text-align: left; padding: 12px 14px; border: 1px solid var(--mp-line); border-radius: 12px; background: var(--mp-tile); cursor: pointer; font: inherit; color: var(--mp-text); transition: border-color .15s, box-shadow .15s; min-height: 56px; }',
    '.mp-ql-item:hover, .mp-ql-item:focus-visible { border-color: var(--mp-accent); box-shadow: 0 6px 18px rgba(82,125,56,.10); outline: none; }',
    '.mp-ql-icon { flex: none; width: 36px; height: 36px; border-radius: 10px; background: var(--mp-chip); color: var(--mp-accent); display: grid; place-items: center; }',
    '.mp-ql-item strong { display: block; font-size: 14px; }',
    '.mp-ql-item small { display: block; font-size: 12px; opacity: .7; margin-top: 2px; }',
    '@media (max-width: 600px) { .mp-ql { grid-template-columns: 1fr; } }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    portal.home.mount({
      name: 'quicklinks',
      render: function () {
        var features = portal.features();
        var card = portal.card({ title: TITLE, icon: LINK_ICON });
        var grid = portal.el('div', 'mp-ql');
        LINKS.forEach(function (l) {
          if (l.path === '/requests' && !features.ticketsEnabled) return;
          var item = portal.button('mp-ql-item', function () { portal.go(l.path); });
          var icon = portal.el('span', 'mp-ql-icon');
          icon.appendChild(portal.svg(l.icon, 18));
          var text = portal.el('span');
          text.appendChild(portal.el('strong', null, l.label));
          text.appendChild(portal.el('small', null, l.text));
          item.appendChild(icon);
          item.appendChild(text);
          grid.appendChild(item);
        });
        card.appendChild(grid);
        return card;
      }
    });
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 10. CONTACT — Home card with email, phone, hours and a tour replay link
 *
 * Replaces the contact strip from the retired Start Here page. Sits beside
 * "Waiting on you" (see HOME_CARDS in section 1).
 * -------------------------------------------------------------------------- */
(function () {
  var TITLE = 'Contact Lumina';
  var EMAIL = 'support@theluminaadvisory.com';
  var PHONE_LABEL = '(765) 577-6646';
  var PHONE_LINK = 'tel:+17655776646';
  var HOURS = 'Monday to Friday, 9 AM to 5 PM Eastern. Response times may vary.';
  var TOUR_LINK = 'Replay the portal tour';
  var ICON = '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>';
  var ROW_ICONS = {
    email: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 5L2 7"/>',
    phone: ICON,
    hours: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  var ONLY_FOR = null;
  var NOT_FOR = null;

  var CSS = [
    '.mp-ct { display: grid; gap: 4px; padding: 4px 16px 12px; }',
    '.mp-ct-row { display: flex; gap: 12px; align-items: flex-start; padding: 10px 4px; border-bottom: 1px solid var(--mp-line); color: var(--mp-text); }',
    '.mp-ct-row:last-child { border-bottom: 0; }',
    '.mp-ct-icon { flex: none; width: 32px; height: 32px; border-radius: 9px; background: var(--mp-chip); color: var(--mp-accent); display: grid; place-items: center; }',
    '.mp-ct-row small { display: block; font-size: 12px; opacity: .7; }',
    '.mp-ct-row a { color: var(--mp-accent); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }',
    '.mp-ct-row a:hover { text-decoration: underline; }',
    '.mp-ct-row span.mp-ct-val { font-size: 14px; }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    portal.home.mount({
      name: 'contact',
      render: function () {
        var card = portal.card({ title: TITLE, icon: ICON });
        var list = portal.el('div', 'mp-ct');
        function row(kind, label, value, href) {
          var r = portal.el('div', 'mp-ct-row');
          var ic = portal.el('span', 'mp-ct-icon');
          ic.appendChild(portal.svg(ROW_ICONS[kind], 16));
          var body = portal.el('div');
          body.appendChild(portal.el('small', null, label));
          if (href) {
            var a = portal.el('a', null, value);
            a.href = href;
            if (kind === 'email') a.target = '_blank';
            body.appendChild(a);
          } else {
            body.appendChild(portal.el('span', 'mp-ct-val', value));
          }
          r.appendChild(ic);
          r.appendChild(body);
          list.appendChild(r);
        }
        row('email', 'Email', EMAIL, 'mailto:' + EMAIL);
        row('phone', 'Call or text', PHONE_LABEL, PHONE_LINK);
        row('hours', 'Hours', HOURS);
        card.appendChild(list);
        if (TOUR_LINK && window.MoxiePortalTour) {
          card.appendChild(portal.footer(TOUR_LINK, function () { window.MoxiePortalTour.open(); }));
        }
        return card;
      }
    });
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 11. REQUEST GUIDE — "Which request should I use?" on the Requests page
 *
 * Fills the empty space under the request list with a short guide to each
 * request type, so clients pick the right one before opening a form.
 * Each card is clickable: it opens New request with that type already chosen
 * (/requests/new?type=support|vendor|feedback). The same links work from
 * anywhere in the portal or Help Center.
 * Edit TYPES to match the request types in Moxie (Settings > Requests);
 * match is tested against the request type's name.
 * -------------------------------------------------------------------------- */
(function () {
  var TITLE = 'Which request should I use?';
  var INTRO = 'Click the type that fits best to start that request. Not sure? Choose General & Support and it will be routed to the right place.';
  var TYPES = [
    { key: 'support', match: /general|support/i, name: 'General & Support Request', text: 'Questions, help with a supported platform (Google Workspace, monday.com, HubSpot, Zapier, Make), access changes, documentation, or anything that does not fit another type.' },
    { key: 'vendor', match: /vendor|procurement/i, name: 'Vendor / Procurement Request', text: 'Shopping for a new provider or better terms on an existing one: internet, phones, software, cybersecurity, payroll, payment processing, and more. Sourcing has no fee and never uses paid hours.' },
    { key: 'feedback', match: /feedback/i, name: 'Project Feedback', text: 'Feedback on a finished project or deliverable: what worked well and what could be better.' }
  ];
  var CTA = 'Start this request';
  var HELP_TEXT = 'More detail in the Help Center';
  var HELP_PATH = '/pages/help-center';
  var NOTE = 'Urgent outage with internet, phones or a critical system? Contact that provider\'s support line first, then open a request.';
  var ONLY_FOR = null;
  var NOT_FOR = null;

  var CSS = [
    '.mp-rg { margin: 24px 16px 16px; padding: 20px; border: 1px solid var(--mp-line); border-radius: 14px; background: var(--mp-surface); color: var(--mp-text); }',
    '.mp-rg h3 { margin: 0 0 4px; font-size: 18px; }',
    '.mp-rg > p { margin: 0 0 14px; font-size: 14px; opacity: .75; }',
    '.mp-rg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }',
    '.mp-rg-item { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; width: 100%; padding: 14px 16px; border: 1px solid transparent; border-left: 4px solid var(--mp-accent); border-radius: 12px; background: var(--mp-soft); color: var(--mp-text); font: inherit; text-align: left; cursor: pointer; transition: background .15s, border-color .15s, box-shadow .15s; }',
    '.mp-rg-item:hover, .mp-rg-item:focus-visible { background: var(--mp-soft-hover); border-color: var(--mp-accent); box-shadow: 0 2px 8px rgba(26,61,39,.08); outline: none; }',
    '.mp-rg-item strong { display: block; font-size: 15px; color: var(--mp-accent); }',
    '.mp-rg-item span { font-size: 13px; line-height: 1.5; }',
    '.mp-rg-item .mp-rg-cta { margin-top: auto; padding-top: 8px; font-size: 13px; font-weight: 600; color: var(--mp-accent); }',
    '.mp-rg-foot { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-top: 14px; }',
    '.mp-rg-link { background: none; border: 0; padding: 0; font: inherit; font-weight: 600; color: var(--mp-accent); cursor: pointer; }',
    '.mp-rg-link:hover { text-decoration: underline; }',
    '.mp-rg-note { margin-top: 12px; font-size: 12px; opacity: .7; }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    if (!portal.features().ticketsEnabled) return;
    portal.style(CSS);
    var live = true;
    var applied = null; // fullPath of the New request visit we already set the type for

    function build() {
      var box = portal.el('section', 'mp-rg');
      box.appendChild(portal.el('h3', null, TITLE));
      box.appendChild(portal.el('p', null, INTRO));
      var grid = portal.el('div', 'mp-rg-grid');
      TYPES.forEach(function (t) {
        var item = portal.button('mp-rg-item', function () { portal.go('/requests/new?type=' + t.key); });
        item.setAttribute('aria-label', CTA + ': ' + t.name);
        item.appendChild(portal.el('strong', null, t.name));
        item.appendChild(portal.el('span', null, t.text));
        item.appendChild(portal.el('span', 'mp-rg-cta', CTA + ' →'));
        grid.appendChild(item);
      });
      box.appendChild(grid);
      var foot = portal.el('div', 'mp-rg-foot');
      var help = portal.button('mp-rg-link', function () { portal.go(HELP_PATH); });
      help.textContent = HELP_TEXT + ' →';
      foot.appendChild(help);
      box.appendChild(foot);
      box.appendChild(portal.el('p', 'mp-rg-note', NOTE));
      return box;
    }

    // On New request, pick the type named in ?type= once per visit, so the
    // client can still change it afterwards.
    function preselect() {
      var route = portal.router.currentRoute;
      if (!route || route.path !== '/requests/new') { applied = null; return; }
      var want = route.query && route.query.type;
      if (!want || applied === route.fullPath) return;
      var t = TYPES.filter(function (x) { return x.key === String(want).toLowerCase(); })[0];
      var form = document.querySelector('.new-ticket-form');
      var vm = form && form.__vue__;
      var list = vm && vm.$parent && vm.$parent.ticketTypes;
      if (!t || !list || !list.length) return;
      var match = list.filter(function (x) { return x.enabled !== false && t.match.test(x.type || ''); })[0];
      applied = route.fullPath;
      if (match && vm.ticketType !== match.id) vm.ticketType = match.id;
    }

    function sync() {
      preselect();
      var onList = portal.router.currentRoute && portal.router.currentRoute.path === '/requests';
      var page = onList && document.querySelector('.request-list-page');
      var box = document.querySelector('.mp-rg');
      if (!live || !page) { if (box) box.remove(); return; }
      if (!box || box.parentElement !== page) { if (box) box.remove(); page.appendChild(build()); }
    }

    portal.onRoute(sync);
    portal.onDom(sync);
    sync();
    return function () { live = false; var b = document.querySelector('.mp-rg'); if (b) b.remove(); };
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();


/* --------------------------------------------------------------------------
 * 12. CALL GUIDE — "Which call should I book?" on the Book a Call page
 *
 * Replaces the plain meeting cards with a guide showing what each call is
 * for, with a button that opens that call's calendar. If a call named in
 * CALLS is not found (renamed in Moxie), Moxie's own cards stay visible.
 * /meetings/schedulers?book=quick|working|strategy opens that calendar
 * straight away, so other pages can link to a specific call.
 * Match is tested against the meeting name in Moxie (Scheduling > Meetings).
 * -------------------------------------------------------------------------- */
(function () {
  var TITLE = 'Which call should I book?';
  var INTRO = 'Pick the call that fits what you want to get done. Each button opens the calendar for that call.';
  var CALLS = [
    { key: 'quick', match: /quick/i, name: 'Quick Sync', length: '30 min',
      lead: 'One topic, handled fast.',
      uses: ['A status update or check-in', 'One question or decision', 'Reviewing a single quote, report or document', 'A quick look at one small fix'],
      tip: 'Come with one topic in mind.' },
    { key: 'working', match: /working/i, name: 'Working Session', length: '45 min',
      lead: 'Hands-on time to get something done together.',
      uses: ['Building or fixing something in monday.com, HubSpot, Zapier, Make or Google Workspace', 'A walkthrough or training on one process', 'Comparing vendor quotes or options side by side', 'Cleaning up settings, access or data'],
      tip: 'Share any files or access ahead of time so the call goes to the work.' },
    { key: 'strategy', match: /strategy/i, name: 'Strategy Session', length: '60 min',
      lead: 'Bigger picture planning and decisions.',
      uses: ['Planning your tech roadmap or next quarter', 'Several topics in one call', 'Big decisions, like switching a platform or provider', 'Going over audit or Tech Spend Review results'],
      tip: 'Add your agenda when you book.' }
  ];
  var NOT_SURE = 'Not sure? Book a Quick Sync. If more time is needed, a follow-up can be scheduled.';
  var REQUEST_TEXT = 'Quick question that does not need a call? Submit a request instead';
  var REQUEST_PATH = '/requests';
  var HOURS = 'Calls are available Monday to Thursday, 9:30 AM to 4:30 PM Eastern, and need at least 24 hours notice.';
  var ONLY_FOR = null;
  var NOT_FOR = null;

  var CSS = [
    '.mp-cg { margin: 8px 0 24px; padding: 20px; border: 1px solid var(--mp-line); border-radius: 14px; background: var(--mp-surface); color: var(--mp-text); }',
    '.mp-cg h3 { margin: 0 0 4px; font-size: 18px; }',
    '.mp-cg > p { margin: 0 0 14px; font-size: 14px; opacity: .75; }',
    '.mp-cg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }',
    '.mp-cg-item { display: flex; flex-direction: column; padding: 16px; border-radius: 12px; background: var(--mp-soft); border-top: 4px solid var(--mp-accent); }',
    '.mp-cg-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.mp-cg-item strong { font-size: 16px; color: var(--mp-accent); }',
    '.mp-cg-len { flex: 0 0 auto; padding: 2px 9px; border-radius: 99px; background: #FDC60A; color: #1A3D27; font-size: 12px; font-weight: 600; }',
    '.mp-cg-lead { margin: 6px 0 8px; font-size: 13px; font-weight: 600; }',
    '.mp-cg-label { font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; opacity: .65; }',
    '.mp-cg-item ul { margin: 4px 0 10px; padding-left: 18px; font-size: 13px; line-height: 1.55; }',
    '.mp-cg-tip { margin: 0 0 14px; font-size: 12px; font-style: italic; opacity: .8; }',
    '.mp-cg-btn { margin-top: auto; width: 100%; background: var(--mp-btn); color: var(--mp-btn-text); border: 0; border-radius: 8px; padding: 11px 16px; font: inherit; font-weight: 600; cursor: pointer; }',
    '.mp-cg-btn:hover { background: var(--mp-btn-hover); }',
    '.mp-cg-foot { margin-top: 14px; display: grid; gap: 6px; font-size: 13px; }',
    '.mp-cg-link { justify-self: start; background: none; border: 0; padding: 0; font: inherit; font-weight: 600; color: var(--mp-accent); cursor: pointer; text-align: left; }',
    '.mp-cg-link:hover { text-decoration: underline; }',
    '.mp-cg-note { margin: 0; font-size: 12px; opacity: .7; }'
  ].join('\n');

  MoxiePortal.ready(function (portal) {
    portal.style(CSS);
    var live = true;
    var opened = null; // fullPath of the visit whose ?book= we already opened

    function list() {
      var page = document.querySelector('.scheduler-page');
      var grid = page && page.querySelector('.scheduler-grid');
      var btn = grid && grid.querySelector('button');
      var vm = btn && btn.__vue__ && btn.__vue__.$parent;
      if (!vm || !vm.schedulers || !vm.bookNow) return null;
      return { page: page, grid: grid, vm: vm };
    }

    function find(ctx, call) {
      return ctx.vm.schedulers.filter(function (s) { return call.match.test(s.name || ''); })[0];
    }

    function build(ctx) {
      var box = portal.el('section', 'mp-cg');
      box.appendChild(portal.el('h3', null, TITLE));
      box.appendChild(portal.el('p', null, INTRO));
      var grid = portal.el('div', 'mp-cg-grid');
      CALLS.forEach(function (c) {
        var sched = find(ctx, c);
        if (!sched) return;
        var item = portal.el('div', 'mp-cg-item');
        var top = portal.el('div', 'mp-cg-top');
        top.appendChild(portal.el('strong', null, c.name));
        top.appendChild(portal.el('span', 'mp-cg-len', c.length));
        item.appendChild(top);
        item.appendChild(portal.el('p', 'mp-cg-lead', c.lead));
        item.appendChild(portal.el('span', 'mp-cg-label', 'Best for'));
        var ul = portal.el('ul');
        c.uses.forEach(function (u) { ul.appendChild(portal.el('li', null, u)); });
        item.appendChild(ul);
        item.appendChild(portal.el('p', 'mp-cg-tip', c.tip));
        var b = portal.button('mp-cg-btn', function () { ctx.vm.bookNow(sched); });
        b.textContent = 'Book a ' + c.name;
        item.appendChild(b);
        grid.appendChild(item);
      });
      box.appendChild(grid);
      var foot = portal.el('div', 'mp-cg-foot');
      foot.appendChild(portal.el('p', 'mp-cg-note', NOT_SURE));
      var req = portal.button('mp-cg-link', function () { portal.go(REQUEST_PATH); });
      req.textContent = REQUEST_TEXT + ' →';
      foot.appendChild(req);
      foot.appendChild(portal.el('p', 'mp-cg-note', HOURS));
      box.appendChild(foot);
      return box;
    }

    function sync() {
      var route = portal.router.currentRoute;
      var onPage = route && route.path === '/meetings/schedulers';
      var box = document.querySelector('.mp-cg');
      var ctx = live && onPage && list();
      if (!ctx) {
        if (box) box.remove();
        if (!onPage) opened = null;
        return;
      }
      var all = CALLS.every(function (c) { return find(ctx, c); });
      if (!box || box.parentElement !== ctx.page) {
        if (box) box.remove();
        box = build(ctx);
        ctx.page.insertBefore(box, ctx.grid);
      }
      // Hide Moxie's own cards only when every call has a guide card.
      if (all) ctx.grid.setAttribute('data-mp-hidden', ''); else ctx.grid.removeAttribute('data-mp-hidden');

      var want = route.query && route.query.book;
      if (want && opened !== route.fullPath) {
        opened = route.fullPath;
        var c = CALLS.filter(function (x) { return x.key === String(want).toLowerCase(); })[0];
        var sched = c && find(ctx, c);
        if (sched) ctx.vm.bookNow(sched);
      }
    }

    portal.onRoute(sync);
    portal.onDom(sync);
    sync();
    return function () {
      live = false;
      var b = document.querySelector('.mp-cg'); if (b) b.remove();
      var g = document.querySelector('.scheduler-grid[data-mp-hidden]'); if (g) g.removeAttribute('data-mp-hidden');
    };
  }, { onlyFor: ONLY_FOR, notFor: NOT_FOR });
})();



/* --------------------------------------------------------------------------
 * 13. TECH STACK DATA — feeds the Tech Stack dashboard page
 *
 * The dashboard (an embedded page from GitHub Pages) holds no client data.
 * When it loads inside the portal it asks for data; this snippet reads the
 * signed-in client's own "Tech Stack" project (and open Vendor / Procurement
 * requests) from Moxie, and sends it only to that page's frame. Nothing is
 * stored outside Moxie. Needs section 1 (Core) above it.
 * -------------------------------------------------------------------------- */
(function () {
  var ORIGIN = 'https://keegan-orellana.github.io';
  var PAGE = ORIGIN + '/Lumina-Advisory/tech-stack';
  var TYPE_NAME = 'Tech Stack';

  if (!window.MoxiePortal) return;
  window.MoxiePortal.ready(function (portal) {
    var live = true;

    function kind(label) {
      var l = String(label || '').toLowerCase();
      if (/retire|cancel/.test(l)) return 'retired';
      if (/plan/.test(l)) return 'planned';
      if (/sourc/.test(l)) return 'sourcing';
      if (/implement|setup|onboard/.test(l)) return 'implementing';
      return 'active';
    }
    function plain(md) {
      return String(md || '').replace(/<[^>]+>/g, ' ').replace(/[*_#>`\[\]]/g, '').replace(/\s+/g, ' ').trim().slice(0, 400);
    }

    function collect() {
      var f = portal.features();
      if (!f.projectsEnabled) return Promise.resolve({ items: [], requests: 0, projects: [] });
      return Promise.all([portal.data.projects(), portal.data.projectTypes()]).then(function (res) {
        var type = res[1].filter(function (t) { return t.name === TYPE_NAME; })[0];
        if (!type) return { items: [], requests: 0, projects: [] };
        var projects = res[0].filter(function (p) { return p.projectTypeId === type.id && portal.tasks.visible(p); });
        var ids = {}; projects.forEach(function (p) { ids[p.id] = p; });
        var status = {}; (type.statusList || []).forEach(function (s) { status[s.id] = s; });
        return portal.api('/deliverables?projectTypeId=' + encodeURIComponent(type.id)).then(function (list) {
          var items = list.filter(function (t) { return ids[t.projectId] && !t.archived && !t.isDeleted && !t.parentTaskId; }).map(function (t) {
            var st = status[t.statusId] || {};
            var fields = {};
            (t.customValues || []).forEach(function (v) { if (v && v.mappingKey) fields[v.mappingKey] = v.value; });
            return {
              id: t.id, projectId: t.projectId, name: t.name, notes: plain(t.description),
              status: st.label || '', kind: kind(st.label), color: st.hexColor || '', fields: fields
            };
          });
          return portal.data.tickets().then(function (tickets) {
            return portal.data.ticketSettings().then(function (types) {
              var vendorTypes = {};
              (types || []).forEach(function (x) { if (/vendor|procure|sourc/i.test(x.name || x.type || x.label || '')) vendorTypes[String(x.id)] = true; });
              var open = (tickets || []).filter(function (t) { return vendorTypes[String(t.type)] || /vendor|procure/i.test(t.typeName || ''); });
              return { items: items, requests: open.length, projects: projects.map(function (p) { return { id: p.id, name: p.name }; }) };
            }, function () { return { items: items, requests: 0, projects: [] }; });
          }, function () { return { items: items, requests: 0, projects: [] }; });
        });
      });
    }

    function send(frame) {
      collect().then(function (data) {
        if (!live) return;
        var ctx = portal.store.state.clientPortalContext || {};
        var c = ctx.client || {};
        data.client = String(c.name || c.clientName || '').slice(0, 80);
        data.currency = c.currency || 'USD';
        data.generated = new Date().toISOString();
        try { frame.postMessage({ type: 'lumina-techstack', data: data }, ORIGIN); } catch (e) {}
      }, function () {
        try { frame.postMessage({ type: 'lumina-techstack', error: true }, ORIGIN); } catch (e) {}
      });
    }

    function onMessage(e) {
      if (e.origin !== ORIGIN || !e.data || e.data.type !== 'lumina-techstack-ready') return;
      // Only answer the Tech Stack page's own frame on this portal page.
      var frames = document.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        if ((frames[i].src || '').indexOf(PAGE) === 0 && frames[i].contentWindow === e.source) {
          if (e.data.refresh) portal.data.refresh();
          send(e.source);
        }
      }
    }
    window.addEventListener('message', onMessage);
    return function () { live = false; window.removeEventListener('message', onMessage); };
  });
})();
