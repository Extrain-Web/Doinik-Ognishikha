# cPanel-এ আপলোড করার নিয়ম

সার্ভারে Node.js লাগবে না। React/Tailwind আগে থেকে লোকাল কম্পিউটারে build করা থাকে (`public/build`)।

## ১. লোকালে build করো

```
npm run build
composer install --no-dev --optimize-autoloader
```

## ২. আপলোড

পুরো প্রজেক্ট ফোল্ডার zip করো (`node_modules` বাদ দিয়ে), cPanel File Manager-এ আপলোড করে extract করো।

- **ভালো উপায়:** ডোমেইনের Document Root `.../Newspaper/public` এ সেট করো।
- **Document Root বদলানো না গেলে:** প্রজেক্ট `public_html`-এ রাখো। রুটের `.htaccess` নিজেই সব রিকোয়েস্ট `public` ফোল্ডারে পাঠিয়ে দেবে।

## ৩. .env সেটআপ

`.env.example` কপি করে `.env` বানাও, তারপর:

```
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com
SITE_NAME="পত্রিকার নাম"
SITE_LOGO=images/logo.svg   # public ফোল্ডারের ভেতরে; খালি রাখলে নাম লেখা দেখাবে
DB_CONNECTION=mysql
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
DEMO_CONTENT=true
```

- `ADMIN_EMAIL` আর `ADMIN_PASSWORD` দিয়ে সুপার অ্যাডমিন লগইন করবে। অ্যাডমিন আর রিপোর্টার যোগ হবে অ্যাডমিন প্যানেলের "রিপোর্টার" পাতা থেকে।
- `DEMO_CONTENT=false` দিলে প্রথমবার `migrate` করার সময় নমুনা খবর বসবে না। বসে গেলেও "সব খবর" পাতা থেকে এক ক্লিকে মোছা যায়।

## ৪. cPanel Terminal থেকে (থাকলে)

```
php artisan key:generate
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

`storage` আর `bootstrap/cache` ফোল্ডারে write permission (755/775) থাকতে হবে। `storage:link` না চালালে আপলোড করা ছবি সাইটে দেখাবে না।

## নতুন ক্লায়েন্টের জন্য ব্র্যান্ডিং

- ডিফল্ট মান: `config/site.php` (নাম, লোগো, রং, ফন্ট, যোগাযোগ, সোশ্যাল লিংক, মেনু)
- ক্লায়েন্টের মান: অ্যাডমিন প্যানেলের "সেটিংস" পাতা থেকে। খালি রাখলে ডিফল্ট দেখাবে।
- `config/site.php` বদলানোর পর: `php artisan cache:clear`

## বিজ্ঞাপন

- সব বিজ্ঞাপনের জায়গা `config/site.php`-এর `ads` অংশে। প্রতিটা জায়গায় দেওয়া যায়:
  - `image` + `url`: ছবির ব্যানার, ক্লিক করলে `url`-এ যাবে
  - `code`: Google AdSense বা যেকোনো বিজ্ঞাপনের কোড
  - `active` => false: বিজ্ঞাপন না মুছে বন্ধ রাখা
  - `empty`: বিজ্ঞাপন না থাকলে কী হবে। `hide` = জায়গাটা সরে যায়, `house` = "এখানে আপনার বিজ্ঞাপন দিন" বক্স দেখায়
- অ্যাডমিন প্যানেলের "বিজ্ঞাপন" পাতা থেকে সব জায়গা বদলানো যায়।
- `.env`-এ `ADS_DEMO=true` দিলে কয়েকটা জায়গায় নমুনা ব্যানার দেখায়। আসল সাইটে `false` রাখো।
