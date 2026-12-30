/*
 * Vela draws a constellation for every page, from the letters of its title. The same title always gives the same
 * stars. In the light scheme the sky looks like a printed star chart, in the dark scheme like the night.
 *
 * <div class="sky" data-sky="Page title"><canvas></canvas></div>
 *   data-stars="vela"   a real constellation instead of the one from the title: vela, false-cross, crux
 *   data-photo          the sky lies on a photo: only the constellation is drawn, no star field
 *   data-planet         there is a round photo at the right (shop window), the constellation stays left of it
 *   data-mini           small version for the chapter tiles: no letters, no motion
 *
 * Change data-sky at any time and the stars swim to their new places. The colours come from css/shop.css (--sky-...).
 */
(function () {
    'use strict';

    var still = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Right ascension in hours, declination in degrees, magnitude, name. Lines connect the indices.
    var REAL = {
        'vela': {
            stars: [[8.158, -47.34, 1.8, 'γ'], [8.745, -54.71, 1.96, 'δ'], [9.369, -55.01, 2.5, 'κ'], [9.948, -54.57, 3.5, 'φ'],
                [10.779, -49.42, 2.7, 'μ'], [10.622, -48.23, 3.8, 'p'], [10.246, -42.12, 3.85, 'q'], [9.511, -40.47, 3.6, 'ψ'],
                [9.133, -43.43, 2.2, 'λ'], [9.070, -47.10, 3.75, 'c'], [8.671, -52.92, 3.6, 'ο']],
            lines: [[0, 10], [10, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [8, 9]]
        },
        'false-cross': {
            stars: [[8.745, -54.71, 1.96, 'δ Vel'], [9.369, -55.01, 2.5, 'κ Vel'], [8.375, -59.51, 1.86, 'ε Car'], [9.285, -59.28, 2.2, 'ι Car']],
            lines: [[0, 3], [1, 2]]
        },
        'crux': {
            stars: [[12.443, -63.10, 0.8, 'α'], [12.795, -59.69, 1.25, 'β'], [12.519, -57.11, 1.6, 'γ'], [12.252, -58.75, 2.8, 'δ'], [12.356, -60.40, 3.6, 'ε']],
            lines: [[0, 2], [1, 3]]
        }
    };
    var GREEK = 'αβγδεζηθικλμ';

    function seed(text) {
        var h = 1779033703 ^ text.length;
        for (var i = 0; i < text.length; i++) {
            h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
            h = h << 13 | h >>> 19;
        }
        return h >>> 0;
    }

    function random(a) {
        return function () {
            a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    function distance(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    // The stars come from the letters, the lines take the shortest way through all of them
    function fromTitle(title) {
        var letters = Array.from(title.toLowerCase()).filter(function (c) { return /[^\s.,:;!?'"()\-–—]/.test(c); });
        var next = random(seed(title));
        while (letters.length < 7) letters.push(String.fromCharCode(97 + Math.floor(next() * 26)));
        var count = Math.min(letters.length, 11), stars = [], lines = [], i, tries;
        for (i = 0; i < count; i++) {
            var letter = letters[Math.floor(i * letters.length / count)].codePointAt(0), star;
            tries = 0;
            do {
                star = {
                    x: (i + 0.5 + (next() - 0.5) * 1.5) / count,
                    y: ((letter * 0.618 + next() * 0.7) % 1) * 0.62,
                    mag: 1.2 + next() * 2.8
                };
            } while (stars.some(function (s) { return distance(s, star) < 0.13; }) && ++tries < 30);
            stars.push(star);
        }
        var inside = [0], outside = stars.map(function (_, n) { return n; }).slice(1);
        while (outside.length) {
            var best = null;
            inside.forEach(function (a) {
                outside.forEach(function (b) {
                    var d = distance(stars[a], stars[b]);
                    if (!best || d < best.d) best = { a: a, b: b, d: d };
                });
            });
            lines.push([best.a, best.b]);
            inside.push(best.b);
            outside.splice(outside.indexOf(best.b), 1);
        }
        // One more line closes a loop, as in most real constellations
        var ends = stars.map(function (_, n) { return n; }).filter(function (n) {
            return lines.filter(function (l) { return l[0] === n || l[1] === n; }).length === 1;
        });
        var loop = null;
        ends.forEach(function (a) {
            stars.forEach(function (s, b) {
                var known = lines.some(function (l) { return l[0] === a && l[1] === b || l[0] === b && l[1] === a; });
                var d = distance(stars[a], s);
                if (a !== b && !known && d < 0.42 && (!loop || d > loop.d)) loop = { a: a, b: b, d: d };
            });
        });
        if (loop && count > 6) lines.push([loop.a, loop.b]);
        stars.slice().sort(function (a, b) { return a.mag - b.mag; }).forEach(function (s, n) { s.name = GREEK[n]; });
        return { stars: stars, lines: lines };
    }

    // East is left on the sky, so right ascension grows to the left
    function fromCatalogue(entry) {
        var mid = entry.stars.reduce(function (sum, s) { return sum + s[1]; }, 0) / entry.stars.length;
        var squeeze = Math.cos(mid * Math.PI / 180) * 15;
        return {
            stars: entry.stars.map(function (s) { return { x: -s[0] * squeeze, y: -s[1], mag: s[2], name: s[3] }; }),
            lines: entry.lines
        };
    }

    // Scale to the free part of the header without changing the shape
    function fit(figure, box) {
        var xs = figure.stars.map(function (s) { return s.x; }), ys = figure.stars.map(function (s) { return s.y; });
        var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys);
        var w = Math.max.apply(0, xs) - x0 || 1, h = Math.max.apply(0, ys) - y0 || 1;
        var scale = Math.min(box.w / w, box.h / h);
        var left = box.x + (box.w - w * scale) / 2, top = box.y + (box.h - h * scale) / 2;
        figure.stars.forEach(function (s) {
            s.px = left + (s.x - x0) * scale;
            s.py = top + (s.y - y0) * scale;
        });
    }

    function Sky(element) {
        this.element = element;
        this.canvas = element.querySelector(':scope > canvas');
        this.context = this.canvas.getContext('2d');
        this.back = document.createElement('canvas');
        this.mini = element.hasAttribute('data-mini');
        this.photo = element.hasAttribute('data-photo');
        var real = REAL[element.getAttribute('data-stars')];
        this.title = element.getAttribute('data-sky') || '';
        this.figure = real ? fromCatalogue(real) : fromTitle(this.title);
        this.meteor = null;
        this.begin = null;
        this.visible = false;
    }

    // Every colour is written as "red,green,blue"
    Sky.prototype.colors = function () {
        var style = getComputedStyle(this.element);
        function get(name, other) { return style.getPropertyValue(name).trim() || other; }
        var night = this.photo || get('--sky-night') === '1' || get('--sky-always') === '1';
        var chart = get('--sky-chart', '20,34,74'), line = get('--sky-line', '176,200,255');
        return {
            night: night,
            star: night ? '232,238,255' : chart,
            line: this.photo ? 'rgba(255,255,255,.8)' : night ? 'rgba(' + line + ',.62)' : 'rgba(' + chart + ',.5)',
            grid: night ? 'rgba(' + line + ',.11)' : 'rgba(' + chart + ',.13)',
            name: this.photo ? '#fff' : night ? 'rgba(' + line + ',.95)' : 'rgba(' + chart + ',.8)',
            halo: get('--sky-halo', '170,195,255'),
            tints: get('--sky-tints', '110,140,255/150,120,230/90,170,230/255,170,140').split('/')
        };
    };

    // Find the place for every star in this size of the header
    Sky.prototype.place = function () {
        var w = this.w, h = this.h, wide = w > 760;
        fit(this.figure, this.mini
            ? { x: w * 0.14, y: h * 0.18, w: w * 0.72, h: h * 0.64 }
            : this.element.hasAttribute('data-planet')
                ? wide ? { x: w * 0.06, y: h * 0.15, w: w * 0.44, h: h * 0.3 } : { x: w * 0.08, y: h * 0.12, w: w * (this.element.querySelector('.is-drawn') ? 0.46 : 0.84), h: h * 0.17 }
                : wide ? { x: w * 0.54, y: h * 0.13, w: w * 0.39, h: h * 0.6 } : { x: w * 0.12, y: h * 0.12, w: w * 0.76, h: h * 0.4 });
    };

    Sky.prototype.resize = function () {
        var box = this.element.getBoundingClientRect();
        if (!box.width || !box.height) return;
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        this.w = box.width;
        this.h = box.height;
        [this.canvas, this.back].forEach(function (c) {
            c.width = Math.round(box.width * ratio);
            c.height = Math.round(box.height * ratio);
        });
        this.ratio = ratio;
        this.morph = null;
        this.place();
        this.drawBack();
        this.draw(this.begin === null || still.matches || this.mini ? 1e9 : performance.now() - this.begin);
    };

    // The title changed, perhaps while somebody types: the same night, other stars
    Sky.prototype.rename = function () {
        var before = this.figure.stars;
        this.title = this.element.getAttribute('data-sky') || '';
        this.figure = fromTitle(this.title);
        if (!this.w) return;
        this.place();
        if (still.matches || this.mini) { this.draw(1e9); return; }
        this.figure.stars.forEach(function (s, n) {
            var old = before[n] || before[n % before.length];
            s.from = { x: old.px, y: old.py, mag: before[n] ? old.mag : 5 };
            s.to = { x: s.px, y: s.py, mag: s.mag };
        });
        this.morph = performance.now();
        this.begin = this.morph - 3000;
        this.run();
    };

    Sky.prototype.disc = function (c, x, y, r, color) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
    };

    // Everything that never moves: glow of the Milky Way, grid of the chart, field stars
    Sky.prototype.drawBack = function () {
        var c = this.back.getContext('2d'), col = this.colors(), w = this.w, h = this.h, i;
        c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
        c.clearRect(0, 0, w, h);
        this.sparkling = [];
        if (this.photo) return;
        var next = random(seed(this.title + '*'));
        var tilt = -0.55 + next() * 0.5, cx = w * (0.55 + next() * 0.3), cy = h * (0.25 + next() * 0.4), long = Math.max(w, h);

        function band(spread) {
            var along = (next() - 0.5) * 2.2 * long, across = (next() + next() + next() - 1.5) * spread * h;
            return [cx + along * Math.cos(tilt) - across * Math.sin(tilt), cy + along * Math.sin(tilt) + across * Math.cos(tilt)];
        }

        if (col.night) {
            var tints = col.tints;
            for (i = 0; i < (this.mini ? 14 : 46); i++) {
                var p = band(0.5), r = h * (0.16 + next() * 0.34), tint = tints[Math.floor(next() * next() * tints.length)];
                var glow = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
                glow.addColorStop(0, 'rgba(' + tint + ',' + (0.03 + next() * 0.05) + ')');
                glow.addColorStop(1, 'rgba(' + tint + ',0)');
                c.fillStyle = glow;
                c.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
            }
        }

        // Hour and declination circles around a pole outside of the picture
        if (!this.mini) {
            var px = w * 0.72, py = h * 2.3;
            c.strokeStyle = col.grid;
            c.lineWidth = 1;
            for (i = 1; i < 12; i++) {
                c.beginPath();
                c.arc(px, py, h * (0.9 + i * 0.32), 0, 7);
                c.stroke();
            }
            for (i = 0; i < 48; i++) {
                var a = i * Math.PI / 24;
                c.beginPath();
                c.moveTo(px + Math.cos(a) * h * 0.9, py + Math.sin(a) * h * 0.9);
                c.lineTo(px + Math.cos(a) * long * 3, py + Math.sin(a) * long * 3);
                c.stroke();
            }
        }

        var many = Math.round(w * h / (this.mini ? 420 : 900)) * (col.night ? 1 : 0.45);
        for (i = 0; i < many; i++) {
            var inBand = next() < 0.55, q = inBand ? band(0.42) : [next() * w, next() * h];
            var size = 0.35 + Math.pow(next(), 9) * (this.mini ? 1 : 1.7), tone = next();
            var color = !col.night ? col.star : tone > 0.93 ? '255,206,170' : tone > 0.8 ? '190,208,255' : col.star;
            var alpha = 0.25 + next() * 0.6;
            this.disc(c, q[0], q[1], size, 'rgba(' + color + ',' + alpha + ')');
            if (size > 0.95 && this.sparkling.length < 40) this.sparkling.push([q[0], q[1], size, next() * 7]);
        }
    };

    Sky.prototype.draw = function (time) {
        var c = this.context, col = this.colors(), self = this, mini = this.mini;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, this.canvas.width, this.canvas.height);
        c.drawImage(this.back, 0, 0);
        c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);

        if (col.night && time < 1e9) {
            this.sparkling.forEach(function (s) {
                var on = Math.sin(time / 900 + s[3]);
                if (on > 0.3) self.disc(c, s[0], s[1], s[2] * 1.5, 'rgba(255,255,255,' + (on - 0.3) * 0.7 + ')');
            });
        }

        var settled = 1;
        if (this.morph) {
            var go = Math.min(1, (performance.now() - this.morph) / 750), ease = go < 0.5 ? 4 * go * go * go : 1 - Math.pow(-2 * go + 2, 3) / 2;
            settled = go;
            this.figure.stars.forEach(function (s) {
                s.px = s.from.x + (s.to.x - s.from.x) * ease;
                s.py = s.from.y + (s.to.y - s.from.y) * ease;
                s.mag = s.from.mag + (s.to.mag - s.from.mag) * ease;
            });
            if (go === 1) this.morph = null;
        }

        // One line after the other
        var lines = this.figure.lines, stars = this.figure.stars, step = 1500 / lines.length;
        c.strokeStyle = col.line;
        c.lineWidth = mini ? 0.9 : this.photo ? 1.5 : 1.7;
        c.lineCap = 'round';
        c.globalAlpha = settled * settled;
        lines.forEach(function (l, n) {
            var part = Math.max(0, Math.min(1, (time - 250 - n * step) / (step * 1.6)));
            if (!part) return;
            part = 1 - Math.pow(1 - part, 3);
            var a = stars[l[0]], b = stars[l[1]], d = Math.hypot(b.px - a.px, b.py - a.py) || 1;
            var gap = mini ? 4 : 9, ux = (b.px - a.px) / d, uy = (b.py - a.py) / d;
            if (d < gap * 2.5) return;
            c.beginPath();
            c.moveTo(a.px + ux * gap, a.py + uy * gap);
            c.lineTo(a.px + ux * (gap + (d - 2 * gap) * part), a.py + uy * (gap + (d - 2 * gap) * part));
            c.stroke();
        });

        c.globalAlpha = 1;
        stars.forEach(function (s) {
            var r = Math.max(1.3, 6.4 - s.mag * 1.05) * (mini ? 0.55 : 1);
            if (col.night) {
                var halo = c.createRadialGradient(s.px, s.py, 0, s.px, s.py, r * 5);
                halo.addColorStop(0, 'rgba(' + col.halo + ',.6)');
                halo.addColorStop(1, 'rgba(' + col.halo + ',0)');
                c.fillStyle = halo;
                c.fillRect(s.px - r * 5, s.py - r * 5, r * 10, r * 10);
            }
            self.disc(c, s.px, s.py, r, 'rgb(' + (col.night ? '255,255,255' : col.star) + ')');
        });

        if (!mini) {
            c.globalAlpha = Math.max(0, Math.min(1, (time - 1300) / 700)) * settled;
            c.fillStyle = col.name;
            c.font = 'italic 16px Literata, Georgia, serif';
            stars.forEach(function (s) { c.fillText(s.name || '', s.px + 11, s.py - 8); });
            c.globalAlpha = 1;
        }

        if (this.meteor) {
            var t = (performance.now() - this.meteor.start) / 750;
            if (t >= 1) this.meteor = null;
            else {
                var m = this.meteor, x = m.x + m.dx * t, y = m.y + m.dy * t, tail = 0.35 * Math.sin(t * Math.PI);
                var trail = c.createLinearGradient(x, y, x - m.dx * tail, y - m.dy * tail);
                trail.addColorStop(0, 'rgba(' + (col.night ? '255,255,255' : col.star) + ',' + (1 - t) + ')');
                trail.addColorStop(1, 'rgba(' + col.star + ',0)');
                c.strokeStyle = trail;
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(x - m.dx * tail, y - m.dy * tail);
                c.stroke();
            }
        }
    };

    Sky.prototype.run = function () {
        var self = this;
        if (this.running || still.matches || this.mini) return;
        this.running = true;
        this.visible = true;
        if (this.begin === null) this.begin = performance.now();
        window.requestAnimationFrame(function frame(now) {
            if (!self.visible || document.hidden) { self.running = false; return; }
            var time = now - self.begin;
            self.draw(time);
            if (time < 2600 || self.meteor || self.morph) {
                window.requestAnimationFrame(frame);
            } else {
                self.running = false;
            }
        });
    };

    // A click on the sky: a shooting star
    Sky.prototype.listen = function () {
        var self = this;
        this.element.addEventListener('click', function (event) {
            if (still.matches || event.target.closest('a, button')) return;
            var box = self.element.getBoundingClientRect();
            self.meteor = {
                x: event.clientX - box.left, y: event.clientY - box.top,
                dx: -self.w * 0.22 - 90, dy: self.h * 0.28 + 30, start: performance.now()
            };
            self.run();
        });
    };

    var skies = Array.prototype.map.call(document.querySelectorAll('[data-sky]'), function (e) { return new Sky(e); });
    window.velaRandom = function (text) { return random(seed(text)); };
    var sizes = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) {
            skies.forEach(function (s) { if (s.element === entry.target) s.resize(); });
        });
    });
    var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            skies.forEach(function (s) {
                if (s.element !== entry.target) return;
                s.visible = entry.isIntersecting;
                if (s.visible) s.run();
            });
        });
    });
    var names = new MutationObserver(function (changes) {
        skies.forEach(function (s) {
            if (!changes.some(function (c) { return c.target === s.element; })) return;
            s.rename();
            var head = s.mini ? null : s.element.querySelector('h1');
            if (head) head.classList.toggle('is-long', s.title.length > (s.element.classList.contains('shop-head') ? 16 : 26));
        });
    });
    function begin(s) {
        s.resize();
        names.observe(s.element, { attributes: true, attributeFilter: ['data-sky'] });
        sizes.observe(s.element);
        if (!s.mini) { seen.observe(s.element); s.listen(); }
    }
    skies.forEach(begin);
    // Search results that arrive while somebody types have a sky too
    new MutationObserver(function () {
        skies = skies.filter(function (s) { return s.element.isConnected; });
        Array.prototype.forEach.call(document.querySelectorAll('[data-sky]'), function (e) {
            if (skies.some(function (s) { return s.element === e; })) return;
            var s = new Sky(e);
            skies.push(s);
            begin(s);
        });
    }).observe(document.body, { childList: true, subtree: true });
    function redraw() { skies.forEach(function (s) { s.resize(); }); }
    document.addEventListener('vela:scheme', redraw);
    document.addEventListener('theme:colors', redraw);
    document.addEventListener('visibilitychange', function () { skies.forEach(function (s) { if (s.visible) s.run(); }); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    if (document.fonts) document.fonts.ready.then(redraw);
})();
