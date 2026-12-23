<?php
namespace Grav\Theme;

use Grav\Common\Page\Interfaces\PageInterface;
use Grav\Common\Theme;

class Vela extends Theme
{
    public static function getSubscribedEvents()
    {
        return [
            'onTwigSiteVariables' => ['onTwigSiteVariables', 0]
        ];
    }

    /**
     * The pages before and after the current one, in the order of the menu (for the "Night sky" look)
     */
    public function onTwigSiteVariables()
    {
        if ($this->isAdmin() || $this->config->get('theme.look', 'night') === 'classic') {
            return;
        }

        $page = $this->grav['page'] ?? null;
        if (!$page instanceof PageInterface || !$page->path()) {
            return;
        }

        $order = [];
        $this->collect($this->grav['pages']->root(), $order);

        $position = null;
        foreach ($order as $i => $entry) {
            if ($entry->path() === $page->path()) {
                $position = $i;
                break;
            }
        }
        if ($position === null) {
            return;
        }

        $this->grav['twig']->twig_vars['vela_neighbours'] = [
            'previous' => $order[$position - 1] ?? null,
            'next' => $order[$position + 1] ?? null
        ];
    }

    /**
     * @param PageInterface $parent
     * @param PageInterface[] $order
     */
    private function collect($parent, array &$order): void
    {
        foreach ($parent->children()->visible() as $child) {
            if ($child->routable() && $child->published()) {
                $order[] = $child;
            }
            $this->collect($child, $order);
        }
    }
}
