/* The small helpers of the "Night sky" look: light/dark switch, "On this page", wide tables */
(function () {
    'use strict';

    // Light or dark + mobile browser chrome tint
    var meta = document.querySelector('meta[name="color-scheme"]');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    var device = window.matchMedia('(prefers-color-scheme: dark)');
    function syncChrome() {
        if (!meta || !themeMeta || !window.velaChrome) return;
        var isDark = meta.content === 'dark' || (meta.content !== 'light' && device.matches);
        themeMeta.content = isDark ? window.velaChrome.dark : window.velaChrome.light;
    }
    syncChrome();
    device.addEventListener('change', syncChrome);
    Array.prototype.forEach.call(document.querySelectorAll('.scheme-switch'), function (button) {
        var start = button.getAttribute('data-default');
        button.addEventListener('click', function () {
            var now = meta.content === 'light' || meta.content === 'dark' ? meta.content : device.matches ? 'dark' : 'light';
            var next = now === 'dark' ? 'light' : 'dark';
            var usual = start === 'light dark' ? (device.matches ? 'dark' : 'light') : start;
            meta.content = next === usual ? start : next;
            try {
                if (next === usual) localStorage.removeItem('vela-scheme');
                else localStorage.setItem('vela-scheme', next);
            } catch (e) { /* storage is blocked: the choice lasts for this page */ }
            syncChrome();
            document.dispatchEvent(new Event('vela:scheme'));
        });
    });

    const menu = document.getElementById('menu');
    const toggle = document.querySelector('.toggle-button');
    if (menu && toggle && menu.showPopover) {
        menu.addEventListener('click', event => {
            if (event.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
        });
        // Return an open menu to its desktop position on resize.
        window.addEventListener('resize', () => {
            if (!toggle.offsetWidth && menu.matches(':popover-open')) menu.hidePopover();
        });
    }

    var content = document.querySelector('.content');
    if (!content) return;

    Array.prototype.forEach.call(content.querySelectorAll(':scope > table'), function (table) {
        var box = document.createElement('div');
        box.className = 'table-scroll';
        box.tabIndex = 0;
        table.replaceWith(box);
        box.append(table);
    });

    // On this page
    var list = document.querySelector('.on-this-page');
    var heads = Array.prototype.filter.call(content.querySelectorAll(':scope > h2'), function (h) { return h.textContent.trim(); });
    if (!list || heads.length < 3) { if (list) list.remove(); return; }
    var links = new Map(), ol = list.querySelector('ol');
    heads.forEach(function (h) {
        if (!h.id) {
            var id = h.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
            var unique = id, n = 1;
            while (document.getElementById(unique)) unique = id + '-' + ++n;
            h.id = unique;
        }
        var item = document.createElement('li'), link = document.createElement('a');
        link.href = '#' + h.id;
        link.textContent = h.textContent;
        item.append(link);
        ol.append(item);
        links.set(h, link);
    });
    list.hidden = false;
    function mark() {
        var current = heads.filter(function (h) { return h.getBoundingClientRect().top < window.innerHeight * 0.35; }).pop();
        links.forEach(function (link, h) { if (h === current) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
    }
    window.addEventListener('scroll', mark, { passive: true });
    mark();
})();
