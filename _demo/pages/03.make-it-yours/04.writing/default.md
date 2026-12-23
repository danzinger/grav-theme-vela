---
title: 'Writing'
header_text: 'Headings, tables, notes, code and formulas.'
---

Everything on this page is ordinary Markdown.

## Text

A paragraph can be **bold**, *italic* or ~~deleted~~, it can contain a [link](/), `code`, <kbd>Ctrl</kbd> + <kbd>S</kbd> and <mark>marked words</mark>. Water is H<sub>2</sub>O, the area is 500 deg<sup>2</sup>.

> We are made of star-stuff.
>
> <cite>Carl Sagan</cite>

## Lists

* Things to bring
    * Chair
    * Red torch
* Things to leave at home
    * Expectations

1. Find the Milky Way
2. Find the two crosses
3. Find out which one is wrong

## Tables

| Name | Type | Magnitude |
| :-- | :-- | --: |
| IC 2391 | Open cluster | 2.5 |
| NGC 3132 | Planetary nebula | 9.9 |
| NGC 3201 | Globular cluster | 6.8 |

## Notes

With the plugin [Markdown Notices](https://github.com/getgrav/grav-plugin-markdown-notices) you write `!!!` in front of a line. Turn off its option "Use built-in CSS", then Vela takes care of the design.

<div class="notices yellow"><p>The Moon rises at 23:40 tonight.</p></div>
<div class="notices red"><p>Never look at the Sun through binoculars.</p></div>
<div class="notices blue"><p>East is left on a star chart, because you look up and not down.</p></div>
<div class="notices green"><p>Hold the chart over your head and it is right again.</p></div>

## Code

```python
def distance_in_light_years(parallax):
    return 3.26 / parallax
```

## Formulas

Browsers can display MathML without any plugin. If you prefer LaTeX, install the plugin MathJax.

<math display="block"><mrow><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></mrow></math>
