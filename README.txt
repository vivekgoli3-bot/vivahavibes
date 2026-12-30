Vivaha Vibes | Photography and films

Seven static HTML pages. Publish the root folder without a build step.
For a local preview, run python3 -m http.server 8000 in this directory and
open http://localhost:8000/. YouTube playback needs an HTTP(S) origin.

styles.css and script.js are shared. Cinzel, Cinzel Decorative, Great Vibes
and Manrope load from Google Fonts. The booking page uses assets/vivaha-vibes-form-logo.jpeg.
albums.js contains the collections and their captions. The baby photographs
are remote Pexels samples. Replace them with studio photographs before
presenting that collection as original work.

booking.js opens a prefilled WhatsApp draft. A visitor must tap Send.
No credentials or server function are needed for this flow. The separate
api/send-enquiry.js is not used by the form. Never put secrets in public files.
