# দৈনিক অগ্নিশিখা (Doinik Ognishikha)

A reusable Bangla newspaper website. The name, logo, colours, contact details, menu and ads are all settings with built-in defaults, so the same code can be deployed for different newspapers.

Built by [Extrain Web](https://www.extrainweb.com/).

## Features

- **News site:** homepage, article, category, search and archive pages, plus about, contact, privacy, terms and advertise pages
- **E-paper:** newspaper-style pages laid out from the news, with clickable stories
- **Ads:** image, rotating or code ads in fixed slots, each of which can be switched off
- **Admin panel:** dashboard, visitor analytics, news, breaking news, categories, tags, e-paper, ads, media, pages, messages and settings

## Current status

The design is complete; most of the backend is still to be built.

- News and visitor numbers are sample data.
- Admin forms do not save yet. Contact messages are real and stored in the database.
- The admin panel has one account, set by `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. Nobody can log in until both are set.

## Stack

Laravel 13, Inertia 3, React 19, Tailwind CSS 4, Vite 8. SQLite by default; MySQL for hosting.

## Run locally

Needs PHP 8.3+, Composer and Node.js.

```bash
git clone https://github.com/Extrain-Web/Doinik-Ognishikha.git
cd Doinik-Ognishikha
composer run setup
php artisan serve
```

- Site: http://localhost:8000
- Admin: http://localhost:8000/admin
- E-paper: http://localhost:8000/epaper

While editing the frontend, also run `npm run dev`.

## Branding

Set `SITE_NAME` in `.env`. Other defaults are in `config/site.php`, and values in the `settings` table override them.

## Deployment

See [DEPLOY.md](DEPLOY.md) for cPanel steps (in Bangla). The server does not need Node.js, but `public/build` is not in git, so run `npm run build` before uploading.
