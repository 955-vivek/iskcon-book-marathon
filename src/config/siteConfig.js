// ============================================================
// EDIT THIS FILE to change site-wide text and links.
// Leave a contact value as '' (empty) if you do not have it yet.
// ============================================================

export const siteConfig = {
  name: 'ISKCON Book Distribution Marathon',
  shortName: 'Book Distribution Marathon',

  // Replace the files in /public/images with your authorized images.
  // Update these paths if your file name or format is different.
  logoPath: 'images/iskcon-logo.png',
  gitaCoverPath: 'images/hindi-gita-cover.png',

  // Navigation items. "id" must match a section id on the Home page.
  navLinks: [
    { id: 'home', label: 'Home' },
    { id: 'mission', label: 'Our Mission' },
    { id: 'sponsor', label: 'Sponsor a Gita' },
    { id: 'gallery', label: 'Distribution Gallery' },
    { id: 'contact', label: 'Contact' },
  ],

  // ---------------- Hero ----------------
  hero: {
    headline: 'Share the Wisdom of Bhagavad Gita',
    text: 'Help us share the timeless wisdom of Bhagavad Gita by supporting its distribution and making spiritual knowledge accessible to more people.',
    primaryCta: 'Sponsor Bhagavad Gitas',
    secondaryCta: 'Explore Our Mission',
  },

  // ---------------- Mission ----------------
  // PLACEHOLDER TEXT: replace with your organization's own words.
  // Do not add statistics or claims you cannot support.
  mission: {
    heading: 'Making timeless wisdom accessible',
    paragraphs: [
      'The Bhagavad Gita is a timeless scripture that many people turn to for spiritual guidance and clarity. This initiative invites supporters to take part in sharing it with more people.',
      "Inspired by Śrīla Prabhupāda's instructions to make transcendental literature available to everyone, this initiative aims to share the teachings of the Bhagavad Gita with more people. Through collective support and book distribution, we hope to reach students, families, young professionals and communities, giving more people an opportunity to read and explore the wisdom of the Bhagavad Gita.",
    ],
    pillars: [
      {
        title: 'Sponsor',
        text: 'Your sponsorship helps cover the cost of Bhagavad Gita copies so that more people can receive and read them. You can support the distribution of one book or contribute towards multiple copies.',
      },
      {
        title: 'Distribute',
        text: 'The sponsored books are shared with students, young professionals, families and members of local communities. Our aim is to reach people from different walks of life and give them an opportunity to explore the teachings of the Bhagavad Gita.',
      },
      {
        title: 'Share the Journey',
        text: 'Every book distributed is part of a shared effort. Through our Distribution Gallery, we share photographs and updates from the campaign so supporters can see how their contributions are helping spread the message of the Bhagavad Gita.',
      },
    ],
  },

  // ---------------- Sponsorship ----------------
  sponsorship: {
    // Kept as null on purpose. The form uses this only when there is ONE
    // price for every book. We now have two editions (see "pricing" below),
    // so the form does not auto-fill the amount.
    pricePerBook: null,

    // Price of ONE book, in rupees, for each edition.
    pricing: {
      hindi: {
        label: 'Hindi Edition',
        price: 200,
        coverPath: 'images/hindi-gita-cover.png',
      },
      english: {
        label: 'English Edition',
        price: 250,
        coverPath: 'images/english-gita-cover.png',
      },
    },

    // Rows of the price table. Edit, add or remove freely.
    // Amounts are calculated automatically: quantity x price.
    quantities: [251, 108, 51, 25],

    steps: [
      {
        title: 'Choose edition and quantity',
        text: 'Pick Hindi or English and decide how many Bhagavad Gitas you wish to sponsor.',
      },
      {
        title: 'Fill the form',
        text: 'Share your details. They are never displayed publicly.',
      },
      {
        title: 'Pay by UPI',
        text: 'Scan the QR code with your payment app and upload a screenshot.',
      },
      {
        title: 'Team review',
        text: 'Our team reviews each payment manually. It is not automatic.',
      },
    ],
  },

  // ---------------- Payment (Part 3) ----------------
  // Fill these in with your real, approved details.
  // Leave upiId / payeeName as '' to show a "to be added" notice.
  payment: {
    // QR image inside /public/images. Replace the file or change this path.
    qrPath: 'images/upi-qr.png',
    upiId: 'mab0450984a0289956@yesbank', // e.g. 'name@bank'
    payeeName: 'INTERNATIONAL SOCIETY FOR KRISHNA CONSCIOUSNESS', // the name that appears in your UPI app
    instructions: [
      'Open any UPI app (Google Pay, PhonePe, Paytm, your bank app, etc.).',
      'Scan the QR code, or enter the UPI ID shown here.',
      'Check that the payee name in your app matches the name shown here.',
      'Enter your contribution amount and complete the payment.',
      'Take a screenshot of the payment confirmation.',
      'Fill the form and upload that screenshot.',
    ],
  },

  // ---------------- Form limits (Part 3) ----------------
  form: {
    maxBooks: 10000,
    maxAmount: 10000000,
    maxMessageLength: 500,
    maxScreenshotMB: 5,
  },

  // Contact details: fill these in when you have real, approved ones.
  contact: {
    email: 'iskconbookdistribution@gmail.com',
    whatsapp: 'https://wa.me/918630116527',
    instagram: '',
    // Optional extras, e.g. { label: 'YouTube', url: 'https://...' }
    otherLinks: [],
  },

  // Shown in the footer. Edit the wording to match your organization's policy.
  privacyNotice:
    'Personal details submitted through this website are used only to manage sponsorships and are never displayed publicly.',

  disclaimer:
    'This initiative is conducted with the appropriate authorization and guidance. This website serves as a platform to support Bhagavad Gita book distribution and share campaign updates.',
};