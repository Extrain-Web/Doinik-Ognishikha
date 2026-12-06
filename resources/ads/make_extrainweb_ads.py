"""
Extrain Web animated banner (soft light background): public/ads/extrainweb/ew-banner.svg (600x500, shown at 300x250).

The frame is static: logo, "Need a WEBSITE?", laptop and the call line.
Only the service name and the laptop screen change, sliding in turn, using
CSS animation inside the SVG (it plays in an <img> tag like a GIF).

Run: python make_extrainweb_ads.py <output folder>
Change SERVICES below to change what slides.
"""
import base64
import os
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/ads/extrainweb'
LOGO_PNG = r'C:/Web Development Project/My Project/Extrainweb/extrain_web_client/public/extrain-logo.png'
LOGO = 'data:image/png;base64,' + base64.b64encode(open(LOGO_PNG, 'rb').read()).decode()

TEAL, TEAL_D, ORANGE, INK = '#0CB2A9', '#067a74', '#FD9A00', '#070b11'
F = "font-family=\"'Segoe UI','Helvetica Neue',Arial,sans-serif\""
B = "font-family=\"'Arial Black','Segoe UI Black',Arial,sans-serif\" font-weight=\"900\""

STEP = 2.2  # seconds each service stays


# ── Laptop screens (250 × 156) ──────────────────────────────────────────────
W, H = 250, 156


def nav(dot=ORANGE, bg='#f5f7fa'):
    return (f'<rect width="{W}" height="18" fill="{bg}"/><circle cx="11" cy="9" r="4" fill="{dot}"/>'
            + ''.join(f'<rect x="{W - 78 + i * 24}" y="7.5" width="17" height="3" rx="1.5" fill="#b8c1cc"/>' for i in range(3)))


def screen_business():
    return (f'<rect width="{W}" height="{H}" fill="#fff"/>{nav()}'
            f'<rect x="12" y="32" width="100" height="9" rx="2" fill="{INK}"/><rect x="12" y="46" width="78" height="9" rx="2" fill="{INK}"/>'
            f'<rect x="12" y="63" width="92" height="4" rx="2" fill="#c3cad3"/><rect x="12" y="71" width="70" height="4" rx="2" fill="#c3cad3"/>'
            f'<rect x="12" y="84" width="44" height="14" rx="7" fill="{ORANGE}"/>'
            f'<rect x="128" y="30" width="110" height="72" rx="6" fill="url(#tealG)"/><circle cx="150" cy="50" r="8" fill="#fff" opacity=".85"/>'
            f'<path d="M128 102 l34 -30 l22 18 l18 -12 l36 24 z" fill="#fff" opacity=".35"/>'
            + ''.join(f'<rect x="{12 + i * 77}" y="112" width="70" height="34" rx="5" fill="#f1f4f8"/><rect x="{19 + i * 77}" y="119" width="11" height="11" rx="3" fill="{[TEAL, ORANGE, TEAL][i]}"/><rect x="{19 + i * 77}" y="136" width="42" height="3" rx="1.5" fill="#c3cad3"/>' for i in range(3)))


def screen_shop():
    cards = ''
    for i in range(4):
        x = 12 + i * 58
        cards += (f'<rect x="{x}" y="76" width="52" height="70" rx="5" fill="#f6f7f9"/>'
                  f'<rect x="{x + 5}" y="81" width="42" height="34" rx="4" fill="{["#ffe1ad", "#cdeeea", ORANGE, TEAL][i]}"/>'
                  f'<rect x="{x + 5}" y="121" width="30" height="3" rx="1.5" fill="#9aa4b1"/>'
                  f'<rect x="{x + 5}" y="130" width="20" height="5" rx="2" fill="{INK}"/>'
                  f'<circle cx="{x + 42}" cy="132" r="5" fill="{ORANGE}"/>')
    return (f'<rect width="{W}" height="{H}" fill="#fff"/>{nav()}'
            f'<rect x="12" y="24" width="226" height="44" rx="6" fill="url(#orG)"/>'
            f'<rect x="22" y="34" width="86" height="8" rx="2" fill="#fff"/><rect x="22" y="47" width="56" height="5" rx="2" fill="#fff" opacity=".8"/>'
            f'<rect x="180" y="37" width="46" height="18" rx="9" fill="#fff"/><rect x="190" y="44" width="26" height="4" rx="2" fill="{ORANGE}"/>'
            f'{cards}')


def screen_news():
    rows = ''.join(f'<rect x="150" y="{32 + i * 27}" width="30" height="21" rx="3" fill="{[ORANGE, "#9db4d8", TEAL, "#ffd98a"][i]}"/>'
                   f'<rect x="185" y="{35 + i * 27}" width="54" height="4" rx="2" fill="#333"/><rect x="185" y="{43 + i * 27}" width="40" height="3" rx="1.5" fill="#c3cad3"/>' for i in range(4))
    return (f'<rect width="{W}" height="{H}" fill="#fff"/>'
            f'<rect width="{W}" height="18" fill="#c4161c"/><rect x="10" y="6" width="54" height="6" rx="2" fill="#fff"/>'
            + ''.join(f'<rect x="{150 + i * 22}" y="7.5" width="16" height="3" rx="1.5" fill="#fff" opacity=".7"/>' for i in range(4))
            + f'<rect x="10" y="28" width="132" height="76" rx="5" fill="url(#tealG)"/><path d="M10 104 l42 -30 l26 16 l24 -14 l40 28 z" fill="#fff" opacity=".35"/>'
            f'<rect x="10" y="112" width="124" height="6" rx="2" fill="{INK}"/><rect x="10" y="123" width="96" height="6" rx="2" fill="{INK}"/>'
            f'<rect x="10" y="136" width="110" height="3" rx="1.5" fill="#c3cad3"/>{rows}')


def screen_software():
    bars = ''.join(f'<rect x="{130 + i * 14}" y="{128 - h}" width="9" height="{h}" rx="2" fill="{TEAL if i % 2 else ORANGE}"/>' for i, h in enumerate([30, 46, 38, 60, 52, 72, 64]))
    stats = ''.join(f'<rect x="{62 + i * 61}" y="26" width="54" height="34" rx="5" fill="#f1f4f8"/><rect x="{68 + i * 61}" y="33" width="26" height="3" rx="1.5" fill="#9aa4b1"/><rect x="{68 + i * 61}" y="42" width="34" height="8" rx="2" fill="{[INK, TEAL_D, ORANGE][i]}"/>' for i in range(3))
    return (f'<rect width="{W}" height="{H}" fill="#fff"/>'
            f'<rect width="52" height="{H}" fill="{INK}"/><circle cx="14" cy="14" r="5" fill="{ORANGE}"/>'
            + ''.join(f'<rect x="10" y="{34 + i * 18}" width="{[32, 26, 30, 22, 28][i]}" height="4" rx="2" fill="{TEAL if i == 0 else "#4a5563"}"/>' for i in range(5))
            + f'{stats}<rect x="62" y="70" width="176" height="76" rx="5" fill="#f8fafc"/>'
            f'<path d="M70 132 Q86 104 102 116 T118 92" stroke="{TEAL}" stroke-width="3" fill="none" stroke-linecap="round"/>{bars}')


# Services that slide in turn: (label, laptop screen)
SERVICES = [
    ('Business Websites', screen_business()),
    ('E-commerce Shops', screen_shop()),
    ('News Portals', screen_news()),
    ('Custom Software', screen_software()),
]


def build():
    n = len(SERVICES)
    total = STEP * n
    p = 100 / n                      # share of the cycle per service, in %
    fade = min(4.0, p * 0.15)        # % used to slide in / out
    css = f'''
.sv{{opacity:0;animation:sv {total}s infinite both;}}
.sc{{opacity:0;animation:sc {total}s infinite both;}}
@keyframes sv{{0%{{opacity:0;transform:translateY(30px)}}{fade}%{{opacity:1;transform:translateY(0)}}{p}%{{opacity:1;transform:translateY(0)}}{p + fade}%{{opacity:0;transform:translateY(-30px)}}100%{{opacity:0;transform:translateY(-30px)}}}}
@keyframes sc{{0%{{opacity:0}}{fade}%{{opacity:1}}{p}%{{opacity:1}}{p + fade}%{{opacity:0}}100%{{opacity:0}}}}
@keyframes bar{{0%{{transform:scaleX(0)}}100%{{transform:scaleX(1)}}}}
.bar{{transform-origin:32px 0;animation:bar {STEP}s linear infinite;}}
'''
    labels = ''.join(f'<text class="sv" style="animation-delay:{i * STEP}s" x="32" y="337" {F} font-size="27" font-weight="800" fill="{INK}">{label}</text>'
                     for i, (label, _) in enumerate(SERVICES))
    screens = ''.join(f'<g class="sc" style="animation-delay:{i * STEP}s">{screen}</g>' for i, (_, screen) in enumerate(SERVICES))

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" width="600" height="500">
<defs>
<style>{css}</style>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#0b3b3a" flood-opacity=".28"/></filter>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4f9f9"/><stop offset="1" stop-color="#e6f3f2"/></linearGradient>
<linearGradient id="tealG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#19d3c7"/><stop offset="1" stop-color="{TEAL_D}"/></linearGradient>
<linearGradient id="orG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc83d"/><stop offset="1" stop-color="#f57c00"/></linearGradient>
<linearGradient id="orText" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffa412"/><stop offset="1" stop-color="#ea6a00"/></linearGradient>
<linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#9aa4b2"/></linearGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="{TEAL_D}" opacity=".10"/></pattern>
<clipPath id="all"><rect width="600" height="500"/></clipPath>
<clipPath id="labelBox"><rect x="28" y="306" width="300" height="42"/></clipPath>
<clipPath id="scr"><rect width="{W}" height="{H}" rx="3"/></clipPath>
</defs>
<g clip-path="url(#all)">
<rect width="600" height="500" fill="url(#bg)"/>
<rect width="600" height="500" fill="url(#dots)"/>
<circle cx="470" cy="220" r="150" fill="{TEAL}" opacity=".30" filter="url(#blur)"/>
<circle cx="60" cy="300" r="120" fill="{ORANGE}" opacity=".12" filter="url(#blur)"/>

<!-- logo -->
<image href="{LOGO}" x="26" y="26" width="216" height="64"/>

<!-- static headline -->
<text x="32" y="168" {F} font-size="32" font-weight="600" fill="{INK}" opacity=".85">Need a</text>
<text x="29" y="236" {B} font-size="60" fill="url(#orText)" textLength="282" lengthAdjust="spacingAndGlyphs">WEBSITE?</text>
<text x="32" y="286" {F} font-size="15" font-weight="700" fill="{TEAL_D}" letter-spacing="4">WE BUILD</text>

<!-- sliding service -->
<g clip-path="url(#labelBox)">{labels}</g>
<rect x="32" y="356" width="200" height="3" rx="1.5" fill="{INK}" opacity=".10"/>
<rect class="bar" x="32" y="356" width="200" height="3" rx="1.5" fill="{ORANGE}"/>

<!-- laptop -->
<g filter="url(#sh)"><rect x="330" y="128" width="266" height="172" rx="12" fill="#1b222c"/></g>
<rect x="331" y="129" width="264" height="170" rx="11" fill="none" stroke="#3a4452" stroke-width="1.5"/>
<circle cx="463" cy="135" r="1.8" fill="#4a5563"/>
<svg x="338" y="138" width="{W}" height="{H}"><g clip-path="url(#scr)"><rect width="{W}" height="{H}" fill="#fff"/>{screens}</g></svg>
<rect x="338" y="138" width="{W}" height="{H}" rx="3" fill="url(#gloss)"/>
<path d="M310 300 H616 L603 316 Q600 320 593 320 H333 Q326 320 323 316 Z" fill="url(#silver)"/>
<rect x="436" y="300" width="54" height="5" rx="2.5" fill="#8a94a3"/>

<!-- call line -->
<rect x="30" y="404" width="540" height="66" rx="33" fill="url(#orG)"/>
<circle cx="66" cy="437" r="22" fill="{INK}"/>
<path transform="translate(55.5 426.5) scale(0.95)" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="{ORANGE}"/>
<text x="100" y="446" {F} font-size="26" font-weight="900" fill="{INK}">+880 1711-946614</text>
<text x="548" y="444" text-anchor="end" {F} font-size="16" font-weight="800" fill="{INK}" opacity=".8">extrainweb.com</text>
<rect x="1" y="1" width="598" height="498" rx="2" fill="none" stroke="#d5e3e2" stroke-width="2"/>
</g>
</svg>'''


os.makedirs(OUT, exist_ok=True)
for old in os.listdir(OUT):
    if old.endswith('.svg'):
        os.remove(os.path.join(OUT, old))
open(os.path.join(OUT, 'ew-banner.svg'), 'w', encoding='utf-8').write(build())
print('ok')
