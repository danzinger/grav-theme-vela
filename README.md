# Vela

**Courses, handbooks and documentation under the night sky.** A theme for [Grav](https://getgrav.org), made for sites with many nested pages.

![Vela](assets/readme-screenshot.jpg)

**[See the demo](https://demo.matthiasdanzinger.at/vela)**

* **A sky for every page.** Vela turns the letters of a title into a constellation. The same title always gives the same stars. You do nothing for it, it works with the pages you already have.
* **Or a photo.** `header_image: pencil.jpg` in the header of a page is enough.
* **A menu for many levels.** Swipe it in on a phone, leave it open on a desktop.
* **Tiles for subpages, links to the previous and next page, "On this page" for long texts.** All of it automatic.
* **Light and dark.** Like the visitor's device, with a switch in the menu.
* **No external requests.** The fonts are part of the theme.
* **Works with Grav 1.7 and 2**, with keyboard, screen reader and reduced motion.

## Coming from Vela 1

An update through Grav (admin panel or `bin/gpm update`) does not change how your site looks: it writes `look: classic` into your settings, and that is the look you had. To see the new one, choose *Themes > Vela > Look > Night sky*. If you update by hand or with git, set `look: classic` yourself in `user/config/themes/vela.yaml`.

## Demo content

`bin/gpm install vela` asks whether you want the demo content, the field guide to the southern sky from the demo. If you say yes, Grav keeps your own pages as a backup in the folder `user`. You can also copy the folder `_demo/pages` yourself.

## Settings

In the admin panel under Themes > Vela, or in `user/config/themes/vela.yaml`.

| Setting | What it does |
| :-- | :-- |
| `look` | `night` or `classic` (the look of Vela 1) |
| `scheme` | `auto` follows the visitor's device, `light` and `dark` set the start value |
| `title_in_menu` | The name above the menu, HTML is allowed. Empty: the name of your site |
| `use_logo`, `custom_logo`, `logo_size`, `size_dimension` | Your logo instead of the astronaut |
| `desktop_mode`, `desktop_min_width` | The menu stays open on screens wider than this |
| `parents_routable` | The name of a parent page opens the page, the arrow next to it shows its subpages |
| `hamburger_animation` | How the menu button moves, see [Hamburgers](https://jonsuh.com/hamburgers) |
| `notice` | The words above the notes of the [Markdown Notices plugin](https://github.com/getgrav/grav-plugin-markdown-notices). Turn off its option "Use built-in CSS" |

In the header of a single page:

| Field | What it does |
| :-- | :-- |
| `header_image` | A photo from the folder of the page |
| `header_text` | One or two sentences below the title, also on the tile of the page |
| `header_credit`, `header_alt` | Photo credit, description for visitors who cannot see the photo |
| `constellation` | A real constellation: `vela`, `crux` or `false-cross` |
| `tiles: false` | No tiles for the subpages |

Your own CSS goes into `css-compiled/custom.css`. Updates never touch this file.

## Table of contents

Give a page the template `toc-page` and write a nested Markdown list. Vela numbers it: 1, 1.1, 1.2, 1.2.1. Without the template, turn on Markdown Extra and wrap the list in `<div class="toc-page" markdown="1">`.

# Installation

Installing the Vela theme can be done in one of two ways. Our GPM (Grav Package Manager) installation method enables you to quickly and easily install the theme with a simple terminal command, while the manual method enables you to do so via a zip file. 

## GPM Installation (Preferred)

The simplest way to install this theme is via the [Grav Package Manager (GPM)](http://learn.getgrav.org/advanced/grav-gpm) through your system's Terminal (also called the command line).  From the root of your Grav install type:

    bin/gpm install vela

This will install the Vela theme into your `/user/themes` directory within Grav. Its files can be found under `/your/site/grav/user/themes/vela`.

## Manual Installation

To install this theme, just download the zip version of this repository and unzip it under `/your/site/grav/user/themes`. Then, rename the folder to `vela`. You can find these files either on [GitHub](https://github.com/danzinger/grav-theme-vela) or via [GetGrav.org](http://getgrav.org/downloads/themes).

You should now have all the theme files under

    /your/site/grav/user/themes/vela

>> NOTE: This theme is a modular component for Grav which requires the [Grav](http://github.com/getgrav/grav), [Error](https://github.com/getgrav/grav-theme-error) and [Problems](https://github.com/getgrav/grav-plugin-problems) plugins.

# Updating

As development for the Vela theme continues, new versions may become available that add additional features and functionality, improve compatibility with newer Grav releases, and generally provide a better user experience. Updating Vela is easy, and can be done through Grav's GPM system, as well as manually.

## GPM Update (Preferred)

The simplest way to update this theme is via the [Grav Package Manager (GPM)](http://learn.getgrav.org/advanced/grav-gpm). You can do this with this by navigating to the root directory of your Grav install using your system's Terminal (also called command line) and typing the following:

    bin/gpm update vela

This command will check your Grav install to see if your Vela theme is due for an update. If a newer release is found, you will be asked whether or not you wish to update. To continue, type `y` and hit enter. The theme will automatically update and clear Grav's cache.

## Manual Update

Manually updating Vela is pretty simple. Here is what you will need to do to get this done:

* Delete the `your/site/user/themes/vela` directory.
* Download the new version of the Vela theme from either [GitHub](https://github.com/danzinger/grav-theme-vela) or [GetGrav.org](http://getgrav.org/downloads/themes).
* Unzip the zip file in `your/site/user/themes` and rename the resulting folder to `vela`.
* Clear the Grav cache. The simplest way to do this is by going to the root Grav directory in terminal and typing `bin/grav clear-cache`.

> Note: Any changes you have made to any of the files listed under this directory will also be removed and replaced by the new set. Any files located elsewhere (for example a YAML settings file placed in `user/config/themes`) will remain intact.

# Credits

The menu slides with [Slideout.js](https://github.com/Mango/slideout) and folds with [Metismenu](https://github.com/onokumus/metismenu), the button comes from [Hamburgers](https://jonsuh.com/hamburgers). Vela was inspired by [Learn2](https://github.com/getgrav/grav-theme-learn2).

Fonts: [Jost](https://github.com/indestructible-type/Jost) and [Literata](https://github.com/googlefonts/literata), both under the SIL Open Font License (see `fonts`).

The photos in `_demo` are not under the licence of the theme. They come from ESO, NOIRLab, ESA/Webb (CC BY 4.0) and NASA/CXC, the credit is on every page. If you use them, keep the credit.
