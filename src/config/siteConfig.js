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
  gitaCoverPath: 'images/gita-cover.png',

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

  // ---------------- Verse ----------------
  verse: {
    reference: 'Bhagavad Gita 18.68',
    sanskrit: [
      'य इदं परमं गुह्यं मद्भक्तेष्वभिधास्यति ।',
      'भक्तिं मयि परां कृत्वा मामेवैष्यत्यसंशयः ॥ ६८ ॥',
    ],
    transliteration: [
      'ya idaṁ paramaṁ guhyaṁ',
      'mad-bhakteṣv abhidhāsyati',
      'bhaktiṁ mayi parāṁ kṛtvā',
      'mām evaiṣyaty asaṁśayaḥ',
    ],
    translation:
      'For one who explains this supreme secret to the devotees, pure devotional service is guaranteed, and at the end he will come back to Me.',
  },

  // ---------------- Mission ----------------
  // PLACEHOLDER TEXT: replace with your organization's own words.
  // Do not add statistics or claims you cannot support.
  mission: {
    heading: 'Making timeless wisdom accessible',
    paragraphs: [
      'The Bhagavad Gita is a timeless scripture that many people turn to for spiritual guidance and clarity. This initiative invites supporters to take part in sharing it with more people.',
      '[Edit this paragraph] Describe your initiative here: who organizes it, where the books will be distributed and what you hope to achieve. Add only facts you can confirm.',
    ],
    pillars: [
      {
        title: 'Sponsor',
        text: '[Edit] Explain how a sponsorship supports the distribution of books.',
      },
      {
        title: 'Distribute',
        text: '[Edit] Describe how and where the books will be given to readers.',
      },
      {
        title: 'Share the Journey',
        text: '[Edit] Mention how photographs and updates will be shared in the gallery.',
      },
    ],
  },

  // ---------------- Sponsorship ----------------
  sponsorship: {
    // Cost of ONE Bhagavad Gita in rupees. Keep null until the real
    // price is confirmed. Example: pricePerBook: 250
    pricePerBook: null,

    // Suggested quantities. Edit, add or remove freely.
    tiers: [
      { id: 'tier-1', quantity: 1, label: 'Single Gita' },
      { id: 'tier-2', quantity: 5, label: 'Small Offering' },
      { id: 'tier-3', quantity: 11, label: 'Community Offering' },
      { id: 'tier-4', quantity: 21, label: 'Grand Offering' },
    ],

    steps: [
      {
        title: 'Choose quantity',
        text: 'Decide how many Bhagavad Gitas you wish to sponsor.',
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
    qrPath: 'images/iskcon_pb_bd.PNG',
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
    email: '', // e.g. 'name@example.org'
    whatsapp: '', // full link, e.g. 'https://wa.me/91XXXXXXXXXX'
    instagram: '', // full link, e.g. 'https://instagram.com/yourhandle'
    // Optional extras, e.g. { label: 'YouTube', url: 'https://...' }
    otherLinks: [],
  },

  // Shown in the footer. Edit the wording to match your organization's policy.
  privacyNotice:
    'Personal details submitted through this website are used only to manage sponsorships and are never displayed publicly.',

  disclaimer:
    'This website is an independent initiative. Use of the ISKCON name and logo is subject to appropriate authorization.',
};