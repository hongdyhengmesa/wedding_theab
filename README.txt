WEDDING INVITATION TEMPLATE
===========================
wedding-invitation/
├── index.html           Main page (static; no PHP needed)
├── config.php           Date, title, photo list, RSVP file path
├── rsvp.php             Saves RSVP replies to data/rsvp.csv
├── assets/
│   ├── css/style.css    All styles
│   ├── js/app.js        Language, countdown, calendar, gallery, video intro
│   └── images/
│       ├── Rectangle1.png   Cover background / video poster
│       ├── Name.png         Couple's name artwork on the cover
│       ├── V1.MOV           Intro video
│       ├── floral-bg.jpg    Floral stationery background behind the page
│       ├── 1.jpg–9.jpg      Gallery photos (full size)
│       ├── thumbs/          Small gallery thumbnails
│       └── qr.png           Venue QR code
└── data/
    ├── .htaccess        Blocks public access to the replies (Apache)
    └── rsvp.csv         Guest replies (open with Excel)

Static hosting (Netlify, GitHub Pages, etc.)
  Upload everything and open index.html. PHP/RSVP will not run.

Local preview
  cd wedding-invitation
  python3 -m http.server 8000
  Open http://localhost:8000

PHP hosting
  Upload everything and open index.php (or add an index.php that includes
  the same content) to use config.php and rsvp.php.
