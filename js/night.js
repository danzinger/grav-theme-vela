/* The small helpers of the "Night sky" look: light/dark switch, "On this page", wide tables */
(function () {
    'use strict';

    // Light or dark. Without a choice the page follows the setting of the device
    var meta = document.querySelector('meta[name="color-scheme"]');
    var device = window.matchMedia('(prefers-color-scheme: dark)');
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
            document.dispatchEvent(new Event('vela:scheme'));
        });
    });

    // A link in the menu to a part of this page: close the menu, then go there
    Array.prototype.forEach.call(document.querySelectorAll('#menu a[href^="#"]'), function (link) {
        var goal = link.hash && document.getElementById(link.hash.slice(1));
        if (!goal || !window.slideout) return;
        link.addEventListener('click', function (event) {
            if (!window.slideout.isOpen()) return;
            event.preventDefault();
            window.slideout.once('close', function () {
                history.pushState(null, '', link.hash);
                goal.scrollIntoView();
            });
            window.slideout.close();
        });
    });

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
    var used = {}, links = new Map(), ol = list.querySelector('ol');
    heads.forEach(function (h) {
        if (!h.id) {
            var id = h.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
            used[id] = (used[id] || 0) + 1;
            h.id = used[id] > 1 || document.getElementById(id) ? id + '-' + (used[id] + 1) : id;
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
