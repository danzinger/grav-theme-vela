<?php
namespace Grav\Theme\Vela;

use Grav\Common\Data\Data;
use Grav\Common\Filesystem\Folder;
use Grav\Common\Grav;
use Grav\Common\Yaml;

/**
 * What happens when somebody saves the theme settings: an own colour is used at once, and "Add a finished page" copies
 * a page of _demo/pages, with its photos, to the pages of the site. A page that exists is never touched.
 */
final class Setup
{
    public static function save(Data $settings, string $theme): void
    {
        // Picking a colour is enough, nobody has to choose "Your own colour" in the list as well
        $own = Colours::read($settings->get('own_color'));
        if ($own !== '' && $own !== Colours::read(Grav::instance()['config']->get("themes.$theme.own_color"))) {
            $settings->set('palette', 'own');
        }

        $name = (string)$settings->get('add_page');
        $asStart = (bool)$settings->get('add_page_start');
        $settings->set('add_page', '');
        $settings->set('add_page_start', false);
        if (preg_match('/^[a-z-]+$/', $name)) {
            self::add($settings, $theme, $name, $asStart);
        }
    }

    private static function add(Data $settings, string $theme, string $name, bool $asStart): void
    {
        $locator = Grav::instance()['locator'];
        $from = glob($locator->findResource("themes://$theme", true) . '/_demo/pages/{' . $name . ',[0-9]*.' . $name . '}', GLOB_BRACE | GLOB_ONLYDIR)[0] ?? null;
        $pages = $locator->findResource('user://pages', true);
        if (!$from || !$pages) {
            return;
        }

        $number = 0;
        $taken = [];
        foreach (glob($pages . '/*', GLOB_ONLYDIR) ?: [] as $folder) {
            $parts = explode('.', basename($folder), 2);
            $number = max($number, isset($parts[1]) ? (int)$parts[0] : 0);
            $taken[] = $parts[1] ?? $parts[0];
        }
        for ($slug = $name, $i = 2; in_array($slug, $taken, true); $i++) {
            $slug = "$name-$i";
        }

        $to = sprintf('%s/%02d.%s', $pages, $number + 1, $slug);
        Folder::copy($from, $to);

        $folders = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($to, \FilesystemIterator::SKIP_DOTS));
        foreach ($folders as $file) {
            if ($slug !== $name && $file->getExtension() === 'md') {
                file_put_contents($file->getPathname(), preg_replace('~(\]\(|href=")/' . $name . '(?=[/)#"])~', '$1/' . $slug, file_get_contents($file->getPathname())));
            }
        }

        $file = glob($to . '/*.md')[0];
        [, $head, $text] = preg_split('/^---\s*$/m', file_get_contents($file), 3);
        $header = Yaml::parse($head);
        $colours = $header['palette'] ?? null;
        // In the demo every page is a site of its own, here it belongs to the site
        unset($header['mini_site'], $header['visible'], $header['menu_position'], $header['metadata'], $header['routes']);
        if ($asStart || glob($to . '/*', GLOB_ONLYDIR)) {
            unset($header['palette']);
        }
        file_put_contents($file, "---\n" . Yaml::dump($header) . '---' . $text);

        if ($asStart) {
            self::makeStart($slug);
            if ($colours) {
                $settings->set('palette', $colours);
            }
            if (!$settings->get('title_in_menu') && in_array(Grav::instance()['config']->get('site.title'), ['', null, 'Grav'], true)) {
                $settings->set('title_in_menu', $header['title']);
            }
        }
    }

    /** The same as "Home page" in the system settings */
    private static function makeStart(string $slug): void
    {
        $grav = Grav::instance();
        $file = $grav['locator']->findResource('config://', true) . '/system.yaml';
        $system = is_file($file) ? (array)Yaml::parse(file_get_contents($file)) : [];
        $system['home']['alias'] = '/' . $slug;
        file_put_contents($file, Yaml::dump($system));
        $grav['config']->set('system.home.alias', '/' . $slug);
    }
}
