---
title: 'Install'
header_text: 'One command, and your own pages get their constellations.'
---

In the folder of your Grav site:

```
bin/gpm install vela
```

Grav then asks whether you want the demo content. Say yes and you get the worksheets, sky guide and shops as a starting point. Your own pages are kept as a backup in the folder `user`. Say no and your own pages get their skies right away.

Then choose the theme, in the admin panel under Themes or in `user/config/system.yaml`:

```yaml
pages:
  theme: vela
```

## A sky for every page

You do not have to do anything. Vela reads the title of a page and turns its letters into stars. The same title always gives the same constellation. Click on a sky to see a shooting star.

## A photo instead

Put a picture into the folder of the page and name it in the header of the page:

```yaml
title: The Pencil Nebula
header_image: pencil.jpg
header_text: A shock wave, seen from the side.
header_credit: ESO, CC BY 4.0
```

In the admin panel you find these fields in the tab "Header".
