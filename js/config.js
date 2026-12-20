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

  // Notice shown on non-homepage links while viewing the static homepage preview
  previewMessage: 'Public Homepage Preview — The full ABECON 2027 delegate portal will launch soon.',
};
