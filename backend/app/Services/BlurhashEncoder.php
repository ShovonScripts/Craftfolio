<?php

namespace App\Services;

use GdImage;

/**
 * Pure-PHP BlurHash encoder for GD images (zero external dependencies for cPanel compatibility).
 */
class BlurhashEncoder
{
    private const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~';

    public static function encode(GdImage $image, int $componentsX = 4, int $componentsY = 3): string
    {
        $sampleW = 32;
        $sampleH = 32;
        $resized = imagecreatetruecolor($sampleW, $sampleH);
        imagecopyresampled($resized, $image, 0, 0, 0, 0, $sampleW, $sampleH, imagesx($image), imagesy($image));

        $factors = [];
        for ($y = 0; $y < $componentsY; $y++) {
            for ($x = 0; $x < $componentsX; $x++) {
                $normalization = ($x === 0 && $y === 0) ? 1.0 : 2.0;
                $r = 0.0;
                $g = 0.0;
                $b = 0.0;

                for ($py = 0; $py < $sampleH; $py++) {
                    for ($px = 0; $px < $sampleW; $px++) {
                        $rgb = imagecolorat($resized, $px, $py);
                        $basis = $normalization
                            * cos((M_PI * $x * $px) / $sampleW)
                            * cos((M_PI * $y * $py) / $sampleH);

                        $r += $basis * self::srgbToLinear(($rgb >> 16) & 0xFF);
                        $g += $basis * self::srgbToLinear(($rgb >> 8) & 0xFF);
                        $b += $basis * self::srgbToLinear($rgb & 0xFF);
                    }
                }

                $scale = 1.0 / ($sampleW * $sampleH);
                $factors[] = [$r * $scale, $g * $scale, $b * $scale];
            }
        }

        imagedestroy($resized);

        $dc = $factors[0];
        $ac = array_slice($factors, 1);

        $hash = self::encodeBase83(($componentsX - 1) + ($componentsY - 1) * 9, 1);

        if (count($ac) > 0) {
            $actualMax = 0.0;
            foreach ($ac as $factor) {
                $actualMax = max($actualMax, abs($factor[0]), abs($factor[1]), abs($factor[2]));
            }
            $quantisedMax = max(0, min(82, (int) floor($actualMax * 166 - 0.5)));
            $maxVal = ($quantisedMax + 1) / 166.0;
            $hash .= self::encodeBase83($quantisedMax, 1);
        } else {
            $maxVal = 1.0;
            $hash .= self::encodeBase83(0, 1);
        }

        $dcInt = (self::linearToSrgb($dc[0]) << 16)
            + (self::linearToSrgb($dc[1]) << 8)
            + self::linearToSrgb($dc[2]);
        $hash .= self::encodeBase83($dcInt, 4);

        foreach ($ac as $factor) {
            $quantR = self::quantiseAc($factor[0] / $maxVal);
            $quantG = self::quantiseAc($factor[1] / $maxVal);
            $quantB = self::quantiseAc($factor[2] / $maxVal);
            $hash .= self::encodeBase83($quantR * 19 * 19 + $quantG * 19 + $quantB, 2);
        }

        return $hash;
    }

    private static function srgbToLinear(int $value): float
    {
        $v = $value / 255.0;

        return $v <= 0.04045 ? $v / 12.92 : pow(($v + 0.055) / 1.055, 2.4);
    }

    private static function linearToSrgb(float $value): int
    {
        $v = max(0.0, min(1.0, $value));
        $srgb = $v <= 0.0031308 ? $v * 12.92 : 1.055 * pow($v, 1.0 / 2.4) - 0.055;

        return (int) round($srgb * 255.0);
    }

    private static function quantiseAc(float $value): int
    {
        $sign = $value < 0 ? -1.0 : 1.0;
        $signed = $sign * pow(abs($value), 0.5);

        return max(0, min(18, (int) floor($signed * 9.0 + 9.5)));
    }

    private static function encodeBase83(int $value, int $length): string
    {
        $result = '';
        for ($i = 1; $i <= $length; $i++) {
            $digit = intdiv($value, (int) pow(83, $length - $i)) % 83;
            $result .= self::ALPHABET[$digit];
        }

        return $result;
    }
}
