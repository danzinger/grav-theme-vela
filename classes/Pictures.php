<?php
namespace Grav\Theme\Vela;

/** Pictures in the text of a page load when the visitor gets near them */
final class Pictures
{
    /**
     * A picture that says itself how it wants to load is left alone, and so is one at the very top of the text.
     * With the address of the site, a picture also gets its size: room is kept for it, so the text does not jump, and
     * the browser knows which pictures are far away.
     */
    public static function lazy(string $html, ?string $site = null): string
    {
        if (stripos($html, '<img') === false) {
            return $html;
        }
        // Tags in examples and scripts are text, not pictures
        $parts = preg_split('~(<(?:pre|code|script|style|textarea|template)\b.*?</(?:pre|code|script|style|textarea|template)>|<img\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>)~is', $html, -1, PREG_SPLIT_DELIM_CAPTURE);
        if ($parts === false) {
            return $html;
        }
        $read = 0;
        $first = true;
        foreach ($parts as $i => $part) {
            if ($i % 2 === 0) {
                $read += mb_strlen(trim(strip_tags($part)));
                continue;
            }
            if (strncasecmp($part, '<img', 4) !== 0) {
                continue;
            }
            $part = preg_replace('~\s(?:loading|decoding)=(["\'])auto\1~i', '', $part);
            $add = ($first && $read < 200) || preg_match('~\sloading\s*=~i', $part) ? '' : ' loading="lazy"';
            $add .= preg_match('~\sdecoding\s*=~i', $part) ? '' : ' decoding="async"';
            $add .= $site === null ? '' : self::size($part, $site);
            $parts[$i] = '<img' . $add . substr($part, 4);
            $first = false;
        }

        return implode('', $parts);
    }

    private static function size(string $tag, string $site): string
    {
        if (preg_match('~\s(?:width|height|style|srcset)\s*=~i', $tag) || !preg_match('~\ssrc=(["\'])(.+?)\1~i', $tag, $found)) {
            return '';
        }
        $path = rawurldecode((string)strtok(html_entity_decode($found[2]), '?#'));
        if (strncmp($path, $site . '/', strlen($site) + 1) !== 0 || strpos($path, '..') !== false || !preg_match('~\.(?:jpe?g|png|gif|webp|avif)$~i', $path)) {
            return '';
        }
        $file = GRAV_ROOT . substr($path, strlen($site));
        $size = is_file($file) ? @getimagesize($file) : false;
        if (!$size || !$size[0] || !$size[1]) {
            return '';
        }
        // A camera held upright saves the photo lying down and notes the turn
        $turned = $size[2] === IMAGETYPE_JPEG && function_exists('exif_read_data') && ((@exif_read_data($file) ?: [])['Orientation'] ?? 1) > 4;

        return vsprintf(' width="%d" height="%d"', $turned ? [$size[1], $size[0]] : [$size[0], $size[1]]);
    }
}
