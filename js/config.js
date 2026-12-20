/**
 * ABECON 2027 — Site Configuration
 * Update the Google Drive folder URL and drop verified past-convention photos
 * into assets/gallery/ whenever ready.
 */
window.ABECON_CONFIG = {
  // Motion prototype preview: set to `false` in production to follow OS `prefers-reduced-motion` by default.
  // Visitors can always switch between Full Motion and Reduced Motion with the corner toggle.
  prototypeForceMotionPreview: true,

  // Convention opening date/time (Asia/Manila, UTC+8)
  eventStartIso: '2027-01-27T00:00:00+08:00',
  eventEndIso: '2027-01-31T23:59:59+08:00',

  // PLACEHOLDER: Replace with the official PSABE-PPG Google Drive photo folder URL
  googleDriveGalleryUrl: 'https://drive.google.com/drive/folders/REPLACE_WITH_OFFICIAL_ABECON_FOLDER_ID',

  // Swap-ready past convention gallery slots.
  // Add a photo file into assets/gallery/ and set `src` (e.g. 'assets/gallery/opening.jpg')
  // to automatically replace the archival placeholder frame.
  pastConventionPhotos: [
    {
      slotId: 'slot-01',
      src: '',
      alt: '29th PSABE-PPG Opening Ceremony & Plenary',
      caption: '29th PSABE-PPG Opening Ceremony & Plenary',
    },
    {
      slotId: 'slot-02',
      src: '',
      alt: 'Mindanao Delegations Parade & Roll Call',
      caption: 'Mindanao Delegations Parade & Roll Call',
    },
    {
      slotId: 'slot-03',
      src: '',
      alt: 'Agricultural Engineering Expo & Booths',
      caption: 'Agricultural Engineering Expo & Booths',
    },
    {
      slotId: 'slot-04',
      src: '',
      alt: 'EduTour Field Visits & USM Research',
      caption: 'EduTour Field Visits & USM Research',
    },
    {
      slotId: 'slot-05',
      src: '',
      alt: 'Mr. & Ms. PSABE Cultural Night',
      caption: 'Mr. & Ms. PSABE Cultural Night',
    },
  ],

  // Swap-ready featured merchandise highlight (single spotlight item on homepage)
  featuredMerch: {
    src: '',
    name: 'ABECON 2027 Commemorative Convention Polo',
    alt: 'Official ABECON 2027 Commemorative Convention Polo',
  },

  // Prototype route descriptors (used until remaining ABECON subpages are built)
  routes: {
    register: {
      title: 'Delegate Registration',
      message: 'Homepage prototype: Delegate account creation & SUC chapter pass registration page will be built next using these ABECON 2027 tokens.',
    },
    login: {
      title: 'Delegate Portal Log In',
      message: 'Homepage prototype: Returning delegates will sign in here to manage passes, EduTour bookings, and pageant votes.',
    },
    edutour: {
      title: 'EduTour Packages',
      message: 'Homepage prototype: Links to the Mindanao educational tour packages & slot availability page.',
    },
    pageant: {
      title: 'Mr. & Ms. PSABE-PPG',
      message: 'Homepage prototype: Links to the official Mr. & Ms. PSABE-PPG candidates showcase, advocacies, and pageant voting.',
    },
    merchandise: {
      title: 'Official Merchandise',
      message: 'Homepage prototype: Links to the full ABECON 2027 official merchandise catalog, sizing guide, and order instructions.',
    },
    leaderboard: {
      title: 'Live SUC Leaderboard',
      message: 'Homepage prototype: Links to live SUC chapter standings and convention event rankings.',
    },
    schools: {
      title: 'Host Venue & Participating Schools',
      message: 'Homepage prototype: Links to the University of Southern Mindanao campus map, venue guide, and participating Mindanao SUC chapters.',
    },
    abefiesta: {
      title: 'ABE Fiesta',
      message: 'Homepage prototype: Opening parade, chapter fellowship, and convention-wide cultural festivities schedule.',
    },
    abelympics: {
      title: 'ABElympics',
      message: 'Homepage prototype: Sports, athletics, and esports brackets across participating Mindanao chapters.',
    },
    'husay-at-talino': {
      title: 'Husay at Talino',
      message: 'Homepage prototype: Agricultural & biosystems engineering quiz bowls, technical exams, and design challenges.',
    },
    'titik-at-tinig': {
      title: 'Titik at Tinig',
      message: 'Homepage prototype: Literary writing, extemporaneous speaking, and oratorical competition guidelines.',
    },
    'hugis-at-kulay': {
      title: 'Hugis at Kulay',
      message: 'Homepage prototype: Visual arts, poster making, photography, and creative showcase categories.',
    },
    'sining-at-saya': {
      title: 'Sining at Saya',
      message: 'Homepage prototype: Performing arts, vocal, acoustic, and cultural dance stage competitions.',
    },
    tribute: {
      title: 'Tribute & Sponsors',
      message: 'Homepage prototype: Links to the PSABE-PPG tribute wall and official convention partners.',
    },
  },
};
