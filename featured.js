/* ==========================================================================
   BLAZO PETS — featured.js
   THE "FEATURING DIBAQ SENSE" CAROUSEL (the section right after the hero).
   Edit only this file to change the bags shown there.
   --------------------------------------------------------------------------

   HOW TO ADD A BAG (a new flavour or size)
   1. Save a cut-out photo of the bag (transparent background, WebP or PNG)
      into the "assets" folder, e.g. assets/dibaq-sense-salmon.webp
      Best size: 440 x 800 pixels (portrait, bag standing on the bottom edge),
      so every bag lines up with the others.
   2. Copy the BAG TEMPLATE below and paste it inside the "products: [ ... ]"
      list, after the last bag's closing "},".
   3. Fill in the text, save, and reload the page (Cmd+Shift+R).

   BAG TEMPLATE (copy from the "{" to the "},")

        {
          name: 'Flavour name',
          descriptor: 'Short line from the pack, e.g. Adult · 55% total meat',
          photo: 'assets/your-bag.webp',
          photoAlt: 'What the bag looks like, for blind visitors',
          photoWidth: 440,   // the photo's real size in pixels
          photoHeight: 800
        },

   RULES THAT KEEP IT WORKING
   - Keep every quote mark ' and comma , exactly as in the template.
   - If the text contains an apostrophe, write it as \' (e.g. 'Dog\'s food').
   - The order here is the order in the carousel (the first bag starts in the centre).
   - No price is shown. (Adding  price: 'Rs 1,200',  to a bag is ignored.)
   - The carousel moves on by itself every few seconds when there are 2+ bags.
     It pauses on hover, keyboard focus, touch, the pause button, when the
     section is off screen, and never moves for visitors who turned on
     "reduce motion". The speed is AUTO_MS in index.html.
   - The WhatsApp number is set in index.html (search 919895212801).
   ========================================================================== */

window.BLAZO_FEATURED = {
  brand: 'Dibaq Sense',
  products: [
    {
      name: 'Duck & Turkey',
      descriptor: 'Light & Senior · 58% total meat',
      photo: 'assets/dibaq-sense-duck-turkey-hd.webp',
      photoAlt: 'Dibaq Sense Duck and Turkey grain free dog food bag, light and senior formula for all breeds',
      photoWidth: 440,
      photoHeight: 800
    },
    {
      name: 'Wild',
      descriptor: 'Adult · 70% animal ingredients',
      photo: 'assets/dibaq-sense-wild.webp',
      photoAlt: 'Dibaq Sense Wild grain free dog food bag for adult dogs of all breeds',
      photoWidth: 440,
      photoHeight: 800
    },
    {
      name: 'Lamb',
      descriptor: 'Adult · 55% total meat',
      photo: 'assets/dibaq-sense-lamb.webp',
      photoAlt: 'Dibaq Sense Lamb grain free monoprotein dog food bag for adult dogs of all breeds',
      photoWidth: 440,
      photoHeight: 800
    },
    {
      name: 'Rabbit',
      descriptor: 'Adult · 71% animal ingredients',
      photo: 'assets/dibaq-sense-rabbit.webp',
      photoAlt: 'Dibaq Sense Rabbit grain free dog food bag for sensitive digestion, adult dogs of all breeds',
      photoWidth: 440,
      photoHeight: 800
    }
  ]
};
