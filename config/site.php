<?php

/*
|--------------------------------------------------------------------------
| Default site settings
|--------------------------------------------------------------------------
|
| These values are the built-in defaults for every newspaper that uses this
| template. Any key saved in the `settings` table (later: from the admin
| panel) overrides the value here. If a saved value is empty, the default
| below is used again. Nothing about the brand is hardcoded in the views.
|
*/

// The developer's own ad (Extrain Web): one animated banner. It may also be
// `images` => [...] with `interval` (ms) to rotate several pictures.
$developerAd = [
    'image' => '/ads/extrainweb/ew-banner.svg',
    // Opens WhatsApp with a message saying which newspaper and page the reader came from
    'url' => 'https://wa.me/8801711946614?text='
        .rawurlencode("Hi Extrain Web! I saw your ad on ").':site'
        .rawurlencode(" and I need a website.
Page: ").':page',
    'alt' => 'Need a website? Extrain Web builds business websites, e-commerce shops, news portals and custom software',
];

return [

    'name' => env('SITE_NAME', 'নিউজ পোর্টাল'),
    'tagline' => 'সত্যের সন্ধানে প্রতিদিন',
    'locale' => 'bn',

    // Path inside /public, e.g. "images/logo.png". Null = text wordmark of `name`.
    'logo' => env('SITE_LOGO'),
    'logo_footer' => null,
    'favicon' => null,

    // Printed-style masthead of the e-paper. Empty parts are left out.
    'epaper' => [
        // true: only uploaded pages, no automatic e-paper on days without them
        'upload_only' => false,
        'logo' => env('EPAPER_LOGO'), // path inside /public; also the faint page background
        'website' => env('EPAPER_WEBSITE'),
        'city' => env('EPAPER_CITY', 'ঢাকা'),
        'registration' => env('EPAPER_REGISTRATION'),
        'price' => env('EPAPER_PRICE'),
        'hijri_offset' => (int) env('EPAPER_HIJRI_OFFSET', 0), // +1 or -1 day after the moon sighting
    ],

    'theme' => [
        'primary' => '#c4161c',
        'primary_dark' => '#9e0f14',
        'font_heading' => 'Noto Serif Bengali',
        'font_body' => 'Noto Serif Bengali',
    ],

    'contact' => [
        'editor' => 'সম্পাদকের নাম',
        'publisher' => 'প্রকাশকের নাম',
        'address' => 'বাড়ি ১২, সড়ক ৩, ব্লক বি, ঢাকা ১২০০',
        'phone' => '+৮৮০ ১৭০০-০০০০০০',
        'email' => 'info@example.com',
        'ad_phone' => '+৮৮০ ১৮০০-০০০০০০',
        'ad_email' => 'ads@example.com',
    ],

    'social' => [
        'facebook' => '#',
        'x' => '#',
        'linkedin' => '#',
        'instagram' => '#',
        'youtube' => '#',
    ],

    // Buttons at the top-right of the header.
    'header_buttons' => [
        ['label' => 'আজকের পত্রিকা', 'url' => '/archive'],
        ['label' => 'ই-পেপার', 'url' => '/epaper'],
    ],

    // The main navigation is built from the categories (Admin > ক্যাটাগরি), see SiteSettings::menu().

    // Words in the trending bar of the homepage.
    'trending' => ['শীত', 'ডেঙ্গু', 'স্বর্ণের দাম', 'বিদ্যুৎ', 'রপ্তানি', 'ক্রিকেট', 'নির্বাচন', 'শিক্ষা'],

    // Search engines and statistics. Empty parts are left out of the page.
    'seo' => [
        'description' => null, // empty: the tagline
        'google_analytics' => null, // G-XXXXXXX
        'facebook_pixel' => null,
        'google_verification' => null,
    ],

    // Sample news on a new install (read once, by the migration).
    'demo_content' => env('DEMO_CONTENT', true),

    'footer_links' => [
        ['label' => 'আমাদের সম্পর্কে', 'url' => '/about'],
        ['label' => 'যোগাযোগ', 'url' => '/contact'],
        ['label' => 'বিজ্ঞাপন', 'url' => '/advertise'],
        ['label' => 'গোপনীয়তা নীতি', 'url' => '/privacy-policy'],
        ['label' => 'শর্তাবলি', 'url' => '/terms'],
        ['label' => 'আর্কাইভ', 'url' => '/archive'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Ad slots
    |--------------------------------------------------------------------------
    | Per slot: `image` + `url` (banner), `images` (a list of image/url/alt
    | that rotate every `interval` ms) or `code` (AdSense or any ad code),
    | `active` to switch it off without deleting it, and `empty`: what to show
    | when there is no ad. "hide" removes the slot and the layout closes the
    | gap; "house" shows an "advertise here" promo linking to /advertise.
    | ADS_DEMO=true in .env fills a few slots with sample banners.
    */
    'ads' => array_replace_recursive([
        // Homepage. home_hero is the top-right spot; with no ad the news slider shows
        'home_hero' => ['size' => '300x250', 'empty' => 'hide'] + $developerAd,
        'home_top' => ['size' => '970x90', 'empty' => 'hide'],
        'home_sidebar' => ['size' => '300x250', 'empty' => 'house'],
        'home_sidebar_2' => ['size' => '300x250', 'empty' => 'house'],
        'home_sports' => ['size' => '300x100', 'empty' => 'hide'],
        'home_entertainment' => ['size' => '300x250', 'empty' => 'hide'],
        'home_middle' => ['size' => '970x90', 'empty' => 'hide'],
        // News details
        'article_sidebar_top' => ['size' => '300x250', 'empty' => 'house'] + $developerAd,
        'article_sidebar_bottom' => ['size' => '300x250', 'empty' => 'hide'],
        'article_left' => ['size' => '200x400', 'empty' => 'hide'],
        'article_photo' => ['size' => '728x90', 'empty' => 'hide'], // on the lower part of the news photo
        'article_inline' => ['size' => '728x90', 'empty' => 'hide'],
        // Category, search, archive
        'category_inline' => ['size' => '728x90', 'empty' => 'hide'],
        'category_sidebar' => ['size' => '300x250', 'empty' => 'house'] + $developerAd,
        'list_sidebar' => ['size' => '300x250', 'empty' => 'house'] + $developerAd,
    ], env('ADS_DEMO', false) ? [
        'home_top' => ['image' => '/ads/sample-970x90.svg', 'url' => '/advertise'],
        'article_photo' => ['image' => '/ads/sample-728x90.svg', 'url' => '/advertise'],
        'article_inline' => ['image' => '/ads/sample-728x90.svg', 'url' => '/advertise'],
        'category_inline' => ['image' => '/ads/sample-728x90.svg', 'url' => '/advertise'],
    ] : []),

    'copyright' => 'স্বত্ব © :year :name। সর্বস্বত্ব সংরক্ষিত।',

];
