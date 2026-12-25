<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/** The body of a story: cleans what the editor sends, and splits it into blocks. */
class NewsHtml
{
    /** Allowed tags; `a` keeps its link, everything else loses all attributes. */
    private const BLOCKS = ['p', 'h2', 'h3', 'ul', 'ol', 'blockquote'];

    private const INLINE = ['strong', 'b', 'em', 'i', 'u', 'a', 'br', 'li'];

    /** Dropped together with what is inside them. */
    private const REMOVE = ['script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript', 'svg', 'math', 'form', 'button', 'select', 'textarea', 'title', 'head'];

    public static function clean(?string $html): string
    {
        return implode('', self::blocks($html));
    }

    /** Top-level blocks as safe HTML strings. Loose text becomes paragraphs. */
    public static function blocks(?string $html): array
    {
        $root = self::parse($html);
        $blocks = [];
        $loose = '';
        $flush = function () use (&$blocks, &$loose) {
            // A line break between loose lines (pasted text) starts a new paragraph
            foreach (preg_split('/(?:<br>\s*)+/u', $loose) as $line) {
                if (self::hasText($line)) {
                    $blocks[] = '<p>'.trim($line).'</p>';
                }
            }
            $loose = '';
        };
        $walk = function (DOMNode $parent) use (&$walk, &$loose, &$blocks, $flush) {
            foreach ($parent->childNodes as $node) {
                $tag = $node instanceof DOMElement ? strtolower($node->tagName) : null;
                if ($tag === null || in_array($tag, self::INLINE, true) || $tag === 'span' || $tag === 'font') {
                    $loose .= self::inner($node, true);
                } elseif (in_array($tag, self::BLOCKS, true)) {
                    $flush();
                    $inner = self::children($node);
                    if (self::hasText($inner)) {
                        $blocks[] = "<$tag>".trim($inner)."</$tag>";
                    }
                } elseif (in_array($tag, ['h1', 'h4', 'h5', 'h6'], true)) {
                    $flush();
                    if (self::hasText($inner = self::children($node))) {
                        $blocks[] = '<h2>'.trim($inner).'</h2>';
                    }
                } elseif (! in_array($tag, self::REMOVE, true)) {
                    // div, section, table ...: take what is inside
                    $flush();
                    $walk($node);
                    $flush();
                }
            }
        };
        $walk($root);
        $flush();

        return $blocks;
    }

    /** Plain text of each block. */
    public static function paragraphs(?string $html): array
    {
        return array_values(array_filter(array_map(
            fn ($b) => trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(preg_replace('/<(br|\/li)>/', ' ', $b)), ENT_QUOTES | ENT_HTML5, 'UTF-8'))),
            // Already cleaned when saved, so a cheap split is enough
            preg_split('/(?<=<\/p>|<\/h2>|<\/h3>|<\/ul>|<\/ol>|<\/blockquote>)/', (string) $html, -1, PREG_SPLIT_NO_EMPTY),
        ), fn ($t) => $t !== ''));
    }

    private static function parse(?string $html): DOMNode
    {
        $doc = new DOMDocument;
        $before = libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="UTF-8"><html><body>'.$html.'</body></html>', LIBXML_NONET | LIBXML_COMPACT);
        libxml_clear_errors();
        libxml_use_internal_errors($before);

        return $doc->getElementsByTagName('body')->item(0) ?? $doc;
    }

    private static function children(DOMNode $node): string
    {
        $out = '';
        foreach ($node->childNodes as $child) {
            $out .= self::inner($child);
        }

        return $out;
    }

    private static function inner(DOMNode $node, bool $top = false): string
    {
        if ($node->nodeType === XML_TEXT_NODE) {
            return htmlspecialchars(str_replace("\u{00A0}", ' ', $node->nodeValue), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }
        if (! $node instanceof DOMElement) {
            return '';
        }
        $tag = strtolower($node->tagName);
        if (in_array($tag, self::REMOVE, true)) {
            return '';
        }
        if ($tag === 'br') {
            return '<br>';
        }
        $inner = self::children($node);
        if ($tag === 'a') {
            $href = trim($node->getAttribute('href'));
            if (! preg_match('#^(https?://|mailto:|tel:|/(?!/))#i', $href)) {
                return $inner;
            }

            return '<a href="'.htmlspecialchars($href, ENT_QUOTES | ENT_HTML5, 'UTF-8').'"'.(str_starts_with($href, '/') ? '' : ' target="_blank" rel="noopener nofollow"').'>'.$inner.'</a>';
        }
        if ($top && $tag === 'li') {
            return $inner.'<br>';
        }

        if (in_array($tag, self::INLINE, true)) {
            return "<$tag>$inner</$tag>";
        }

        // A paragraph inside a list item or a quotation: keep its words apart from the next
        return in_array($tag, ['span', 'font'], true) ? $inner : $inner.' ';
    }

    private static function hasText(string $html): bool
    {
        return trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'), " \t\n\r\0\x0B\u{00A0}") !== '';
    }
}
