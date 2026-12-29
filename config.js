// =====================================================================
//  EDIT THIS FILE ONLY.
//  Put your photos in  assets/images/   your songs in  assets/music/
//  and your sound effects in  assets/sounds/
//  Then make sure the file names below match your files exactly.
//  (If a music or sound file is missing, the site still works:
//   missing music is just silent, missing sounds are made by the browser.)
// =====================================================================

const CONFIG = {

  // ---- the password (not case sensitive) ----
  password: 'sheem',

  // ---- all the text on the site ----
  text: {
    gate: 'tap because idk how to play music without a button pressing first hehe',   // the very first screen
    passwordQuestion: 'what is your funniest nickname ever',
    wrongPassword: 'APUZ SHARABI KHAR BAYI TRATH⚡⚡⚡⚡⚡',
    brightness: 'please increase your brightness aha',
    brightnessButton: 'yes obviously because you are always right ya',
    birthdayTitle: 'VOTORVOT MUBARAK SHEENU😍😍😍🥰🥰🥰',
    choiceQuestion: 'who is like literally the best person ever like literally wow omg so cool awesome amazing polite selfless nice pretty thoughtful humble',
    badButton: 'sheem 👎👎',
    goodButton: 'Samarth the manliest man 👍👍💯💯',
    goodResult: 'wow sheenu so clever and smart and right😍😍',
    runAway: 'BAYI TRATH⚡⚡⚡',   // flashes with lightning every time the sheem button runs away
    next: 'k',
  },

  // ---- photos ----
  images: {
    // the small picture the flashbang comes out of
    flashbangPhoto: 'assets/images/hehehaha.jpeg',

    // the scrapbook page: 7 photos, each with a short floating note
    scrapbook: [
      { photo: 'assets/images/orange.jpeg', note: 'Literally my favouritest picture of u' },
      { photo: 'assets/images/boink.jpeg', note: 'so so so so suspicious wow' },
      { photo: 'assets/images/no glasses.jpeg', note: 'almost as pretty as I am without glasses aha' },
      { photo: 'assets/images/p5.jpeg', note: 'Same eye area as me here' },
      { photo: 'assets/images/p2.jpeg', note: '100% drunk' },
      { photo: 'assets/images/p3.jpeg', note: '100% high' },
      { photo: 'assets/images/p4.jpeg', note: 'just drunk and high' },
    ],

    // the full-screen picture page
    fullScreenPhoto: 'assets/images/fullscreen.png',
  },

  // ---- the big note on the last page (press Enter for a new line) ----
  finalNote: `Happy birthday Sheenu,

Well, Kashmiri birthday. Or Lunar i guess. Still cant drink for 3 days which is so losery. Anyways, now you're officially 21 wow😍😍. Congratulations yayyyy. This is your birthday present from me btw dont expect anything else ok. But yes. Happy birthday Sheenu. I hope you know that no matter what, I do think, in my heart of hearts, that you're genuinely a very good person. I know it, rather. You're funny, interesting, pretty, kind, selfless, and an absolute joy to talk to. The thought of how nice it would be to talk to you right now has occurrred to me more times than most would admit. I'm grateful that you've been my friend, through all my moodiness and irritability. I'm glad I have the good fortune and privilege of calling you my friend. If you feel low today, know that there's always gonna be one random guy out there somewhere who thinks you're absolutely wonderful and such a delight. Me btw. You're a beautiful soul Sheenu, and dont you ever forget it. I hope you stay as happy as you make me :)

Take care,
Samarth`,

  // ---- music for each page (loops forever, fades between pages) ----
  // the flashbang page has no music on purpose
  music: {
    landing:    'assets/music/unkimehfil.mp3',
    scrapbook:  'assets/music/kyon.mp3',
    fullscreen: 'assets/music/ikkudi.mp3',
    choice:     'assets/music/lost.mp3',
    note:       'assets/music/rakhlo.mp3',
  },
  musicVolume: 0.6,   // 0 = silent, 1 = full

  // ---- sound effects ----
  sounds: {
    flashbang: 'assets/sounds/flashbang.mp3',  // the meme flashbang sound
    splat:     'assets/sounds/splat.mp3',      // tomato splat
  },
};
