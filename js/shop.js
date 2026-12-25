/*
 * The "Shop window" page: "Open now" from the opening hours, and the journey, a constellation that draws itself from
 * star to star while you scroll.
 */
(function () {
    'use strict';

    /* Open now?
    ------------------------------------------------------------------- */
    function minutes(text) {
        var m = /^(\d{1,2})[:.]?(\d{2})?/.exec(String(text || '').trim());
        return m ? m[1] * 60 + Number(m[2] || 0) : null;
    }

    // Weekday (1 = Monday) and minute of the day where the shop is
    function there(zone) {
        var options = { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, parts = {};
        if (zone) options.timeZone = zone;
        try {
            new Intl.DateTimeFormat('en-GB', options).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
        } catch (e) {
            return there('');
        }
        return { day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday) + 1, minute: parts.hour * 60 + Number(parts.minute) };
    }

    function covers(row, day) {
        var from = Number(row.from), to = Number(row.to || row.from);
        return from <= to ? day >= from && day <= to : day >= from || day <= to;
    }

    function openNow() {
        Array.prototype.forEach.call(document.querySelectorAll('.open-now'), function (label) {
            var rows = JSON.parse(label.getAttribute('data-hours') || '[]');
            if (!Array.isArray(rows)) rows = Object.values(rows);
            var now = there(label.getAttribute('data-timezone')), yesterday = now.day === 1 ? 7 : now.day - 1, open = null, later = null;
            rows.forEach(function (row) {
                var a = minutes(row.open), b = minutes(row.close);
                if (a === null || b === null) return;
                if (b <= a) b += 1440;
                if (covers(row, now.day) && now.minute >= a && now.minute < b) open = row;
                if (covers(row, yesterday) && now.minute + 1440 < b) open = row;
                if (covers(row, now.day) && now.minute < a && (!later || a < minutes(later.open))) later = row;
            });
            label.textContent = open
                ? label.dataset.open + ', ' + label.dataset.until + ' ' + open.close
                : label.dataset.closed + (later ? ', ' + label.dataset.opens + ' ' + later.open : '');
            label.classList.toggle('is-open', !!open);
            label.hidden = false;
            Array.prototype.forEach.call(document.querySelectorAll('.hours [data-from]'), function (line) {
                line.classList.toggle('is-today', covers({ from: line.dataset.from, to: line.dataset.to }, now.day));
            });
        });
    }
    openNow();
    window.setInterval(openNow, 30000);

    /* The journey
    ------------------------------------------------------------------- */
    var SVG = 'http://www.w3.org/2000/svg', still = window.matchMedia('(prefers-reduced-motion: reduce)');

    function make(name, attributes, parent) {
        var e = document.createElementNS(SVG, name);
        Object.keys(attributes).forEach(function (a) { e.setAttribute(a, attributes[a]); });
        parent.append(e);
        return e;
    }

    function Journey(element) {
        this.element = element;
        this.stops = Array.prototype.slice.call(element.querySelectorAll('.stop'));
        this.canvas = element.querySelector('.journey-sky');
        this.list = element.querySelector('.way-box');
        this.svg = make('svg', { 'class': 'journey-lines', 'aria-hidden': 'true' }, this.list);
        this.title = element.getAttribute('data-journey');
        this.whole = element.querySelector('.whole-way');
        this.now = 0;
        this.drawWhole();
    }

    // Where the stars are: in the middle between text and photo, on a phone at the left edge
    Journey.prototype.layout = function () {
        var next = window.velaRandom(this.title), box = this.list.getBoundingClientRect(), wide = box.width > 760, self = this;
        if (!box.width) return;
        this.width = box.width;
        this.height = box.height;
        var gapWidth = wide ? Math.max(88, box.width - (this.stops[0] ? this.stops[0].querySelector('.stop-text').getBoundingClientRect().width * 2 : 0)) : 0;
        var halfSpread = wide ? Math.max(16, Math.min(44, gapWidth / 2 - 26)) : 0;
        this.points = this.stops.map(function (stop, i) {
            var x = wide ? box.width / 2 + (i % 2 ? -1 : 1) * (12 + next() * (halfSpread - 12)) : 14 + (i % 2 ? 1 : 0) * 14 + next() * 6;
            var y = wide ? stop.offsetHeight * (0.22 + next() * 0.28) : 20;
            stop.style.setProperty('--star-x', x + 'px');
            stop.style.setProperty('--star-y', y + 'px');
            return { x: x, y: stop.offsetTop + y };
        });
        this.svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
        this.svg.replaceChildren();
        // The rest of the sky knows the way already
        this.lines = [];
        for (var i = 1; i < this.points.length; i++) {
            var a = this.points[i - 1], b = this.points[i], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, gap = 15;
            var p = { x1: a.x + (b.x - a.x) * gap / d, y1: a.y + (b.y - a.y) * gap / d, x2: b.x - (b.x - a.x) * gap / d, y2: b.y - (b.y - a.y) * gap / d };
            make('line', { 'class': 'way-ahead', x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2 }, this.svg);
            p.line = make('line', { 'class': 'way', x1: p.x1, y1: p.y1, x2: p.x1, y2: p.y1 }, this.svg);
            this.lines.push(p);
        }
        // Small stars strictly inside the center gap
        this.points.forEach(function (p, i) {
            if (!wide || next() < 0.35 || i === self.points.length - 1) return;
            var q = self.points[i + 1], t = 0.35 + next() * 0.3;
            var x = box.width / 2 + (next() < 0.5 ? -1 : 1) * (8 + next() * Math.max(8, halfSpread - 10));
            var y = p.y + (q.y - p.y) * t;
            make('circle', { 'class': 'small-star', cx: x, cy: y, r: 1.6 + next() * 1.4 }, self.svg);
        });
        this.comet = make('g', { 'class': 'comet' }, this.svg);
        make('circle', { r: 15, 'class': 'comet-glow' }, this.comet);
        make('circle', { r: 4.5, 'class': 'comet-head' }, this.comet);
        this.paintSky();
        this.update(true);
    };

    // The night behind the journey matches the container height cleanly
    Journey.prototype.paintSky = function () {
        if (!this.canvas || document.documentElement.dataset.scene === 'clean') return;
        var w = Math.max(1, this.element.clientWidth), h = Math.max(1, Math.min(this.element.clientHeight, 4096)), ratio = Math.min(window.devicePixelRatio || 1, 2);
        var style = getComputedStyle(this.element), next = window.velaRandom(this.title + '*');
        var night = style.getPropertyValue('--sky-night').trim() === '1' || style.getPropertyValue('--sky-always').trim() === '1';
        var star = night ? '255,255,255' : style.getPropertyValue('--sky-chart').trim() || '20,34,74';
        this.canvas.width = Math.round(w * ratio);
        this.canvas.height = Math.round(h * ratio);
        var c = this.canvas.getContext('2d');
        c.scale(ratio, ratio);
        for (var i = 0; i < w * h / (night ? 2600 : 5200); i++) {
            c.fillStyle = 'rgba(' + star + ',' + (0.2 + next() * 0.6) + ')';
            c.beginPath();
            c.arc(next() * w, next() * h, 0.4 + Math.pow(next(), 7) * 1.6, 0, 7);
            c.fill();
        }
    };

    Journey.prototype.update = function (jump) {
        if (!this.points) return;
        var top = this.list.getBoundingClientRect().top, goal = window.innerHeight * 0.62 - top;
        if (still.matches) goal = this.height + 999;
        this.goal = goal;
        if (jump) this.now = goal;
        this.show();
        if (Math.abs(this.goal - this.now) > 0.5) this.run();
    };

    Journey.prototype.run = function () {
        var self = this;
        if (this.running) return;
        this.running = true;
        window.requestAnimationFrame(function frame() {
            self.now += (self.goal - self.now) * 0.14;
            if (Math.abs(self.goal - self.now) < 0.5) { self.now = self.goal; self.running = false; }
            self.show();
            if (self.running) window.requestAnimationFrame(frame);
        });
    };

    Journey.prototype.show = function () {
        var y = this.now, points = this.points, head = points[0];
        this.lines.forEach(function (l, i) {
            var a = points[i], b = points[i + 1], t = Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y)));
            l.line.setAttribute('x2', l.x1 + (l.x2 - l.x1) * t);
            l.line.setAttribute('y2', l.y1 + (l.y2 - l.y1) * t);
            l.line.style.opacity = t ? 1 : 0;
            if (t > 0) head = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        });
        this.stops.forEach(function (stop, i) { stop.classList.toggle('is-lit', y >= points[i].y - 4); });
        this.comet.setAttribute('transform', 'translate(' + head.x + ' ' + head.y + ')');
        this.comet.style.opacity = y > points[0].y && y < points[points.length - 1].y ? 1 : 0;
        this.element.classList.toggle('is-complete', y >= points[points.length - 1].y);
    };

    // At the end the whole way hangs in the sky as one constellation
    Journey.prototype.drawWhole = function () {
        var next = window.velaRandom(this.title + '~'), n = this.stops.length, self = this;
        if (n < 4) { if (this.whole) this.whole.remove(); this.whole = null; return; }
        var svg = make('svg', { viewBox: '0 0 1000 360' }, this.whole), points = this.stops.map(function (_, i) {
            return { x: 80 + 840 * i / (n - 1) + (i && i < n - 1 ? (next() - 0.5) * 180 / n : 0), y: 120 + (i % 2 ? -25 : 95) + next() * 40 };
        });
        points.forEach(function (p, i) {
            var b = points[i + 1];
            if (!b) return;
            var line = make('line', { 'class': 'way', x1: p.x, y1: p.y, x2: b.x, y2: b.y, pathLength: 1 }, svg);
            line.style.transitionDelay = 0.13 * i + 's';
        });
        points.forEach(function (p, i) {
            make('circle', { 'class': 'comet-glow', cx: p.x, cy: p.y, r: 16 }, svg);
            make('circle', { 'class': 'whole-star', cx: p.x, cy: p.y, r: 4 + next() * 3 }, svg);
            var label = self.stops[i].querySelector('h3').textContent.trim();
            if (!label || /^\d+$/.test(label)) return;
            // Short wrapped lines spaced cleanly away from the constellation
            var rows = [''], up = p.y < (points[i - 1] || points[i + 1]).y;
            label.split(/\s+/).forEach(function (word) {
                if ((rows[rows.length - 1] + ' ' + word).length > 12 && rows[rows.length - 1]) rows.push(word);
                else rows[rows.length - 1] = (rows[rows.length - 1] + ' ' + word).trim();
            });
            rows.forEach(function (row, k) {
                make('text', { x: p.x, y: up ? p.y - 26 - (rows.length - 1 - k) * 24 : p.y + 38 + k * 24 }, svg).textContent = row;
            });
        });
    };

    Array.prototype.forEach.call(document.querySelectorAll('.journey'), function (element) {
        if (!element.querySelector('.stop') || !window.velaRandom) return;
        var journey = new Journey(element);
        document.documentElement.classList.add('has-journey');
        new ResizeObserver(function () {
            if (Math.abs(journey.list.clientWidth - journey.width) > 1 || Math.abs(journey.list.clientHeight - journey.height) > 1 || !journey.points) journey.layout();
        }).observe(journey.list);
        journey.layout();
        window.addEventListener('scroll', function () { journey.update(); }, { passive: true });
        ['vela:scheme', 'theme:colors'].forEach(function (name) { document.addEventListener(name, function () { journey.paintSky(); }); });
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { journey.paintSky(); });
    });
})();
