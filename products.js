/* ==========================================================================
   BLAZO PETS — products.js
   ALL SERVICES AND PRODUCTS LIVE IN THIS ONE FILE.
   You do not need to touch index.html or the CSS to add or change products.
   --------------------------------------------------------------------------

   HOW TO ADD A PRODUCT (to an existing service)
   1. Copy the photo into the "assets" folder, e.g. assets/dog-puppy-pack.jpg
      (JPG or PNG, about 1200 px wide is plenty).
   2. Find the service below (e.g. name: 'Dog Food') and its "products: [ ... ]" list.
   3. Copy the PRODUCT TEMPLATE below, paste it inside that list
      (after the last product's closing "},"), and fill in the text.
   4. Save, then open index.html in the browser and reload (Cmd+Shift+R).

   PRODUCT TEMPLATE (copy from the "{" to the "},")

        {
          name: 'Product name',
          photo: 'assets/your-photo.jpg',
          photoAlt: 'What the photo shows, for blind visitors',
          description: 'One or two short sentences about the product.',
          price: '[ Price ]',
          includes: ['First point', 'Second point', 'Third point']
        },

   No price? Delete the whole "price:" line (or write price: '') and the
   price chip disappears; the WhatsApp button still works.
   Optional product settings (add only if needed):
          photoPosition: 'center 30%',  // which part of the photo stays visible
          photoFit: 'contain',          // show the whole photo
          photoFit: 'packshot',         // cut-out product bag: whole bag, padding, soft shadow
          tag: 'In-Store',              // second chip; defaults to the service tag

   HOW TO ADD A NEW SERVICE (a new card on the page)
   1. Copy the card photo into "assets".
   2. Copy the SERVICE TEMPLATE below and paste it at the end of the list,
      before the final "];" line.
   3. Add at least one product to its "products" list (template above).
   The card grid rearranges itself for any number of cards.

   SERVICE TEMPLATE

    {
      name: 'Service name',
      tag: 'In-Store',
      cardPhoto: 'assets/your-card-photo.jpg',
      cardPhotoAlt: 'What the card photo shows',
      cardColor: '#e5dfcf',
      products: [
        // paste products here
      ]
    },

   Optional service settings:
      cardPhotoPosition: 'center 40%',      // focal point on the card
      cardPhotoWide: 'assets/wide.jpg',     // extra-wide card photo (desktop)
      darkCard: true,                       // white title, for dark photos
      textShade: 'top',                     // 'top' or 'left': darkens behind the title
      cardFit: 'cat-stage',                 // special cat-card crop (Cat Food only)

   RULES THAT KEEP IT WORKING
   - Keep every quote mark ' and comma , exactly as in the templates.
   - If the text itself contains an apostrophe, write it as \' (e.g. 'Pet\'s coat').
   - To remove a product, delete it from "{" to "},".
   - The order here is the order on the website (first product shows first).
   - A missing photo shows a neutral "Photo coming soon" box; nothing breaks.
   - Contact number for WhatsApp buttons is set in index.html (search 919895212801).
   - The WhatsApp button sends: "I would like to know more about this product: <product name>".
   ========================================================================== */

window.BLAZO_SERVICES = [
  /* ---------------------------------------------------------------- 1 */
  {
    name: 'Pet Grooming',
    tag: 'By Appointment',
    cardPhoto: 'assets/grooming-shih-tzu.jpg',
    cardPhotoAlt: 'Long-coated Shih Tzu with braided ears sitting on a grooming table',
    cardPhotoPosition: 'center 62%',
    cardColor: '#163863',
    darkCard: true,
    textShade: 'top',
    products: [
      {
        name: 'Coat Care & Styling',
        photo: 'assets/grooming-shih-tzu.jpg',
        photoAlt: 'Long-coated Shih Tzu with braided ears sitting on a grooming table',
        photoPosition: 'center 62%',
        description: 'Calm, gentle grooming that keeps long coats neat, brushed and styled.',
        includes: ['Brushing & detangling', 'Coat styling', 'Gentle handling']
      },
      {
        name: 'Full Groom',
        photo: 'assets/grooming-full-groom.jpg',
        photoAlt: 'Long-haired Chihuahua surrounded by hands holding scissors, a brush, a mirror, clippers and a nail clipper',
        photoPosition: 'center 45%',
        description: 'A complete grooming session, from bath to finishing touches.',
        includes: ['Bath & blow-dry', 'Haircut & trim', 'Nail, ear & paw care']
      },
      {
        name: 'Bath & Brush',
        photo: '',
        photoAlt: '',
        description: 'A fresh bath and a good brush-out between full grooms.',
        includes: ['Bath with pet shampoo', 'Towel & blow-dry', 'Brush-out']
      },
      {
        name: 'Hygiene & Maintenance Care',
        photo: 'assets/grooming-hygiene.jpg',
        photoAlt: 'White Maltese puppy on linen beside a slicker brush, comb, shampoo bottle, towel, nail clipper and thinning scissors',
        photoPosition: 'center 46%',
        description: 'Regular upkeep that keeps your pet clean and comfortable.',
        includes: ['Nail trimming', 'Ear cleaning', 'Hygiene trim']
      }
    ]
  },

  /* ---------------------------------------------------------------- 2 */
  {
    name: 'Dog Food',
    tag: 'In-Store',
    cardPhoto: 'assets/service-dog-food.jpg',
    cardPhotoAlt: 'Yellow Labrador eating from a cream bowl',
    cardPhotoPosition: 'center 84%',
    cardColor: '#e5dfcf',
    products: [
      {
        name: '100% Real Chicken',
        photo: 'assets/dog-food-real-chicken.webp',
        photoAlt: '100% Real Chicken dog food, 3 kg bag with a golden retriever in a red cape',
        photoFit: 'packshot',
        description: 'Chicken-based dry food made for everyday feeding, to keep your dog healthy, active and strong.',
        includes: ['Made with real chicken', 'Supports growth & a shiny coat', 'Free from antibiotics & hormones']
      },
      {
        name: 'Canine Creek Life Preservation Formula',
        photo: 'assets/dog-food-canine-creek.webp',
        photoAlt: 'Canine Creek Life Preservation Formula dog food bag with a smiling Australian Shepherd',
        photoFit: 'packshot',
        description: 'Advanced pet nutrition from Canine Creek for everyday feeding. Ask us in store which option suits your dog.',
        includes: ['Advanced pet nutrition', 'Life Preservation Formula', 'Feeding advice from our team']
      },
      {
        name: 'Ninja Adult Chicken & Rice',
        photo: 'assets/dog-food-ninja.webp',
        photoAlt: 'Ninja More Gut Power adult chicken and rice dog food, 3 kg bag',
        photoFit: 'packshot',
        description: 'Adult dry food with chicken and rice, made with gut health in mind.',
        includes: ['Chicken & rice recipe for adult dogs', 'Prebiotics, probiotics & fibre for gut health', 'Vitamins A, D, E & omega 3 and 6']
      }
    ]
  },

  /* ---------------------------------------------------------------- 3 */
  {
    name: 'Cat Food',
    tag: 'In-Store',
    cardPhoto: 'assets/service-cat-food.jpg',
    cardPhotoAlt: 'Grey tabby kitten eating kibble from an orange bowl',
    cardPhotoPosition: 'center bottom',
    cardColor: '#e5f5ce',
    cardFit: 'cat-stage',
    products: [
      {
        name: 'MAXI Cat Adult Tuna & Salmon',
        photo: 'assets/cat-food-maxi.webp',
        photoAlt: 'MAXI Cat Adult Tuna and Salmon cat food, 1.2 kg bag with a grey and white long-haired cat',
        photoFit: 'packshot',
        description: 'Dry food for adult cats, made with tuna, egg and salmon.',
        includes: ['Hair ball protection', 'Healthy skin & coat', 'Taurine for a healthy heart']
      },
      {
        name: 'Mewow Persian Adult',
        photo: 'assets/cat-food-mewow.webp',
        photoAlt: 'Mewow Persian Adult cat food bag with a white Persian cat and fresh fish and vegetables',
        photoFit: 'packshot',
        description: 'A blend of fresh fish and vegetables for adult Persian cats.',
        includes: ['Blend of fresh fish & vegetable', 'Supports coat shine', 'Free from artificial colours']
      },
      {
        name: 'Lara Adult I Love Fish',
        photo: 'assets/cat-food-lara.webp',
        photoAlt: 'Versele-Laga Lara Adult I Love Fish cat food, 0.95 kg bag with a ginger cat in a snorkel mask',
        photoFit: 'packshot',
        description: 'Fish-flavoured dry food for adult cats from Versele-Laga.',
        includes: ['With salmon', 'Tasty food for happy cats', 'Packed for optimal freshness']
      }
    ]
  },

  /* ---------------------------------------------------------------- 4 */
  {
    name: 'Bird Food',
    tag: 'In-Store',
    cardPhoto: 'assets/service-bird-food.jpg',
    cardPhotoAlt: 'Budgie, finch, and canary with a pouch of wholesome millet mix',
    cardPhotoPosition: 'center 14%',
    cardColor: '#8f521b',
    darkCard: true,
    textShade: 'top',
    products: [
      {
        name: 'Happy Wings Foxtail Millets',
        photo: 'assets/bird-food-foxtail.webp',
        photoAlt: 'Happy Wings foxtail millets pouch with a budgie, a sparrow and a parakeet',
        photoFit: 'packshot',
        description: 'Natural foxtail millet seeds for everyday feeding of small pet birds.',
        includes: ['Natural seeds', 'Rich in essential fatty acids', 'Essential minerals for optimum health']
      },
      {
        name: 'Happy Wings Niger Seeds',
        photo: 'assets/bird-food-niger.webp',
        photoAlt: 'Happy Wings Value Nest niger seeds pouch with a finch, a budgie and a sparrow',
        photoFit: 'packshot',
        description: 'Niger seeds (ramtil) for finches, budgies and other small pet birds.',
        includes: ['Niger seeds (ramtil)', 'Essential minerals', 'Source of phosphorus']
      },
      {
        name: 'Happy Wings Sunflower Seeds',
        photo: 'assets/bird-food-sunflower.webp',
        photoAlt: 'Happy Wings Value Nest sunflower seeds pouch with a cockatiel, a conure and a macaw',
        photoFit: 'packshot',
        description: 'Natural sunflower seeds for cockatiels, conures, parrots and other pet birds.',
        includes: ['100% natural', 'Essential minerals', 'Vitamins C, E & B, zinc, calcium & magnesium']
      }
    ]
  },

  /* ---------------------------------------------------------------- 5 */
  {
    name: 'Pet Care Products',
    tag: 'In-Store',
    cardPhoto: 'assets/service-pet-care.jpg',
    cardPhotoWide: 'assets/service-pet-care-wide.jpg',
    cardPhotoAlt: 'Dalmatian balancing a gentle pet cleanser bottle',
    cardPhotoPosition: '58% center',
    cardColor: '#5c5249',
    darkCard: true,
    textShade: 'left',
    products: [
      {
        name: 'PET-O-LACT Syrup',
        photo: 'assets/pet-care-pet-o-lact.webp',
        photoAlt: 'EktekPharma PET-O-LACT syrup box for female dogs, with a mother dachshund and puppies',
        photoFit: 'packshot',
        description: 'A syrup from EktekPharma for female dogs.',
        includes: ['For female dogs', 'Natural lactation booster', 'Syrup by EktekPharma']
      },
      {
        name: 'PET-O-LIV',
        photo: 'assets/pet-care-pet-o-liv.webp',
        photoAlt: 'EktekPharma PET-O-LIV box with a golden puppy and a tabby kitten',
        photoFit: 'packshot',
        description: 'An EktekPharma product for pets, shown on the pack with a puppy and a kitten.',
        includes: ['Liver protective', 'Stimulative & corrective', 'By EktekPharma']
      },
      {
        name: 'WAHL Odor Control Shampoo',
        photo: 'assets/pet-care-wahl-odor-control.webp',
        photoAlt: 'WAHL Odor Control shampoo concentrate, Eucalyptus Spearmint, 300 ml pump bottle',
        photoFit: 'packshot',
        description: 'Eucalyptus Spearmint shampoo concentrate from WAHL, 300 ml pump bottle.',
        includes: ['Cleans, freshens, deodorises', 'Paraben & alcohol free', 'Thick lather, rinses clean']
      },
      {
        name: 'Bio PetActive Muscle Builder',
        photo: 'assets/pet-care-muscle-builder.webp',
        photoAlt: 'Bio PetActive Muscle Builder box with a grey bully dog on a dark background',
        photoFit: 'packshot',
        description: 'A canine performance support supplement from Bio PetActive.',
        includes: ['Bulky power protein', 'Advanced mass gainer', 'Canine performance support supplement']
      }
    ]
  }
];
