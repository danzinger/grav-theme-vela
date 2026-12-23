<?php
namespace Grav\Theme;

use Grav\Common\Page\Interfaces\PageInterface;
use Grav\Common\Page\Pages;
use Grav\Common\Theme;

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
            'onTwigSiteVariables' => ['onTwigSiteVariables', 0]
        ];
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

        $menu = $own['menu_position'] ?? $first['menu_position'] ?? $this->config->get('theme.menu_position', 'auto');
        if (!in_array($menu, ['top', 'side'], true)) {
            $menu = $shop ? 'top' : 'side';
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
                $links[] = ['url' => $target->url(), 'title' => $child->menu(), 'active' => $child->active() || $child->activeChild()];
            }
        }

        $site = [
            'mini' => $mini,
            'root' => $root,
            'home' => $home,
            'is_home' => $home && $home->path() === $page->path(),
            'name' => $mini ? $mini->title() : $this->config->get('site.title'),
            'palette' => preg_replace('/[^a-z0-9-]/', '', strtolower((string)($own['palette'] ?? $first['palette'] ?? $this->config->get('theme.palette', 'night')))) ?: 'night',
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
