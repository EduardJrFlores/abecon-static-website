/**
 * ABECON 2027 — Site Configuration
 * Official Google Drive archive URL and past-convention photo gallery entries.
 */
window.ABECON_CONFIG = {
  // Convention opening date/time (Asia/Manila, UTC+8)
  eventStartIso: '2027-01-27T00:00:00+08:00',
  eventEndIso: '2027-01-31T23:59:59+08:00',

  // Official PSABE-PPG Google Drive photo archive
  googleDriveGalleryUrl: 'https://drive.google.com/drive/folders/1p-3Orku6FsRFCUG8hZ6jNbHUqle2D0Hm',

  // Past convention editorial masonry photos (5 slots)
  pastConventionPhotos: [
    {
      slotId: 'slot-01',
      src: 'assets/gallery/awards-fellowship.jpg',
      objectPosition: '52% 45%',
      alt: 'ABECON 2025 Fellowship & Awards Night',
      caption: 'ABECON 2025 Fellowship & Awards Night',
    },
    {
      slotId: 'slot-02',
      src: 'assets/gallery/edutour-field-visit.jpg',
      objectPosition: '54% 35%',
      alt: 'EduTour Engineering Facility Visit',
      caption: 'EduTour Engineering Facility Visit',
    },
    {
      slotId: 'slot-03',
      src: 'assets/gallery/mr-ms-psabe-coronation.jpg',
      objectPosition: '50% 18%',
      alt: 'Mr. & Ms. PSABE-PPG Coronation Night',
      caption: 'Mr. & Ms. PSABE-PPG Coronation Night',
    },
    {
      slotId: 'slot-04',
      src: 'assets/gallery/sayawit-stage-showcase.jpg',
      objectPosition: '50% 42%',
      alt: 'Sayawit Cultural & Stage Showcase',
      caption: 'Sayawit Cultural & Stage Showcase',
    },
    {
      slotId: 'slot-05',
      src: 'assets/gallery/abe-fiesta-fire-dance.jpg',
      objectPosition: '50% 50%',
      alt: 'ABE Fiesta Fire Dance & Night Show',
      caption: 'ABE Fiesta Fire Dance & Night Show',
    },
  ],

  // Swap-ready featured merchandise highlight (set `src` when ready)
  featuredMerch: {
    src: '',
    name: 'ABECON 2027 Commemorative Convention Apparel',
    alt: 'Official ABECON 2027 Commemorative Convention Apparel',
  },

  // Delegate Registration & Onboarding (Section 3.2 configurable settings)
  registration: {
    // Configurable free starter token allocation credited to each registered delegate
    starterTokens: 100,
    // Direct URL to the Pre-Event Information Packet (PSABE Primer PDF)
    // Replace with the official hosted PDF or Google Drive direct download link
    primerDownloadUrl: '',
    primerFileName: 'ABECON-2027-PSABE-Primer.pdf',
    // Structured list of the 16 participating Mindanao SUCs for ABE-exclusive registration
    participatingSucs: [
      { code: 'USM', name: 'University of Southern Mindanao', region: 'Region XII — Host' },
      { code: 'CMU', name: 'Central Mindanao University', region: 'Region X' },
      { code: 'MSU-MAIN', name: 'Mindanao State University – Marawi', region: 'BARMM' },
      { code: 'MSU-GSC', name: 'Mindanao State University – General Santos', region: 'Region XII' },
      { code: 'MSU-MAG', name: 'Mindanao State University – Maguindanao', region: 'BARMM' },
      { code: 'USEP', name: 'University of Southeastern Philippines', region: 'Region XI' },
      { code: 'CSU', name: 'Caraga State University', region: 'Region XIII' },
      { code: 'USTP', name: 'USTP Claveria', region: 'Region X' },
      { code: 'WMSU', name: 'Western Mindanao State University', region: 'Region IX' },
      { code: 'SKSU', name: 'Sultan Kudarat State University', region: 'Region XII' },
      { code: 'JRMSU', name: 'Jose Rizal Memorial State University', region: 'Region IX' },
      { code: 'CFCST', name: 'Cotabato Foundation College of Science and Technology', region: 'Region XII' },
      { code: 'SPAMAST', name: 'SPAMAST', region: 'Region XI' },
      { code: 'DORSU', name: 'Davao Oriental State University', region: 'Region XI' },
      { code: 'DSSC', name: 'Davao del Sur State College', region: 'Region XI' },
      { code: 'JHCSC', name: 'J.H. Cerilles State College', region: 'Region IX' },
    ],
  },

  // Notice shown on non-homepage links while viewing the static homepage preview
  previewMessage: 'Public Homepage Preview — The full ABECON 2027 delegate portal will launch soon.',
};
