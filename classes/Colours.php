<?php
namespace Grav\Theme\Vela;

/**
 * "Your own colour": one colour in, a whole sky out.
 *
 * Works in OKLCH, where the same lightness looks equally light in every hue. So a text stays readable no matter
 * which colour somebody picks.
 */
final class Colours
{
    /** "#abc", "#aabbcc", with or without transparency, or "rgb(1, 2, 3)" as #aabbcc. Anything else is no colour */
    public static function read($value): string
    {
        $value = strtolower(trim((string)$value));
        if (preg_match('/^#([0-9a-f])([0-9a-f])([0-9a-f])[0-9a-f]?$/', $value, $m)) {
            return "#$m[1]$m[1]$m[2]$m[2]$m[3]$m[3]";
        }
        if (preg_match('/^#[0-9a-f]{6}([0-9a-f]{2})?$/', $value)) {
            return substr($value, 0, 7);
        }
        if (preg_match('/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\b/', $value, $m)) {
            return sprintf('#%02x%02x%02x', min(255, $m[1]), min(255, $m[2]), min(255, $m[3]));
        }

        return '';
    }

    /** The variables of css/shop.css for this colour */
    public static function css(string $colour): string
    {
        [$light, $chroma, $hue] = self::toOklch($colour);
        // A grey stays a grey, everything else may glow
        $c = static function (float $most) use ($chroma): float { return min($most, $chroma * $most / 0.13); };
        $hex = static function (float $l, float $most, float $turn = 0) use ($c, $hue): string {
            return self::toHex($l, $c($most), $hue + $turn);
        };
        $both = static function (string $day, string $night): string { return "light-dark($day, $night)"; };
        $rgb = static function (string $value): string { return implode(',', sscanf($value, '#%02x%02x%02x')); };

        $values = [
            'vela-paper' => $both($hex(0.984, 0.006), $hex(0.18, 0.035, -20)),
            'vela-raised' => $both($hex(0.94, 0.022), $hex(0.26, 0.055, -20)),
            'vela-ink' => $both($hex(0.26, 0.06, -20), $hex(0.94, 0.018)),
            'vela-quiet' => $both($hex(0.49, 0.05, -20), $hex(0.75, 0.05)),
            'vela-line' => $both($hex(0.88, 0.03), $hex(0.36, 0.06, -20)),
            'vela-link' => $both($hex(0.45, 0.17), $hex(0.83, 0.1)),
            'vela-warm' => $both($hex(0.47, 0.16, 30), $hex(0.84, 0.1, 40)),
            'vela-sky-top' => $hex(0.19, 0.07, -45),
            'vela-sky-mid' => $hex(0.35, 0.13, -25),
            'vela-sky-low' => self::toHex(max(0.4, min(0.54, $light)), min($chroma, 0.2), $hue),
            'vela-on-sky' => '#fff',
            'vela-menu' => $hex(0.2, 0.06, -35),
            'vela-spark' => $hex(0.85, 0.12, 45),
            'vela-accent' => $hex(0.87, 0.11, 50),
            'vela-on-accent' => $hex(0.24, 0.06, -20),
            'sky-always' => '1',
            'sky-line' => $rgb($hex(0.91, 0.05, 25)),
            'sky-halo' => $rgb($hex(0.85, 0.09, 25)),
            'sky-tints' => implode(';', array_map(static function (float $turn) use ($hex, $rgb): string {
                return $rgb($hex(0.66, 0.17, $turn));
            }, [0, -40, 40, 70]))
        ];
        $css = '';
        foreach ($values as $name => $value) {
            $css .= "--$name:$value;";
        }

        return $css;
    }

    /** Light and dark #rrggbb sky top colors for mobile browser chrome */
    public static function chromeColors(string $colour): array
    {
        [, $chroma, $hue] = self::toOklch($colour);
        $c = static function (float $most) use ($chroma): float { return min($most, $chroma * $most / 0.13); };
        $top = self::toHex(0.19, $c(0.07), $hue - 45);
        return ['light' => $top, 'dark' => $top];
    }

    /** @return float[] lightness 0 to 1, chroma, hue in degrees */
    public static function toOklch(string $colour): array
    {
        [$r, $g, $b] = array_map(static function (string $part): float {
            $v = hexdec($part) / 255;
            return $v <= 0.04045 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4;
        }, str_split(substr($colour, 1), 2));
        $l = (0.4122214708 * $r + 0.5363325363 * $g + 0.0514459929 * $b) ** (1 / 3);
        $m = (0.2119034982 * $r + 0.6806995451 * $g + 0.1073969566 * $b) ** (1 / 3);
        $s = (0.0883024619 * $r + 0.2817188376 * $g + 0.6299787005 * $b) ** (1 / 3);
        $a = 1.9779984951 * $l - 2.4285922050 * $m + 0.4505937099 * $s;
        $b = 0.0259040371 * $l + 0.7827717662 * $m - 0.8086757660 * $s;

        return [0.2104542553 * $l + 0.7936177850 * $m - 0.0040720468 * $s, sqrt($a * $a + $b * $b), rad2deg(atan2($b, $a))];
    }

    /** A colour that a screen cannot show loses chroma until it can */
    public static function toHex(float $light, float $chroma, float $hue): string
    {
        for (; ; $chroma -= 0.004) {
            $chroma = max(0, $chroma);
            $a = $chroma * cos(deg2rad($hue));
            $b = $chroma * sin(deg2rad($hue));
            $l = ($light + 0.3963377774 * $a + 0.2158037573 * $b) ** 3;
            $m = ($light - 0.1055613458 * $a - 0.0638541728 * $b) ** 3;
            $s = ($light - 0.0894841775 * $a - 1.2914855480 * $b) ** 3;
            $rgb = [
                4.0767416621 * $l - 3.3077115913 * $m + 0.2309699292 * $s,
                -1.2684380046 * $l + 2.6097574011 * $m - 0.3413193965 * $s,
                -0.0041960863 * $l - 0.7034186147 * $m + 1.7076147010 * $s
            ];
            if ($chroma <= 0 || (min($rgb) > -0.0005 && max($rgb) < 1.0005)) {
                break;
            }
        }

        return '#' . implode('', array_map(static function (float $v): string {
            $v = max(0, min(1, $v));
            $v = $v <= 0.0031308 ? $v * 12.92 : 1.055 * $v ** (1 / 2.4) - 0.055;
            return sprintf('%02x', (int)round($v * 255));
        }, $rgb));
    }
}
