<?php
/**
 * Grav reads this file when it installs or updates the theme, just before it copies the new files.
 *
 * Vela 2 comes with a new look. A site that already uses Vela 1 keeps the look it has: this writes "look: classic"
 * into its settings (user/config/themes/vela.yaml), together with the former default title of the menu. A new site
 * gets the new look. Both can be changed in the theme settings at any time.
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
        if (version_compare((string)$version, '2.0.0', '>=')) {
            return;
        }

        $file = $locator->findResource('user://config', true) . '/themes/vela.yaml';
        $settings = is_file($file) ? (array)Yaml::parse(file_get_contents($file)) : [];
        if (isset($settings['look'])) {
            return;
        }

        $settings['look'] = 'classic';
        if (!array_key_exists('title_in_menu', $settings)) {
            $before = is_file($installed . '/vela.yaml') ? (array)Yaml::parse(file_get_contents($installed . '/vela.yaml')) : [];
            $settings['title_in_menu'] = $before['title_in_menu'] ?? '';
        }

        if (!is_dir(dirname($file))) {
            mkdir(dirname($file), 0775, true);
        }
        file_put_contents($file, Yaml::dump($settings));
    } catch (\Throwable $e) {
        // Never stop an update because of the look
    }
})();
