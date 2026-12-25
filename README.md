# দৈনিক অগ্নিশিখা (Doinik Ognishikha)

A reusable Bangla newspaper website. The name, logo, colours, contact details, menu and ads are all settings with built-in defaults, so the same code can be deployed for different newspapers.

Built by [Extrain Web](https://www.extrainweb.com/).

## Features

- **News site:** homepage, article, category, search and archive pages, plus about, contact, privacy, terms and advertise pages
- **E-paper:** newspaper-style pages laid out from the news, with clickable stories
- **Ads:** image, rotating or code ads in fixed slots, each of which can be switched off
- **Admin panel:** dashboard, visitor analytics, news, approvals, breaking news, categories, tags, e-paper, ads, media, pages, reporters, messages and settings
- **News card:** every story can be downloaded as a 1080x1080 image for social media
- **In-site notifications:** for stories waiting for approval, approved or sent back

## Roles

| | Super admin | Admin | Reporter |
|---|---|---|---|
| Write news | Published at once | Needs approval | Needs approval |
| Approve or send back news | Yes | No | No |
| Whose news they see | All | All | Own |
| Categories, tags, reporters, messages, analytics | Yes | Yes | Own report only |
| E-paper, breaking news, ads, pages, settings | Yes | No | No |
| Add admins | Yes | No | No |

The super admin logs in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. Admins and reporters are added in the admin panel.

## Current status

- The admin panel saves to the database, and visitor numbers are real. They start at zero.
- The first `migrate` adds sample news so the site is not empty. It can be deleted in one click from the news list, or skipped with `DEMO_CONTENT=false`.
- The e-paper has two forms. On a day with a published upload, the uploaded pages are shown. On other days it is laid out from the published news, unless "শুধু আপলোড করা পত্রিকা দেখান" is on.
- Uploading a printed paper (admin, ই-পেপার): add the page images of a date (JPG, about 1900 × 2470), draw a box around each story, join the parts that continue on another page, then publish. A paper can be prepared up to 7 days ahead and appears on its date.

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

Set `SITE_NAME` in `.env`. Other defaults are in `config/site.php`, and the Settings page in the admin panel overrides them.

## Deployment

See [DEPLOY.md](DEPLOY.md) for cPanel steps (in Bangla). The server does not need Node.js, but `public/build` is not in git, so run `npm run build` before uploading.
