---
title: 'Settings'
header_text: 'There are not many, and you can ignore all of them.'
---

You find all settings in the admin panel under Themes, Vela. Without the admin panel, write them into `user/config/themes/vela.yaml`.

| Setting | What it does |
| :-- | :-- |
| `look` | `night` is what you see here. `classic` is the plain look of Vela 1 |
| `palette` | The colours: `night`, `dawn`, `ember`, `sun`, `rose`, `jade`, `gold` or `violet` |
| `menu_position` | `top`, `side`, or `auto`: at the top if the first page is a shop window |
| `scheme` | `auto` follows the visitor's device. `light` and `dark` set the start value |
| `title_in_menu` | The name above the menu. Empty: the name of your site |
| `use_logo`, `custom_logo` | Your logo instead of the astronaut |
| `desktop_mode` | The menu stays open on large screens |
| `desktop_min_width` | From which width on, in pixels |
| `parents_routable` | The name of a parent page opens the page, the arrow shows its subpages |
| `hamburger_animation` | How the menu button moves. [All animations](https://jonsuh.com/hamburgers/) |

## For a single page

| In the header of a page | What it does |
| :-- | :-- |
| `header_image`, `header_text`, `header_credit`, `header_alt` | Photo, text, credit and description |
| `palette` | Other colours for this page |
| `mini_site: true` | This page and its subpages are a site of their own, with their own name, menu and colours. That is how the shops in this demo work |
| `constellation` | A real one: `vela`, `crux` or `false-cross` |
| `tiles: false` | No tiles for the subpages |

## Your own styles

Create the file `css-compiled/custom.css` in the theme folder. Updates never touch it. The colours are variables:

```css
:root {
    --vela-link: light-dark(#7a1fa2, #e3b5ff);
}
```

## Privacy

Vela loads nothing from other servers. The fonts are part of the theme.
