# Vela Theme

**Vela** is a modern [Grav](https://getgrav.org/) theme for studios, shops, guides, and stories. Every page title draws its own constellation header, or switch to a calm starfield or clean typographic canvas. Existing Vela 1 sites stay on Classic automatically when upgraded.

Demo: [demo.matthiasdanzinger.at/vela](https://demo.matthiasdanzinger.at/vela)

## Features

- Generative constellation headers with three scene modes: **Sky and planet**, **Calm starfield**, and **Clean canvas**.
- Eight built-in palettes plus **Your own colour** (OKLCH-derived readable tones), with automatic light/dark mode and matching mobile browser chrome.
- Standalone Night sky CSS (zero legacy jQuery, Slideout, or MetisMenu dependency).
- One-page **Shop window** template with products, prices, constellation timeline, gallery, opening hours, and mobile contact bar.
- Start pages generated from headings and lists, plus one-click starter pages inside Admin.
- Compatible with Grav 1.7 and Grav 2.0.

## Installation

### GPM Installation (Preferred)

```bash
bin/gpm install vela
```

### Manual Installation

Download the latest release ZIP, extract it to `user/themes/vela`, and set `theme: vela` in `user/config/system.yaml`.

## Updating

```bash
bin/gpm update vela
```

Put custom CSS overrides in `user/themes/vela/css-compiled/custom.css` so updates never overwrite them.

## Configuration

Open **Themes → Vela** in Grav Admin to choose your palette (visual swatch cards), header scene, light/dark preference, menu position, or add a ready-made starter page.
