// Everything that belongs to the shop, not to the film. Change this file first.
export const FORMAT: '4:5' | '1:1' | '9:16' = '4:5'; // 4:5 = feed, 1:1 = square, 9:16 = Reels / Shorts / Stories
export const FPS = 30;
export const W = 1080, HT = { '4:5': 1350, '1:1': 1080, '9:16': 1920 }[FORMAT];

export const BRAND = {
  first: '', second: '',   // the name in two colours; both '' = no name on screen
  logo: 'logo.png',                 // file in public/, square, transparent background
  ink: '#0B4238',                   // titles on a bright scene (for a dark scene use '#FFFFFF' and set darkScene)
  hot: '#F26200',                   // highlighted words
  from: '#FFB400', to: '#FF3A00',   // button gradient
  darkScene: false,
  order: '',                        // e.g. 'আজই *অর্ডার *করুন' (* = highlighted). '' = no order screen
  button: '',               // '' hides it
  contactLabel: 'WhatsApp-এ মেসেজ দিন',
  contact: '',           // '' hides it. Only ever a number the shop owner gave for this ad
};
