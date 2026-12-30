/*
 * Mermaid diagrams in the colours of the page. Works with the plugin "Mermaid Diagrams" as it is, nothing to set.
 *
 * Mermaid can only calculate with plain colours, so they are read from the variables of css/night.css and css/shop.css.
 * Another palette, light or dark: the diagrams are drawn again. A colour in the diagram itself always wins, and so does
 * a theme somebody chose for Mermaid.
 */
(function () {
    'use strict';
    var mermaid = window.mermaid;
    if (!mermaid) return;
    var boxes = Array.prototype.slice.call(document.querySelectorAll('.mermaid'));

    var probe = document.createElement('i');
    probe.hidden = true;
    document.body.append(probe);

    // A variable as [red, green, blue]
    function read(name) {
        probe.style.color = 'var(--' + name + ')';
        var value = getComputedStyle(probe).color, parts = value.match(/[\d.]+/g).slice(0, 3).map(Number);
        return /^color\(/.test(value) ? parts.map(function (v) { return v * 255; }) : parts;
    }
    function mix(a, b, share) { return a.map(function (v, i) { return v * share + b[i] * (1 - share); }); }
    function hex(c) { return '#' + c.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }
    function light(c) {
        var l = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
        return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    }
    function contrast(a, b) { var x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

    function colours() {
        var paper = read('vela-paper'), raised = read('vela-raised'), ink = read('vela-ink'), quiet = read('vela-quiet'),
            line = read('vela-line'), link = read('vela-link'), warm = read('vela-warm');
        var tints = (getComputedStyle(document.documentElement).getPropertyValue('--sky-tints').trim() || '110,140,255/150,120,230/90,170,230/255,170,140')
            .split('/').map(function (t) { return t.split(',').map(Number); });

        // The glow of the sky as fill colours, as strong as the text on them allows
        function fill(n) {
            var share = n % 8 < 4 ? 0.58 : 0.34;
            while (share > 0.1 && contrast(mix(tints[n % tints.length], paper, share), ink) < 5.5) share -= 0.03;
            return hex(mix(tints[n % tints.length], paper, share));
        }
        // The branches of a Git diagram: a line on the paper, and the paper as the colour of the name on it
        function branch(n) {
            var share = 0.85, own = n % 2 ? tints[n % tints.length] : n % 4 ? warm : link;
            while (share > 0 && contrast(mix(own, ink, share), paper) < 5) share -= 0.05;
            return hex(mix(own, ink, share));
        }
        var v = {
            darkMode: light(paper) < 0.2, background: hex(paper), fontFamily: 'Jost, "Century Gothic", sans-serif', fontSize: '17px',
            primaryColor: hex(raised), primaryTextColor: hex(ink), primaryBorderColor: hex(link),
            secondaryColor: fill(1), secondaryTextColor: hex(ink), secondaryBorderColor: hex(quiet),
            tertiaryColor: hex(mix(raised, paper, 0.5)), tertiaryTextColor: hex(ink), tertiaryBorderColor: hex(line),
            mainBkg: hex(raised), nodeBorder: hex(link), nodeTextColor: hex(ink), lineColor: hex(quiet), textColor: hex(ink), titleColor: hex(ink),
            clusterBkg: hex(mix(raised, paper, 0.45)), clusterBorder: hex(line), edgeLabelBackground: hex(paper), defaultLinkColor: hex(quiet),
            noteBkgColor: fill(3), noteTextColor: hex(ink), noteBorderColor: hex(warm),
            actorBkg: hex(raised), actorBorder: hex(link), actorTextColor: hex(ink), actorLineColor: hex(line), signalColor: hex(ink), signalTextColor: hex(ink),
            labelBoxBkgColor: hex(raised), labelBoxBorderColor: hex(link), labelTextColor: hex(ink), loopTextColor: hex(ink),
            activationBkgColor: fill(0), activationBorderColor: hex(link), sequenceNumberColor: hex(paper),
            sectionBkgColor: hex(mix(raised, paper, 0.7)), altSectionBkgColor: hex(paper), sectionBkgColor2: hex(mix(raised, paper, 0.7)), gridColor: hex(line), excludeBkgColor: hex(raised),
            taskBkgColor: fill(1), taskBorderColor: hex(link), taskTextColor: hex(ink), taskTextLightColor: hex(ink), taskTextDarkColor: hex(ink), taskTextOutsideColor: hex(ink), taskTextClickableColor: hex(link),
            activeTaskBkgColor: fill(0), activeTaskBorderColor: hex(warm), doneTaskBkgColor: hex(raised), doneTaskBorderColor: hex(quiet), critBkgColor: fill(3), critBorderColor: hex(warm), todayLineColor: hex(warm),
            labelColor: hex(ink), altBackground: hex(mix(raised, paper, 0.45)), compositeBackground: hex(paper), compositeTitleBackground: hex(raised), compositeBorder: hex(line), innerEndBackground: hex(link), specialStateColor: hex(ink), transitionColor: hex(quiet), transitionLabelColor: hex(ink), stateLabelColor: hex(ink), stateBkg: hex(raised),
            classText: hex(ink), attributeBackgroundColorOdd: hex(paper), attributeBackgroundColorEven: hex(raised),
            pieTitleTextColor: hex(ink), pieSectionTextColor: hex(ink), pieLegendTextColor: hex(ink), pieStrokeColor: hex(paper), pieOuterStrokeColor: hex(line), pieOpacity: '1', pieTitleTextSize: '20px', pieSectionTextSize: '16px', pieLegendTextSize: '17px',
            quadrantPointFill: hex(link), quadrantPointTextFill: hex(ink), quadrantTitleFill: hex(ink), quadrantXAxisTextFill: hex(ink), quadrantYAxisTextFill: hex(ink), quadrantInternalBorderStrokeFill: hex(line), quadrantExternalBorderStrokeFill: hex(quiet),
            commitLabelColor: hex(ink), commitLabelBackground: hex(raised), tagLabelColor: hex(ink), tagLabelBackground: hex(raised), tagLabelBorder: hex(link), commitLabelFontSize: '13px', tagLabelFontSize: '13px',
            scaleLabelColor: hex(ink), personBkg: hex(raised), personBorder: hex(link), relationColor: hex(quiet), relationLabelBackground: hex(paper), relationLabelColor: hex(ink), requirementBackground: hex(raised), requirementBorderColor: hex(link), requirementTextColor: hex(ink),
            xyChart: { backgroundColor: hex(paper), titleColor: hex(ink), xAxisTitleColor: hex(ink), xAxisLabelColor: hex(ink), xAxisTickColor: hex(quiet), xAxisLineColor: hex(quiet), yAxisTitleColor: hex(ink), yAxisLabelColor: hex(ink), yAxisTickColor: hex(quiet), yAxisLineColor: hex(quiet), plotColorPalette: [fill(0), hex(link), hex(warm), fill(1), fill(2), fill(3)].join(',') }
        };
        v.css = '';
        for (var n = 0; n < 12; n++) {
            v.css += '.actor-' + n + '{fill:' + branch(n) + '}';
            v['cScale' + n] = fill(n);
            v['cScaleLabel' + n] = v['cScaleInv' + n] = hex(ink);
            v['cScalePeer' + n] = hex(link);
            v['pie' + (n + 1)] = fill(n);
            if (n < 8) {
                v['git' + n] = branch(n);
                v['gitInv' + n] = v['gitBranchLabel' + n] = hex(paper);
                v['fillType' + n] = fill(n);
            }
            if (n < 4) { v['quadrant' + (n + 1) + 'Fill'] = fill(n + 4); v['quadrant' + (n + 1) + 'TextFill'] = hex(ink); }
        }
        return v;
    }

    var css = '.node rect,.node polygon,.node circle,.node path,rect.actor{stroke-width:1.5px}.edgePath path,.flowchart-link,.messageLine0,.messageLine1,.transition{stroke-width:1.5px}'
        + '.cluster rect{rx:10px;ry:10px}.node rect.label-container:not([rx]){rx:6px;ry:6px}.eventWrapper{filter:none}'
        + '.taskText,.taskTextOutsideRight,.taskTextOutsideLeft,.sectionTitle,.titleText,.tick text,.sequenceNumber,.er.entityLabel{font-family:Jost,"Century Gothic",sans-serif!important}.titleText{font-size:20px}.grid .tick text{font-size:13px}.loopLine{stroke-width:1.5px}';
    var initialize = mermaid.initialize, given = {};
    mermaid.initialize = function (config) {
        given = config || {};
        if (given.theme && given.theme !== 'default') return initialize.call(mermaid, given);
        var set = colours();
        var own = Object.assign({}, given, { startOnLoad: false, theme: 'base', themeVariables: Object.assign(set, given.themeVariables), themeCSS: css + set.css + (given.themeCSS || '') });
        delete set.css;
        // A chart with a time line takes the width it gets. On a phone it needs more, and can be scrolled
        var room = boxes[0] ? boxes[0].clientWidth : 0;
        own.gantt = Object.assign({ fontSize: 14, sectionFontSize: 15, barHeight: 28, barGap: 6, topPadding: 60, leftPadding: 110 }, room && room < 640 ? { useWidth: 760 } : {}, given.gantt);
        own.er = Object.assign({ fontSize: 15 }, given.er);
        initialize.call(mermaid, own);
    };

    // Whoever else starts Mermaid on this page starts it for the diagrams that are not in our hands
    var run = mermaid.run;
    mermaid.run = function (options) {
        var nodes = Array.prototype.slice.call(options && options.nodes || document.querySelectorAll(options && options.querySelector || '.mermaid'))
            .filter(function (node) { return !sources.has(node); });
        return nodes.length ? run.call(mermaid, Object.assign({}, options, { nodes: nodes })) : Promise.resolve();
    };

    var sources = new Map();
    function remember(box) {
        // Some versions of the plugin keep the text of the diagram beside it
        sources.set(box, box.dataset.source ? null : box.innerHTML);
    }
    function text(box) {
        if (sources.get(box) !== null) { box.innerHTML = sources.get(box); return; }
        box.textContent = new TextDecoder().decode(Uint8Array.from(atob(box.dataset.source), function (c) { return c.charCodeAt(0); }));
    }

    // Small enough for a phone, but never too small to read: the rest can be scrolled
    function fit(box) {
        var svg = box.querySelector('svg');
        if (!svg || !svg.viewBox.baseVal) return;
        svg.style.minWidth = Math.round(svg.viewBox.baseVal.width * 0.8) + 'px';
        if (box.scrollWidth > box.clientWidth + 1) box.tabIndex = 0; else box.removeAttribute('tabindex');
    }

    var busy = Promise.resolve();
    function draw() {
        busy = busy.then(function () {
            mermaid.initialize(given);
            boxes.forEach(function (box) { box.style.minHeight = box.offsetHeight + 'px'; box.removeAttribute('data-processed'); text(box); });
            return run.call(mermaid, { nodes: boxes }).catch(function (error) { console.error(error); });
        }).then(function () {
            boxes.forEach(function (box) { box.style.minHeight = ''; box.classList.remove('is-waiting'); fit(box); });
        });
        return busy;
    }

    mermaid.initialize(given);
    if (!boxes.length) return;
    boxes.forEach(function (box) { remember(box); box.classList.add('is-waiting'); });
    // The labels are measured, so the font has to be there first
    var fonts = document.fonts ? Promise.race([document.fonts.load('17px Jost'), new Promise(function (go) { setTimeout(go, 1500); })]) : Promise.resolve();
    window.addEventListener('load', function () { fonts.then(draw, draw); });

    var later;
    function again() { clearTimeout(later); later = setTimeout(draw, 30); }
    ['vela:scheme', 'theme:colors'].forEach(function (name) { document.addEventListener(name, again); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', again);
    window.addEventListener('resize', function () { boxes.forEach(fit); });
})();
