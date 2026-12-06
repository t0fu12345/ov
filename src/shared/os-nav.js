(function () {
  'use strict';

  const ROUTES = [
    { id: 'os-home', href: 'index.html', label: 'Tổng quan' },
    { id: 'cpu', href: 'cpu-scheduling.html', label: '1. CPU & Gantt' },
    { id: 'banker', href: 'banker.html', label: "2. Banker's" },
    { id: 'memory', href: 'memory.html', label: '3. Bộ nhớ' },
    { id: 'disk', href: 'disk-scheduling.html', label: '4. Đĩa' },
    { id: 'filesystem', href: 'filesystem.html', label: '5. Tập tin' },
    { id: 'protection', href: 'protection.html', label: '6. Bảo vệ & RSA' },
  ];

  if (typeof HTMLElement !== 'undefined' && !Object.hasOwn(HTMLElement.prototype, 'popover')) {
    const polyfill = document.createElement('script');
    polyfill.type = 'module';
    polyfill.src = 'https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js';
    document.head.appendChild(polyfill);
  }

  function createSvgIcon(paths, size = 18) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      '</svg>'
    );
  }

  const ICON_LOGO = createSvgIcon(
    '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M20 9h3"/><path d="M20 14h3"/><path d="M1 9h3"/><path d="M1 14h3"/>',
    18
  );

  const ICON_MENU = createSvgIcon(
    '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    18
  );

  const ICON_CHECK = createSvgIcon(
    '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
    16
  );

  function buildHeaderHtml(activePage) {
    const itemsHtml = ROUTES.map(function (route) {
      const isActive = route.id === activePage;
      const ariaCurrent = isActive ? ' aria-current="page"' : '';
      return (
        '<li><a class="dsa-nav-link" href="' +
        route.href +
        '"' +
        ariaCurrent +
        '>' +
        route.label +
        '</a></li>'
      );
    }).join('');

    return (
      '<header class="dsa-header" id="dsa-site-header">' +
      '  <div class="dsa-header-inner" id="dsa-header-inner">' +
      '    <a class="dsa-brand" href="index.html" aria-label="OS Visual Studio — Trang chủ">' +
      '      <span class="dsa-brand-mark">' +
      ICON_LOGO +
      '      </span>' +
      '      <span>OS Visual</span>' +
      '      <span class="dsa-brand-sub">Ch.2–7</span>' +
      '    </a>' +
      '    <nav class="dsa-nav" aria-label="Điều hướng chuyên đề Hệ điều hành">' +
      '      <button type="button" class="dsa-menu-btn" id="dsa-menu-btn" popovertarget="dsa-site-menu" popovertargetaction="toggle" aria-controls="dsa-site-menu" aria-label="Mở danh sách chuyên đề">' +
      ICON_MENU +
      '        <span>Chủ đề</span>' +
      '      </button>' +
      '      <ul id="dsa-site-menu" class="dsa-menu" popover="auto">' +
      itemsHtml +
      '      </ul>' +
      '    </nav>' +
      '  </div>' +
      '</header>'
    );
  }

  function setupResponsiveNav(header, inner, menu) {
    let lastCollapsedWidth = 0;

    function measureAndSync(force) {
      const isWide = header.classList.contains('is-wide');
      const currentWidth = header.clientWidth;

      if (!force && !isWide && currentWidth <= lastCollapsedWidth) {
        return;
      }

      const wasOpen =
        !isWide &&
        menu.hasAttribute('popover') &&
        typeof menu.matches === 'function' &&
        menu.matches(':popover-open');

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
        lastCollapsedWidth = 0;
      } else {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        lastCollapsedWidth = currentWidth;
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch (_) {
            // Ignore if popover cannot be re-opened during rapid resize
          }
        }
      }

      requestAnimationFrame(function () {
        header.classList.remove('is-measuring');
      });
    }

    measureAndSync(true);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(function () {
        measureAndSync(false);
      });
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener('resize', function () {
        measureAndSync(true);
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measureAndSync(true);
      });
    }
  }

  function ensureToastContainer() {
    let container = document.getElementById('dsa-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'dsa-toast-container';
      container.className = 'dsa-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'false');
      document.body.appendChild(container);
    }
    return container;
  }

  window.osStore = {
    load: function (key, fallback) {
      try {
        const raw = window.localStorage.getItem('os_visual_' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    save: function (key, value) {
      try {
        window.localStorage.setItem('os_visual_' + key, JSON.stringify(value));
      } catch (_) {}
    }
  };

  window.showToast = function showToast(msg, duration) {
    if (!msg) return;
    const ms = typeof duration === 'number' && duration > 0 ? duration : 2800;
    const container = ensureToastContainer();

    const toast = document.createElement('div');
    toast.className = 'dsa-toast';
    toast.setAttribute('role', 'status');

    const iconWrap = document.createElement('span');
    iconWrap.style.color = '#34d399';
    iconWrap.style.display = 'inline-flex';
    iconWrap.style.flexShrink = '0';
    iconWrap.innerHTML = ICON_CHECK;

    const text = document.createElement('span');
    text.textContent = String(msg);

    toast.appendChild(iconWrap);
    toast.appendChild(text);
    container.appendChild(toast);

    requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    window.setTimeout(function () {
      toast.classList.remove('is-visible');
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 220);
    }, ms);
  };

  // Context-Aware Floating Theory Help (? Button + Popup)
  let helpFab = null;
  let helpPanel = null;
  let helpOpen = false;

  function ensureHelpWidget() {
    if (helpFab && helpPanel) return;

    helpPanel = document.createElement('aside');
    helpPanel.id = 'os-help-panel';
    helpPanel.className = 'os-help-panel';
    helpPanel.setAttribute('role', 'dialog');
    helpPanel.setAttribute('aria-label', 'Lý thuyết trọng tâm');
    helpPanel.innerHTML =
      '<div class="os-help-head">' +
      '  <div>' +
      '    <span id="os-help-badge" style="display:inline-block;padding:2px 7px;border-radius:6px;background:#eef2ff;color:#4f46e5;font-family:var(--font-mono);font-size:10px;font-weight:800;text-transform:uppercase;">LÝ THUYẾT</span>' +
      '    <h3 id="os-help-title" style="margin:4px 0 0;font-size:0.95rem;font-weight:800;color:#0f172a;"></h3>' +
      '    <p id="os-help-sub" style="margin:2px 0 0;font-size:0.75rem;color:#64748b;"></p>' +
      '  </div>' +
      '  <button type="button" id="os-help-close" aria-label="Đóng lý thuyết" style="width:28px;height:28px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700;">✕</button>' +
      '</div>' +
      '<div id="os-help-body" class="os-help-body"></div>';

    helpFab = document.createElement('button');
    helpFab.type = 'button';
    helpFab.id = 'os-help-fab';
    helpFab.className = 'os-help-fab';
    helpFab.setAttribute('aria-expanded', 'false');
    helpFab.setAttribute('aria-controls', 'os-help-panel');
    helpFab.setAttribute('title', 'Xem lý thuyết trọng tâm');
    helpFab.textContent = '?';

    document.body.appendChild(helpPanel);
    document.body.appendChild(helpFab);

    const setOpen = function (next) {
      helpOpen = next;
      helpPanel.classList.toggle('is-open', helpOpen);
      helpFab.setAttribute('aria-expanded', String(helpOpen));
      helpFab.textContent = helpOpen ? '✕' : '?';
    };

    helpFab.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!helpOpen);
    });

    document.getElementById('os-help-close').addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('click', function (e) {
      if (helpOpen && !helpPanel.contains(e.target) && e.target !== helpFab) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && helpOpen) setOpen(false);
    });
  }

  window.setOsHelp = function setOsHelp(cfg) {
    if (!cfg) return;
    ensureHelpWidget();
    document.getElementById('os-help-badge').textContent = cfg.badge || 'LÝ THUYẾT';
    document.getElementById('os-help-title').textContent = cfg.title || '';
    const subEl = document.getElementById('os-help-sub');
    subEl.textContent = cfg.subtitle || '';
    subEl.style.display = cfg.subtitle ? 'block' : 'none';
    helpFab.title = 'Lý thuyết: ' + (cfg.title || 'Trọng tâm');

    const body = document.getElementById('os-help-body');
    const sections = Array.isArray(cfg.sections) ? cfg.sections : [];
    body.innerHTML = sections.map(function (sec) {
      const tone = sec.tone ? ' tone-' + sec.tone : '';
      const content = sec.html
        ? '<div>' + sec.html + '</div>'
        : '<ul class="os-help-list">' + (sec.items || []).map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>';
      return (
        '<div class="os-help-sec' + tone + '">' +
        (sec.heading ? '<div class="os-help-sec-title">' + sec.heading + '</div>' : '') +
        content +
        '</div>'
      );
    }).join('');
  };

  function initNav() {
    if (document.getElementById('dsa-site-header')) {
      return;
    }

    const activePage = (document.body && document.body.dataset && document.body.dataset.page) || 'os-home';
    let mount = document.getElementById('os-nav');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'os-nav';
      document.body.insertBefore(mount, document.body.firstChild);
    }

    mount.innerHTML = buildHeaderHtml(activePage);

    const header = document.getElementById('dsa-site-header');
    const inner = document.getElementById('dsa-header-inner');
    const menu = document.getElementById('dsa-site-menu');

    if (header && inner && menu) {
      setupResponsiveNav(header, inner, menu);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNav);
  } else {
    initNav();
  }
})();
