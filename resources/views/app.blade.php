@php($site = \App\Support\SiteSettings::all())
<!DOCTYPE html>
<html lang="{{ $site['locale'] }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @php($meta ??= [])
    @php($description = $meta['description'] ?? ($site['seo']['description'] ?? $site['tagline']))
    <meta name="description" content="{{ $description }}">
    <meta property="og:site_name" content="{{ $site['name'] }}">
    <meta property="og:type" content="{{ $meta['type'] ?? 'website' }}">
    <meta property="og:title" content="{{ $meta['title'] ?? $site['name'] }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ $meta['url'] ?? url()->current() }}">
    @if ($image = $meta['image'] ?? $site['logo'])
        <meta property="og:image" content="{{ $image }}">
        <meta name="twitter:card" content="{{ isset($meta['image']) ? 'summary_large_image' : 'summary' }}">
    @endif
    @isset($meta['published'])
        <meta property="article:published_time" content="{{ $meta['published'] }}">
    @endisset
    @if ($site['seo']['google_verification'])
        <meta name="google-site-verification" content="{{ $site['seo']['google_verification'] }}">
    @endif
    @if ($site['favicon'])
        <link rel="icon" href="{{ $site['favicon'] }}">
    @endif

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={{ urlencode($site['theme']['font_heading']) }}:wght@400;500;600;700&family={{ urlencode($site['theme']['font_body']) }}:wght@400;500;600&display=swap">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])

    {{-- Brand colours and fonts come from site settings --}}
    <style>
        :root {
            --color-brand: {{ $site['theme']['primary'] }};
            --color-brand-dark: {{ $site['theme']['primary_dark'] }};
            --font-heading: '{{ $site['theme']['font_heading'] }}', serif;
            --font-body: '{{ $site['theme']['font_body'] }}', serif;
        }
    </style>

    @if (! request()->is('admin', 'admin/*'))
        @if ($ga = $site['seo']['google_analytics'])
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ $ga }}"></script>
            <script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', @js($ga));</script>
        @endif
        @if ($pixel = $site['seo']['facebook_pixel'])
            <script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', @js($pixel)); fbq('track', 'PageView');</script>
        @endif
    @endif

    <title inertia>{{ $meta['title'] ?? $site['name'] }}</title>
    @inertiaHead
</head>
<body class="bg-white text-ink antialiased">
    @inertia
</body>
</html>
