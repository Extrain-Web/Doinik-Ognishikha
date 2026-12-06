@php($site = \App\Support\SiteSettings::all())
<!DOCTYPE html>
<html lang="{{ $site['locale'] }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="{{ $site['tagline'] }}">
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

    <title inertia>{{ $site['name'] }}</title>
    @inertiaHead
</head>
<body class="bg-white text-ink antialiased">
    @inertia
</body>
</html>
