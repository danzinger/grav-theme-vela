<?php
namespace Grav\Theme;

use Grav\Common\Data\Data;
use Grav\Common\Page\Interfaces\PageInterface;
use Grav\Common\Page\Pages;
use Grav\Common\Theme;
use Grav\Common\Utils;
use Grav\Common\Yaml;
use Grav\Theme\Vela\Colours;
use Grav\Theme\Vela\Pictures;
use Grav\Theme\Vela\Setup;
use Grav\Theme\Vela\Start;
use RocketTheme\Toolbox\Event\Event;
use Twig\TwigFunction;

require_once __DIR__ . '/classes/Colours.php';
require_once __DIR__ . '/classes/Pictures.php';
require_once __DIR__ . '/classes/Setup.php';
require_once __DIR__ . '/classes/Start.php';

class Vela extends Theme
{
    /** The parts of a "Shop window" page, in the order in which they appear, with the word for the menu */
    private const SECTIONS = [
        'products' => 'PRODUCTS',
        'journey' => 'JOURNEY',
        'prices' => 'PRICES',
        'gallery' => 'GALLERY',
        'contact' => 'CONTACT'
    ];

    public static function getSubscribedEvents()
    {
        return [
            'onThemeInitialized' => ['onThemeInitialized', 100],
            'onAdminTwigTemplatePaths' => ['onAdminTwigTemplatePaths', 0],
            'onAdminSave' => ['onAdminSave', 0],
            'onPageContentProcessed' => ['onPageContentProcessed', 0],
            'onTwigInitialized' => ['onTwigInitialized', 0],
            'onTwigSiteVariables' => ['onTwigSiteVariables', 0]
        ];
    }

    /** Palette swatches for Grav 1.7 and 2.0 Admin picker */
    public static function paletteSwatches(): array
    {
        return [
            'dawn' => ['name' => 'Dawn', 'bg' => '#15123c', 'ink' => '#ffffff', 'a1' => '#b63f5f', 'a2' => '#ffc27a', 'light' => '#15123c', 'dark' => '#15123c'],
            'night' => ['name' => 'Midnight', 'bg' => '#060a20', 'ink' => '#dce3f5', 'a1' => '#1d4fc0', 'a2' => '#ffb784', 'light' => '#e3eaf5', 'dark' => '#060a20'],
            'ember' => ['name' => 'Ember', 'bg' => '#21070d', 'ink' => '#f8e5dc', 'a1' => '#be3b10', 'a2' => '#ffc94d', 'light' => '#21070d', 'dark' => '#21070d'],
            'sun' => ['name' => 'Sun', 'bg' => '#ffbf33', 'ink' => '#3d1b00', 'a1' => '#ff9d1f', 'a2' => '#a53c00', 'light' => '#ff9d1f', 'dark' => '#1f0c02'],
            'rose' => ['name' => 'Rose', 'bg' => '#35082b', 'ink' => '#fae2ec', 'a1' => '#cd3667', 'a2' => '#ffd3dc', 'light' => '#35082b', 'dark' => '#35082b'],
            'jade' => ['name' => 'Jade', 'bg' => '#031b18', 'ink' => '#dcf2e7', 'a1' => '#147a59', 'a2' => '#f6d782', 'light' => '#031b18', 'dark' => '#031b18'],
            'gold' => ['name' => 'Gold', 'bg' => '#07090f', 'ink' => '#ece8dd', 'a1' => '#232533', 'a2' => '#e2bf68', 'light' => '#07090f', 'dark' => '#07090f'],
            'violet' => ['name' => 'Violet', 'bg' => '#100737', 'ink' => '#e9e2fc', 'a1' => '#7a35dc', 'a2' => '#8df2e6', 'light' => '#100737', 'dark' => '#100737'],
            'own' => ['name' => 'Your own colour', 'bg' => '#1a2438', 'ink' => '#ffffff', 'a1' => '#b63f5f', 'a2' => '#ffc27a', 'light' => '#1a2438', 'dark' => '#1a2438']
        ];
    }

    public static function paletteSwatchesJson(): string
    {
        return (string)json_encode(self::paletteSwatches(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    public function onAdminTwigTemplatePaths($event)
    {
        $paths = $event['paths'];
        $paths[] = __DIR__ . '/admin/templates';
        $event['paths'] = $paths;
    }

    /**
     * A site from Vela 1 whose files were replaced by hand has no `look` in its settings: keep it on Classic.
     * The admin of Grav 1.7 saved all settings of Vela 1. The one of Grav 2 leaves out everything that is still at its
     * default, so a missing `look` alone says nothing.
     */
    public function onThemeInitialized()
    {
        $file = $this->grav['locator']->findResource('config://themes/vela.yaml', true, false);
        if (!$file || !is_file($file)) {
            return;
        }
        $saved = Yaml::parse((string)file_get_contents($file));
        $new = ['look', 'palette', 'own_color', 'start_page', 'add_page', 'add_page_start', 'menu_position', 'scheme', 'scene'];
        if (is_array($saved) && !array_intersect_key($saved, array_flip($new))
            && isset($saved['desktop_min_width'], $saved['notice']['yellow'], $saved['notice']['red'], $saved['notice']['blue'], $saved['notice']['green'])) {
            $this->config->set('themes.vela.look', 'classic');
            $this->config->set('theme.look', 'classic');
        }
    }

    /** Somebody saves the settings of this theme in the admin */
    public function onAdminSave(Event $event)
    {
        $object = $event['object'];
        $file = $object instanceof Data ? $object->file() : null;
        if ($file && Utils::endsWith(str_replace('\\', '/', $file->filename()), '/themes/vela.yaml')) {
            Setup::save($object, 'vela');
        }
    }

    public function onPageContentProcessed(Event $event)
    {
        if (!$this->isAdmin()) {
            // Classic is left as it is: its own CSS may not expect a size
            $site = $this->config->get('theme.look', 'night') === 'classic' ? null : $this->grav['uri']->rootUrl(false);
            $event['page']->setRawContent(Pictures::lazy((string)$event['page']->getRawContent(), $site));
        }
    }

    public function onTwigInitialized()
    {
        foreach (['start', 'path', 'excerpt'] as $name) {
            $this->grav['twig']->twig()->addFunction(new TwigFunction('vela_' . $name, [$this, $name]));
        }
    }

    /** The topics above a page, the outermost first, up to the first page of a site within the site */
    public function path(PageInterface $page, ?PageInterface $top = null): array
    {
        $path = [];
        for ($p = $page->parent(); $p && $p->path() && !$p->root() && (!$top || $p->path() !== $top->path()); $p = $p->parent()) {
            array_unshift($path, $p);
        }

        return $path;
    }

    /** The words of a page around the first one that was searched for, as HTML */
    public function excerpt(PageInterface $page, $query): string
    {
        $html = (string)$page->content();
        if ($page->template() === 'modular') {
            foreach ($page->collection() as $module) {
                $html .= ' ' . $module->content();
            }
        }
        $text = preg_replace('~<(script|style|pre|svg)\b.*?</\1>|<div class="mermaid".*?</div>~is', ' ', $html);
        $text = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(preg_replace('~</?(?:p|div|h[1-6]|li|t[dhr]|br|figcaption|blockquote)\b~i', ' $0', $text)), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
        $words = array_filter(array_map('trim', explode(',', is_array($query) ? implode(',', $query) : (string)$query)), 'strlen');
        $pattern = $words ? '/' . implode('|', array_map(static function (string $word): string { return preg_quote($word, '/'); }, $words)) . '/iu' : '';
        $from = 0;
        if ($pattern && preg_match($pattern, $text, $found, PREG_OFFSET_CAPTURE)) {
            $from = max(0, mb_strlen(substr($text, 0, $found[0][1])) - 80);
        }
        $cut = mb_substr($text, $from, 220);
        if ($from) {
            $cut = '… ' . preg_replace('/^\S*\s/u', '', $cut);
        }
        if ($from + 220 < mb_strlen($text)) {
            $cut = preg_replace('/\s\S*$/u', '', $cut) . ' …';
        }
        $html = htmlspecialchars($cut, ENT_NOQUOTES, 'UTF-8');

        return $pattern ? preg_replace($pattern, '<mark>$0</mark>', $html) : $html;
    }

    /** The text of the start page as title, photo and sections. Pictures of the page come with their file */
    public function start(PageInterface $page): array
    {
        static $start = [];
        if (!isset($start[$page->path()])) {
            $own = (array)$page->header();
            $read = Start::read((string)$page->content(), !empty($own['header_image']), !empty($own['header_text']));
            // A photo that was uploaded to the page and is not in the text is the big photo. Nobody has to choose it
            if (!$read['photo'] && empty($own['header_image'])) {
                foreach ($page->media()->images() as $name => $file) {
                    if (strpos($page->rawMarkdown(), $name) === false && strpos($page->rawMarkdown(), rawurlencode($name)) === false) {
                        $read['photo'] = ['html' => '', 'src' => $name, 'alt' => (string)($own['header_alt'] ?? '')];
                        break;
                    }
                }
            }
            $start[$page->path()] = $this->withFiles($read, $page->media());
        }

        return $start[$page->path()];
    }

    private function withFiles(array $part, $media): array
    {
        foreach ($part as $key => $value) {
            if (!is_array($value)) {
                continue;
            }
            if ($key === 'photo') {
                $file = $media[rawurldecode(basename((string)parse_url($value['src'], PHP_URL_PATH)))] ?? null;
                $part[$key]['medium'] = $file && $file->get('type') === 'image' ? $file : null;
            } else {
                $part[$key] = $this->withFiles($value, $media);
            }
        }

        return $part;
    }

    /**
     * What the templates of the "Night sky" look need to know about the site around the current page: its first page,
     * colours, menu, and the pages before and after the current one in the order of the menu
     */
    public function onTwigSiteVariables()
    {
        if ($this->isAdmin() || $this->config->get('theme.look', 'night') === 'classic') {
            return;
        }

        /** @var Pages $pages */
        $pages = $this->grav['pages'];
        $page = $this->grav['page'] ?? null;
        if (!$page instanceof PageInterface) {
            return;
        }

        // A page with "mini_site: true" is a site of its own, with its own name, menu and colours
        $mini = null;
        for ($p = $page; $p && $p->path() && !$p->root(); $p = $p->parent()) {
            if (!empty($p->header()->mini_site)) {
                $mini = $p;
                break;
            }
        }

        $root = $mini ?: $pages->root();
        $home = $mini ?: $pages->find('/' . trim(Pages::getHomeRoute(), '/'));
        $own = (array)$page->header();
        $first = $mini ? (array)$mini->header() : [];
        $shop = $home && $home->template() === 'shop';

        $designed = (bool)$this->config->get('theme.start_page', true);
        $menu = $own['menu_position'] ?? $first['menu_position'] ?? $this->config->get('theme.menu_position', 'auto');
        if (!in_array($menu, ['top', 'side'], true)) {
            // A shop or a handful of pages fits in one line, a guide with chapters needs the side
            $menu = $shop || ($designed && $this->isSmall($root)) ? 'top' : 'side';
        }

        $links = [];
        if ($shop) {
            $header = (array)$home->header();
            $here = $home->path() === $page->path();
            foreach (self::SECTIONS as $id => $word) {
                $section = (array)($header[$id] ?? []);
                $filled = $id === 'contact' ? array_filter($section) || !empty($header['hours']['items']) : !empty($section['items']);
                if ($filled) {
                    $title = trim((string)($section['title'] ?? ''));
                    $links[] = [
                        'url' => ($here ? '' : $home->url()) . '#' . $id,
                        'title' => $title !== '' && mb_strlen($title) < 26 ? $title : $this->grav['language']->translate('THEME_VELA.' . $word),
                        'active' => false
                    ];
                }
            }
        }
        foreach ($root->children()->visible() as $child) {
            if ($home && $child->path() === $home->path()) {
                continue;
            }
            $target = $child->routable() ? $child : $child->children()->visible()->first();
            if ($target) {
                $links[] = [
                    'url' => $target->url(), 'title' => $child->menu(), 'active' => $child->active() || $child->activeChild(),
                    'page' => $child, 'topics' => empty($child->header()->mini_site) && $child->children()->visible()->count() > 0
                ];
            }
        }

        $colour = Colours::read($this->config->get('theme.own_color'));
        $palette = strtolower((string)(($own['palette'] ?? null) ?: ($first['palette'] ?? null) ?: $this->config->get('theme.palette')));
        $palette = preg_replace('/[^a-z0-9-]/', '', $palette);
        if ($palette === '' || ($palette === 'own' && $colour === '')) {
            $palette = 'dawn';
        }

        $swatches = self::paletteSwatches();
        $chrome = $palette === 'own'
            ? Colours::chromeColors($colour)
            : ['light' => $swatches[$palette]['light'] ?? '#15123c', 'dark' => $swatches[$palette]['dark'] ?? '#060a20'];
        $scene = (string)$this->config->get('theme.scene', 'sky');
        if (!in_array($scene, ['sky', 'stars', 'clean'], true)) {
            $scene = 'sky';
        }

        $size = (string)$this->config->get('theme.text_size', 'normal');

        $site = [
            'version' => $this->version(),
            'path' => $this->path($page, $root),
            'search' => $mini ? '' : $this->search(),
            'text_size' => in_array($size, ['small', 'large'], true) ? $size : '',
            'mini' => $mini,
            'root' => $root,
            'home' => $home,
            'is_home' => $home && $home->path() === $page->path(),
            'is_start' => $designed && !$mini && $page->template() === 'default' && $home && $home->path() === $page->path(),
            'name' => $mini ? $mini->title() : $this->name(),
            'palette' => $palette,
            'scene' => $scene,
            'chrome' => $chrome,
            'colours' => $palette === 'own' ? Colours::css($colour) : '',
            'menu' => $menu,
            'links' => $links,
            'contact' => $shop ? (array)($home->header()->contact ?? []) : []
        ];

        $order = $mini ? [$mini] : [];
        $this->collect($root, $order);
        foreach ($order as $i => $entry) {
            if ($page->path() && $entry->path() === $page->path()) {
                $site['previous'] = $order[$i - 1] ?? null;
                $site['next'] = $order[$i + 1] ?? null;
                break;
            }
        }

        $this->grav['twig']->twig_vars['vela_site'] = $site;
    }

    /** Changes with every change of the stylesheets, so that no browser keeps an old one */
    private function version(): string
    {
        $files = [__DIR__ . '/css/night.css', __DIR__ . '/css/shop.css', __DIR__ . '/css-compiled/custom.css'];

        return dechex(max(array_map(static function (string $file): int { return is_file($file) ? (int)filemtime($file) : 0; }, $files)));
    }

    /** The search page of the plugin SimpleSearch or TNTSearch, if there is one */
    private function search(): string
    {
        $base = rtrim((string)$this->grav['base_url'], '/');
        foreach (['simplesearch' => 'route', 'tntsearch' => 'search_route'] as $plugin => $key) {
            $route = (string)$this->config->get("plugins.$plugin.$key", '/search');
            if ($this->config->get("plugins.$plugin.enabled") && $route !== '' && $route[0] === '/') {
                return $base . $route;
            }
        }

        return '';
    }

    /** The name of the site. "Grav" is only the name of a site that nobody has given one yet */
    private function name(): string
    {
        $name = trim((string)$this->config->get('site.title'));
        $own = trim(strip_tags((string)$this->config->get('theme.title_in_menu')));

        return $own !== '' && ($name === '' || $name === 'Grav') ? $own : $name;
    }

    private function isSmall($root): bool
    {
        $pages = $root->children()->visible();
        foreach ($pages as $page) {
            if ($page->children()->visible()->count()) {
                return false;
            }
        }

        return $pages->count() < 7;
    }

    /**
     * @param PageInterface $parent
     * @param PageInterface[] $order
     */
    private function collect($parent, array &$order): void
    {
        foreach ($parent->children()->visible() as $child) {
            if (!empty($child->header()->mini_site)) {
                continue;
            }
            if ($child->routable() && $child->published()) {
                $order[] = $child;
            }
            $this->collect($child, $order);
        }
    }
}
