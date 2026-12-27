<?php
/**
 * Grav reads this file when it installs or updates the theme, just before it copies the new files.
 *
 * Vela 2 comes with a new look. A site that already uses Vela 1 keeps the look it has: this writes "look: classic"
 * into its settings (user/config/themes/vela.yaml), together with the former default title of the menu. A new site
 * gets the new look. A site on Vela 2.0 or 2.1 keeps its colours and its start page. All of it can be changed in the
 * theme settings at any time. A logo that was saved inside the theme moves to user/images/logo, where no update deletes it.
 */

use Grav\Common\Grav;
use Grav\Common\Yaml;

(static function () {
    try {
        $locator = Grav::instance()['locator'];
        $installed = $locator->findResource('themes://vela', true);
        if (!$installed || realpath($installed) === realpath(__DIR__) || !is_file($installed . '/blueprints.yaml')) {
            return;
        }

        $version = Yaml::parse(file_get_contents($installed . '/blueprints.yaml'))['version'] ?? '2.0.0';
        if (version_compare((string)$version, '2.3.4', '>=')) {
            return;
        }

        $file = $locator->findResource('user://config', true) . '/themes/vela.yaml';
        $settings = is_file($file) ? (array)Yaml::parse(file_get_contents($file)) : [];

        // Vela 2.2.1 to 2.3.3 showed every site without a saved look as Classic. It stays that way, unless the settings
        // are from Vela 2: then somebody chose the new look and lost it
        if (version_compare((string)$version, '2.2.0', '>=')) {
            $new = ['look', 'palette', 'own_color', 'start_page', 'add_page', 'add_page_start', 'menu_position', 'scheme', 'scene'];
            if ($settings && version_compare((string)$version, '2.2.0', '>') && !array_intersect_key($settings, array_flip($new))) {
                file_put_contents($file, Yaml::dump(['look' => 'classic'] + $settings));
            }
            return;
        }

        $before = is_file($installed . '/vela.yaml') ? (array)Yaml::parse(file_get_contents($installed . '/vela.yaml')) : [];
        if (version_compare((string)$version, '2.0.0', '<')) {
            $settings += ['look' => 'classic', 'title_in_menu' => $before['title_in_menu'] ?? ''];
        }
        $settings += ['look' => 'night', 'palette' => 'night', 'start_page' => false];

        $logos = [];
        foreach ((array)($settings['custom_logo'] ?? []) as $key => $logo) {
            $name = basename((string)($logo['name'] ?? ''));
            if ($name !== '' && is_file("$installed/images/$name")) {
                $folder = $locator->findResource('user://', true) . '/images/logo';
                if (!is_dir($folder)) {
                    mkdir($folder, 0775, true);
                }
                copy("$installed/images/$name", "$folder/$name");
                $key = $logo['path'] = "user/images/logo/$name";
            }
            $logos[$key] = $logo;
        }
        if ($logos) {
            $settings['custom_logo'] = $logos;
        }

        if (!is_dir(dirname($file))) {
            mkdir(dirname($file), 0775, true);
        }
        file_put_contents($file, Yaml::dump($settings));
    } catch (\Throwable $e) {
        // Never stop an update because of the look
    }
})();
