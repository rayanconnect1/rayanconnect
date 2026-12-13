RAYAN CONNECT: HTML WEBSITE
===========================

Open index.html in any browser to view the site. No installation needed.

UPLOADING TO HOSTING
Upload everything in this folder (all .html files plus the css, js, fonts,
brand and images folders) to your hosting's public folder, e.g. public_html
in cPanel. index.html is the homepage.
Optional: set 404.html as the "page not found" page in your hosting panel.

FOLDERS
  *.html     one file per page
  css/       style.css (all styling, brand colours at the top)
  js/        site.js (menu, animations, form, map) and hero3d.js (3D hero)
  fonts/     Manrope, Inter and IBM Plex Sans Arabic
  brand/     logos, favicons and social-share image
  images/    hero still image (shown on phones)

SETTINGS: open js/site.js; the settings are at the very top:
  formEndpoint     Paste a Formspree / Web3Forms / Basin URL to receive
                   enquiries. Left empty, the form sends the enquiry to
                   WhatsApp instead.
  whatsappNumber   WhatsApp number used by the form.
  map              Google Maps coordinates.

EDITING TEXT
Open a page in any text editor (VS Code, Notepad++) and use Find to locate
the text you want to change. The header, footer and contact details appear
on every page, so use "Find in files" / "Replace in files" to change them
everywhere at once (e.g. a phone number, or "IHMS").

SOCIAL MEDIA LINKS
No social media addresses have been supplied yet, so only WhatsApp shows in
the footer. Send the links and they can be added.

Before launch, update robots.txt with the real domain.
