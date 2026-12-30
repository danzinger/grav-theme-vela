# v2.4.0
##  12/31/2026

1. [](#new)
    * Mermaid diagrams take the colours of the site, light and dark, in every palette. Nothing to set, the plugin "Mermaid Diagrams" is enough (#21).
    * Subtopics to any depth, also with the menu at the top and in the menu on phones. From the third level on, the way there stands above the title (#22).
    * Search in the menu as soon as the plugin SimpleSearch or TNTSearch is installed. Every result shows its constellation (#18).
    * "Text size" in the theme settings: small, normal, large (#11).
    * Pictures in the text load when somebody gets near them, and room is kept for them, so the text does not jump (#19).
1. [](#improved)
    * In the Night sky look the name of a topic opens its page and the arrow opens its subtopics. "A page with pages below opens from the menu" is for Classic only.
    * "Your own colour" is right below the palettes and its card shows the colour at once.
    * A theme update no longer needs a cleared browser cache.
1. [](#bugfix)
    * The plugin "Mermaid Diagrams" reported an error in the Night sky look, because it needs jQuery.
    * Every palette except Midnight had only one of the four glow colours of its sky.
    * With the menu at the top, its words were dark on a photo in Midnight and Sun by day.

# v2.3.4
##  12/27/2026

1. [](#bugfix)
    * The menu beside the page was empty on wide screens. Entries with subpages have their arrows again.
    * A new site showed the Classic look as soon as a colour or any other setting was saved in Grav 2, or with a short settings file. It keeps the Night sky look now. Sites on Classic stay on Classic.
    * Contact forms, the login and the search results had no title, no margins and no menu button on phones.
    * Form fields have their size and colours back, the login can be read in the dark.

# v2.3.3
##  12/26/2026

1. [](#improved)
    * Regenerate the start-page planet live when `data-planet-of` changes, matching `sky.js`'s live constellation updates.
    * Added `data-site-name` and `data-site-art="data-sky"` hooks on the start-page header for live name previews.

# v2.3.2
##  12/26/2026

1. [](#improved)
    * Removed the Night trains maths worksheets from the bundled demo pages and the "Add a finished page" selector; existing user pages are left untouched on upgrade.

# v2.3.1
##  12/25/2026

1. [](#bugfix)
    * Added a version query string (`?v=2.3.1`) to unpipelined Night sky stylesheets so browsers with long cache headers load updated styles immediately after upgrading.
    * Output literal `#rrggbb` in `<meta name="theme-color">` instead of HTML-escaped `&#x23;`.

# v2.3.0
##  12/25/2026

1. [](#new)
    * Added Header scene control (Sky and planet, Calm starfield, or Clean canvas).
    * Added visual color-swatch palette cards in both Grav 1.7 and Grav 2 Admin theme settings.
1. [](#improved)
    * Decoupled Night sky from Classic `css-compiled/main.min.css` so modern pages load standalone CSS without legacy conflicts.
    * Added server-rendered and live-synced mobile browser theme colors (including custom colors), safe-area padding, and native accent colors.
    * Standard Grav theme README and refreshed 1:1 screenshots.
1. [](#bugfix)
    * Fixed constellation timeline label collisions by expanding the summary SVG viewBox, increasing line spacing, and skipping numeric-only labels.
    * Clamped star positions inside the center column gap, replaced the negative viewport margin sky hack so short timelines render cleanly, and raised unlit stop opacity for readability.
    * Removed unused Gulp, SCSS, source maps, and duplicate unminified CSS while keeping Classic CSS intact for v1 upgrades.

# v2.2.1
##  12/24/2026

1. [](#improved)
    * Stop the sky animation loop once the arrival reveal and any shooting star finish (zero idle CPU).
1. [](#bugfix)
    * Preserve the Classic layout automatically when upgrading an existing v1 config file that has no `look` key.
    * Fix double-escaped `map`, `email`, and `instagram` URLs in shop contact links.

# v2.2.0
##  12/24/2026

1. [](#new)
    * The start page is designed from your text. The first heading is the big title, every other heading becomes a section, lists turn into cards and steps. A planet stands where your photo will be.
    * Drop a photo on the start page and it is the big photo.
    * Your own colour: pick one, and sky, planet, buttons and links follow.
    * "Add a finished page" in the theme settings: hair salon, juice bar, noodle shop, watch shop, pottery, travel, dance school, maths worksheets or a guide, with photos, as the start page if you like.
1. [](#improved)
    * Photo, sentence and colours of a page are on the first tab, next to the text.
    * Theme settings start with name, logo and colours.
    * Hint boxes of Grav 2 in the colours of the theme.
    * New sites start in Dawn. Sites on 2.0 and 2.1 keep their colours and their start page, "Start page in sections" switches it on.
1. [](#bugfix)
    * An update no longer deletes your logo.
    * No more empty boxes in the menu at the side.

# v2.1.1
##  12/24/2026

1. [](#improved)
    * Rename a worksheet once. Its menu, tile and chapter links now follow the title.

# v2.1.0
##  12/24/2026

1. [](#new)
    * Night trains, three printable maths worksheets with fold-out answers.
1. [](#improved)
    * Night sky uses native menus and expandable chapters, with no Slideout, MetisMenu or jQuery dependency. Classic keeps its original menu.
    * A shorter cover brings the first paragraph into view. A single child page gets a tile too.
    * Repeated headings get unique links in the contents list.

# v2.0.0
##  12/23/2026

1. [](#new)
    * New page type "Shop window": products with an order button for WhatsApp, price list, timeline, pictures, opening hours with "Open now", contact. Every part is a form in the admin
    * The timeline draws itself from star to star while you scroll
    * Eight sets of colours, light and dark: Midnight, Dawn, Ember, Sun, Rose, Jade, Gold, Violet
    * Menu at the top for small sites, with links to the parts of the page
    * On phones: call, WhatsApp and directions at the bottom of the screen
    * `mini_site: true` turns a page and its subpages into a site of its own
    * New look "Night sky": every page gets its own constellation, drawn from the letters of its title
    * Photo, text and credit in the header of a page (`header_image`, `header_text`, `header_credit`), with fields in the admin
    * Light and dark, like the visitor's device, with a switch in the menu
    * Subpages as tiles, links to the previous and next page, "On this page" for long texts
    * Demo content: `bin/gpm install vela` offers it
    * German and English labels
1. [](#improved)
    * The fonts are part of the theme, no more requests to Google (new look)
    * The menu shows the name of your site if you do not set a title
    * Updated sites keep their look: the update sets `look: classic`. Change it under Themes > Vela > Look

# v1.3.2
##  12/23/2026

1. [](#improved)
    * The demo moved to https://demo.matthiasdanzinger.at/vela
    * The default menu title no longer shows an old version number
1. [](#bugfix)
    * Pages without subpages stay correctly announced by screen readers after a submenu was opened

# v1.3.1
##  12/23/2026

1. [](#bugfix)
    * Grav 2: saving the theme settings in the admin switched off the logo
    * Grav 2: uploading a logo in the admin did not work
    * Theme updates no longer overwrite `css-compiled/custom.css`. The file is not included anymore, just create it if you need it
    * Screen readers: the focus stays in the menu after opening it, and pages without subpages are no longer announced as collapsed
    * Grav 2: the label of the hamburger animation setting showed HTML code

# v1.3.0
##  12/23/2026

1. [](#improved)
    * Parent pages routable in menu: the arrow now shows the subpages, the name opens the page. No more reopening the menu on small screens to get to a subpage
    * The menu button can be used with keyboard and screen reader
    * Tested with Grav 2 and marked as compatible
1. [](#bugfix)
    * Text in Mermaid diagrams was not visible (#21)
    * Grav 2: open and closed submenus were not announced correctly to screen readers

# v1.2.5
##  02/23/2025

1. [](#update)
    * Added modular page and text module
1. [](#bugfix)
    * Added req. fields in blueprints.yaml
    * Changelog parsing error

# v1.2.4
##  02/26/2022

1. [](#update)
    * Updated dependencies

# v1.2.3
##  04/04/2021

1. [](#bugfix)
    * Fixed twig autoescape issues (#12)

# v1.2.2
##  05/30/2020

1. [](#bugfix)
    * added default favicon

# v1.2.1
##  05/23/2020

1. [](#bugfix)
    * prevent tap-color on webkit browsers
    * slideout panel did not reach to the bottom if content margin was present

# v1.2.0
##  05/23/2020

1. [](#new)
    * user can upload logo
1. [](#bugfix)
    * menu content does not flash anymore on page load
1. [](#improved)
    * updated readme
    * restructured scss

# v1.1.4
##  05/16/2020

1. [](#bugfix)
    * minor css updates

# v1.1.3
##  04/19/2019

1. [](#new)
    * Reincluded pure.css and normalize.css
1. [](#bugfix)
    * Fixed cross browser issues
    * minor bugfixes

# v1.1.2
##  04/19/2019

1. [](#bugfix)
    * Fixed compatibility issue with mathjax plugin

    
# v1.1.1
##  04/18/2019

1. [](#bugfix)
    * Fixed bug with content width in default template


# v1.1.0
##  04/18/2019

1. [](#improved)
    * Typography: using fluid typography & changed defaults
    * Persistent selection of active page in menu
    * Improved desktop-friendliness
1. [](#new)
    * Optional desktop mode: off-canvas menu always open 
    * Navigate to routable parents in menu (optional)
    * Custom markdown-notices styles (optional)

# v1.0.1
##  03/19/2019

1. [](#improved)
    * Placed sourcemap in seperate file and removed admin option to use non-minified version permanently
    * Minimal improvements
    * Added custom.css for simple overrides for themeusers not familiar with Gulp

# v1.0.0
##  10/03/2018

1. [](#new)
    * Prepared for release
