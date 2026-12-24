<?php
namespace Grav\Theme\Vela;

/**
 * Reads the text of the start page as a website: the first heading is the big title, the line below it the sentence
 * under the title, a picture above the first section the big photo. Every other heading starts a section. A numbered
 * list becomes a timeline, a list whose points start with a bold word becomes cards.
 *
 * The HTML itself is cut into pieces and never rewritten, so forms, shortcodes and scripts arrive as they are.
 */
final class Start
{
    private const VOID = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];

    /** @return array{title: string, text: string, photo: ?array, intro: ?array, sections: array} */
    public static function read(string $html, bool $ownPhoto = false, bool $ownText = false): array
    {
        $start = ['title' => '', 'text' => '', 'photo' => null, 'intro' => null, 'sections' => []];
        $blocks = self::blocks($html);

        // The title is the first "# Heading". Only a photo may stand above it
        foreach ($blocks as $i => $block) {
            if ($block['tag'] === 'h1') {
                $start['title'] = self::inline($block['inner']);
                $rest = array_slice($blocks, $i + 1);
                if ($rest && !$ownText && self::isLine($rest[0], array_slice($rest, 1))) {
                    $start['text'] = self::inline(array_shift($rest)['inner']);
                }
                $blocks = array_merge(array_slice($blocks, 0, $i), $rest);
                break;
            }
            if ($block['tag'] !== '#' && !self::image($block)) {
                break;
            }
        }

        $levels = array_filter(array_map([self::class, 'level'], $blocks));
        $level = $levels ? min($levels) : 0;
        $parts = [[]];
        foreach ($blocks as $block) {
            if ($level && self::level($block) === $level) {
                $parts[] = [];
            }
            $parts[count($parts) - 1][] = $block;
        }

        $intro = array_shift($parts);
        foreach ($intro as $i => $block) {
            if (!$ownPhoto && ($photo = self::image($block))) {
                $start['photo'] = $photo;
                unset($intro[$i]);
                break;
            }
        }
        if ($intro) {
            $start['intro'] = self::section(null, $intro);
        }
        foreach ($parts as $part) {
            $start['sections'][] = self::section(array_shift($part), $part);
        }

        return $start;
    }

    private static function section(?array $heading, array $blocks): array
    {
        $heading = $heading ?? ['inner' => '', 'open' => ''];
        $name = self::plain($heading['inner']);
        $section = [
            'id' => preg_match('/\sid="([^"]+)"/', $heading['open'], $found) ? $found[1]
                : (trim(preg_replace('/[^\p{L}\p{N}]+/u', '-', mb_strtolower($name)), '-') ?: 'section'),
            'title' => self::inline($heading['inner']), 'name' => $name,
            'kind' => 'text', 'photo' => null, 'items' => [], 'before' => '', 'after' => ''
        ];
        foreach ($blocks as $block) {
            if (!$section['items'] && ($items = self::items($block))) {
                $section['kind'] = $block['tag'] === 'ol' ? 'steps' : 'cards';
                $section['items'] = $items;
            } elseif (!$section['photo'] && !$section['items'] && ($photo = self::image($block))) {
                $section['photo'] = $photo;
            } else {
                $section[$section['items'] ? 'after' : 'before'] .= $block['html'];
            }
        }
        // A timeline and cards bring their own pictures, so a photo of the section stays in its text
        if ($section['photo'] && $section['kind'] !== 'text') {
            $section['before'] .= $section['photo']['html'];
            $section['photo'] = null;
        }

        return $section;
    }

    /** The points of a list, if it has at least three and, for a list with dots, every point starts with a bold word */
    private static function items(array $list): array
    {
        if ($list['tag'] !== 'ol' && $list['tag'] !== 'ul') {
            return [];
        }
        $items = [];
        foreach (self::blocks($list['inner']) as $li) {
            if ($li['tag'] !== 'li') {
                continue;
            }
            $item = ['title' => '', 'name' => '', 'text' => trim($li['inner']), 'photo' => null, 'code' => ''];
            // A picture anywhere in the point becomes its photo, an example in code stands beside it
            $rest = '';
            foreach (self::blocks($item['text']) as $block) {
                if (!$item['photo'] && ($photo = self::image($block))) {
                    $item['photo'] = $photo;
                } elseif (!$item['code'] && $block['tag'] === 'pre' && $list['tag'] === 'ol') {
                    $item['code'] = $block['html'];
                } else {
                    $rest .= $block['html'];
                }
            }
            $item['text'] = trim($rest);
            if (!$item['photo'] && preg_match('~^(<p>)?\s*(<img\b[^>]*>)\s*(?:<br\s*/?>)?\s*~i', $item['text'], $found)) {
                $item['photo'] = self::image(['html' => $found[2], 'inner' => '', 'tag' => 'img', 'open' => $found[2]]);
                $item['text'] = $found[1] . substr($item['text'], strlen($found[0]));
            }
            if (preg_match('~^(<p>)?\s*((?:<a\b[^>]*>\s*)?<(strong|b)>(.*?)</\3>(?:\s*</a>)?)\s*(?:[—–:\-]\s+|:|<br\s*/?>)?\s*~isu', $item['text'], $found)) {
                $item['title'] = str_replace(['<strong>', '</strong>', '<b>', '</b>'], '', $found[2]);
                $item['name'] = self::plain($found[4]);
                $item['text'] = $found[1] . substr($item['text'], strlen($found[0]));
                $item['text'] = trim(preg_replace('~^<p>\s*</p>~', '', $item['text']));
            } elseif ($list['tag'] === 'ul') {
                return [];
            }
            $items[] = $item;
        }

        return count($items) > 2 ? $items : [];
    }

    /** A second heading right below the title and the only one of its kind, or a paragraph of one or two sentences */
    private static function isLine(array $block, array $rest): bool
    {
        if (self::level($block)) {
            return !in_array($block['tag'], array_column($rest, 'tag'), true);
        }

        return $block['tag'] === 'p' && !self::image($block) && !preg_match('~<(img|br|iframe|input|button)\b~i', $block['inner'])
            && mb_strlen(self::plain($block['inner'])) <= 180;
    }

    private static function level(array $block): int
    {
        return preg_match('/^h([1-6])$/', $block['tag'], $found) ? (int)$found[1] : 0;
    }

    /** A paragraph or figure with nothing but one picture in it */
    private static function image(array $block): ?array
    {
        if (!in_array($block['tag'], ['p', 'figure', 'img', 'a', 'picture'], true) || trim(strip_tags($block['html'])) !== ''
            || preg_match('~<(iframe|video|audio|input|button|svg|canvas)\b~i', $block['html'])
            || preg_match_all('~<img\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>~i', $block['html'], $images) !== 1) {
            return null;
        }
        $get = static function (string $name) use ($images): string {
            return preg_match('~\s' . $name . '\s*=\s*("([^"]*)"|\'([^\']*)\')~i', $images[0][0], $found)
                ? html_entity_decode($found[3] ?? $found[2], ENT_QUOTES | ENT_HTML5) : '';
        };

        return ['html' => $block['html'], 'src' => $get('src'), 'alt' => $get('alt')];
    }

    private static function plain(string $html): string
    {
        return trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5)));
    }

    /** The words of a heading without the anchor links some plugins put into it */
    private static function inline(string $html): string
    {
        $html = preg_replace('~<a\b[^>]*\b(?:class="[^"]*anchor[^"]*"|aria-hidden="true")[^>]*>.*?</a>~is', '', $html);

        return trim(strip_tags($html, '<em><i><strong><b><br><sup><sub><code><a>'));
    }

    /**
     * Cuts HTML into its outermost elements
     *
     * @return array<int, array{tag: string, html: string, inner: string, open: string}>
     */
    private static function blocks(string $html): array
    {
        $pattern = '~<!--.*?-->|<(script|style|textarea|svg|math)\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>.*?</\1\s*>|<(/?)([a-z][a-z0-9:-]*)\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>~is';
        $blocks = $stack = [];
        $from = $inner = 0;
        $open = '';
        $loose = static function (string $text) use (&$blocks): void {
            if (trim($text) !== '') {
                $blocks[] = ['tag' => '#', 'html' => $text, 'inner' => $text, 'open' => ''];
            }
        };
        if (preg_match_all($pattern, $html, $tags, PREG_SET_ORDER | PREG_OFFSET_CAPTURE) === false) {
            $loose($html);
            return $blocks;
        }
        foreach ($tags as $tag) {
            [$text, $at] = $tag[0];
            $name = strtolower($tag[3][0] ?? '');
            $end = $at + strlen($text);
            if ($name === '' || in_array($name, self::VOID, true) || substr($text, -2) === '/>') {
                // A comment, a script or a single tag such as a line
                if (!$stack && in_array($name, ['hr', 'img'], true)) {
                    $loose(substr($html, $from, $at - $from));
                    $blocks[] = ['tag' => $name, 'html' => $text, 'inner' => '', 'open' => $text];
                    $from = $end;
                }
                continue;
            }
            if ($tag[2][0] === '') {
                if (!$stack) {
                    $loose(substr($html, $from, $at - $from));
                    [$from, $inner, $open] = [$at, $end, $text];
                }
                $stack[] = $name;
                continue;
            }
            $place = array_search($name, array_reverse($stack, true), true);
            if ($place === false) {
                continue;
            }
            $stack = array_slice($stack, 0, $place);
            if (!$stack) {
                $blocks[] = ['tag' => $name, 'html' => substr($html, $from, $end - $from), 'inner' => substr($html, $inner, $at - $inner), 'open' => $open];
                $from = $end;
            }
        }
        $loose(substr($html, $from));

        return $blocks;
    }
}
