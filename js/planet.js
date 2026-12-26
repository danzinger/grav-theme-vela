/*
 * The planet on the start page, as long as there is no photo: clouds, light and rings are calculated from the title, in
 * the colours of the site. The same title always gives the same planet.
 */
(function () {
    'use strict';

    var canvas = document.querySelector('[data-planet-of]');
    if (!canvas || !window.velaRandom) return;
    var table = new Float32Array(4096), turn, waves, spin, from, to;
    function seedPlanet(text) {
        var next = window.velaRandom((text || '') + 'planet');
        for (var i = 0; i < 4096; i++) table[i] = next();
        turn = -0.32 - next() * 0.2;
        waves = 5 + next() * 4;
        spin = next() * 40;
        from = 1.32 + next() * 0.1;
        to = 2.02 + next() * 0.2;
    }
    seedPlanet(canvas.getAttribute('data-planet-of'));

    // Smooth noise, x runs around the planet
    function noise(x, y) {
        var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        function at(a, b) { return table[(Math.imul(a, 73) + Math.imul(b, 409)) & 4095]; }
        xf = xf * xf * (3 - 2 * xf);
        yf = yf * yf * (3 - 2 * yf);
        var top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * xf, low = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * xf;
        return top + (low - top) * yf;
    }
    function clouds(x, y) {
        return noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.15 + noise(x * 8.7 + 3, y * 8.7) * 0.08;
    }

    var probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    function rgb(color) {
        canvas.style.color = color;
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = getComputedStyle(canvas).color;
        probe.fillRect(0, 0, 1, 1);
        return probe.getImageData(0, 0, 1, 1).data;
    }

    function paint() {
        // The canvas is larger than the planet, so that the rings have room
        var size = Math.min(1500, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5)));
        if (!size) return;
        canvas.width = canvas.height = size;
        var context = canvas.getContext('2d'), picture = context.createImageData(size, size), data = picture.data;
        var radius = size / 2 / 2.25, middle = size / 2, cos = Math.cos(turn), sin = Math.sin(turn), flat = 0.26;
        var steps = ['--planet-1', '--planet-2', '--planet-3', '--planet-4', '--planet-5'].map(function (name) { return rgb('var(' + name + ')'); });
        var shade = rgb('var(--planet-shade)'), light = [-0.62, -0.5, 0.6];

        function ramp(t, n) {
            t = Math.max(0, Math.min(0.9999, t)) * (steps.length - 1);
            var k = Math.floor(t);
            t -= k;
            return steps[k][n] + (steps[k + 1][n] - steps[k][n]) * t;
        }

        for (var py = 0; py < size; py++) {
            for (var px = 0; px < size; px++) {
                var x = (px - middle) / radius, y = (py - middle) / radius;
                var u = x * cos + y * sin, v = -x * sin + y * cos;
                var r = Math.sqrt(x * x + y * y), at = (py * size + px) * 4;
                var red = 0, green = 0, blue = 0, alpha = 0;

                if (r < 1.01) {
                    var z = Math.sqrt(Math.max(0, 1 - r * r));
                    // Tip the pole towards us, as the rings are tipped
                    var tilt = Math.asin(flat), la = v * Math.cos(tilt) + z * Math.sin(tilt), dz = -v * Math.sin(tilt) + z * Math.cos(tilt);
                    var lon = Math.atan2(u, dz) + spin, lat = Math.asin(Math.max(-1, Math.min(1, la)));
                    var curl = clouds(lon * 2.2, lat * 7) - 0.5, thin = clouds(lon * 1.3 + curl * 1.6, lat * 26 + curl * 5) - 0.5;
                    var tone = 0.5 + 0.36 * Math.sin(lat * waves + curl * 2.6) + thin * 0.62;
                    var day = x * light[0] + y * light[1] + z * light[2];
                    day = Math.max(0, Math.min(1, day * 1.25 + 0.16));
                    day = day * day * (3 - 2 * day);
                    // The shadow of the rings
                    var ring = Math.abs(v + 0.2 + 0.1 * u);
                    if (ring < 0.075 && z > 0.05) day *= 0.62 + 0.38 * ring / 0.075;
                    var rim = Math.pow(1 - z, 3) * day * 0.55;
                    red = shade[0] + (ramp(tone, 0) - shade[0]) * day; green = shade[1] + (ramp(tone, 1) - shade[1]) * day; blue = shade[2] + (ramp(tone, 2) - shade[2]) * day;
                    red += (255 - red) * rim; green += (255 - green) * rim; blue += (255 - blue) * rim;
                    alpha = Math.max(0, Math.min(1, (1.005 - r) * radius));
                }

                var far = Math.sqrt(u * u + v * v / (flat * flat));
                if (far > from && far < to && (v > 0 || r >= 0.995)) {
                    var place = (far - from) / (to - from);
                    var dense = (0.35 + 0.65 * noise(place * 26, 1)) * (0.55 + 0.45 * noise(place * 90, 7));
                    dense *= Math.min(1, place * 14) * Math.min(1, (1 - place) * 9);
                    dense *= 1 - 0.9 * Math.max(0, Math.min(1, 1.7 - Math.abs(place - 0.65) / 0.018));
                    // Behind the planet the rings lie in its shadow
                    var dark = v < 0 && Math.abs(v + u * 0.12) < 0.42 && u > 0.2 && u < 1.75 ? 0.28 : 1;
                    dense = Math.min(1, dense * 1.15) * 0.92;
                    var ice = 0.72 + noise(place * 14, 3) * 0.3, cr = ramp(ice, 0) * dark, cg = ramp(ice, 1) * dark, cb = ramp(ice, 2) * dark;
                    red = red + (cr - red) * dense; green = green + (cg - green) * dense; blue = blue + (cb - blue) * dense;
                    if (alpha < 1) {
                        if (!alpha) { red = cr; green = cg; blue = cb; }
                        alpha = alpha + dense * (1 - alpha);
                    }
                }
                data[at] = red; data[at + 1] = green; data[at + 2] = blue; data[at + 3] = alpha * 255;
            }
        }
        context.putImageData(picture, 0, 0);
        canvas.style.color = '';
    }

    paint();
    var lastName = canvas.getAttribute('data-planet-of');
    new MutationObserver(function () {
        var current = canvas.getAttribute('data-planet-of');
        if (current === lastName) return;
        lastName = current;
        seedPlanet(current);
        paint();
    }).observe(canvas, { attributes: true, attributeFilter: ['data-planet-of'] });
    var width = canvas.clientWidth, later;
    new ResizeObserver(function () {
        if (Math.abs(canvas.clientWidth - width) < 40) return;
        width = canvas.clientWidth;
        clearTimeout(later);
        later = setTimeout(paint, 200);
    }).observe(canvas);
    ['vela:scheme', 'theme:colors'].forEach(function (name) { document.addEventListener(name, paint); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
})();
