// src/models/templateRegistry.js - Templates Registry & Schema

function getFutureIsoDate(daysAhead = 14) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T18:00`;
}

export const TEMPLATES = {
  long_romance: {
    id: "long_romance",
    name: "Long Romance · Velvet Cinema",
    badge: "Velvet Cinema 💘✨",
    icon: "💘✨",
    description: "OurMoments-inspired deep velvet plum & champagne gold romance journey: interactive Cupid archery intro, blossoming memory tree, popping balloon love reasons, fairy-light Polaroid clothesline, wax-sealed parchment letter, soundtrack mixtape, promise treaty & starburst finale.",
    defaultTheme: {
      primary: "#ff8a3d",
      bgGradient: "linear-gradient(155deg, #170a18 0%, #3a1a2c 55%, #6e0a31 100%)",
      accent: "#ffcf96"
    },
    defaultData: {
      recipientName: "My Love",
      senderName: "Yours Forever",
      age: "",
      cakeStyle: "c",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "ROMANTIC MASTERPIECE",
      audioSrc: "/audio/alfaaz.mp3",
      spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
      youtubeUrl: "https://www.youtube.com/watch?v=0yW7w8F2TVA",
      playlist: [
        { id: 1, title: "Alfaaz", artist: "Hamza Malik & Zain Zohaib", src: "/audio/alfaaz.mp3", tag: "OUR THEME 🌸", duration: "3:42" },
        { id: 2, title: "Blossom Romance Symphony", artist: "Romantic Instrumental", src: "/audio/blossom_song.mp3", tag: "FIRST DATE 🫶", duration: "3:58" },
        { id: 3, title: "Happy Birthday Acoustic Wish", artist: "Acoustic Guitar & Piano", src: "/audio/song.mp3", tag: "SPECIAL CELEBRATION ✨", duration: "2:45" },
        { id: 4, title: "Always In My Heart", artist: "Soft Piano Reverie", src: "/audio/alfaaz.mp3", tag: "SWEET MOMENTS 💖", duration: "3:42" },
        { id: 5, title: "Golden Hour Sakura", artist: "Orchestral Blossom", src: "/audio/blossom_song.mp3", tag: "FOREVER YOURS 👑", duration: "3:58" }
      ],
      heroTitle: "To My One & Only Love 🌸",
      heroSubtitle: "A continuous story of us, blooming through every season.",
      polaroids: [
        { image: "/images/couple/couple-01.webp", caption: "Our favourite sunset walk 🌅", note: "The golden hour that made me realize I want forever with you." },
        { image: "/images/couple/couple-02.webp", caption: "Always laughing with you 🫶", note: "Pure joy, uncontrolled giggles, and zero worries." },
        { image: "/images/couple/couple-03.webp", caption: "Your breathtaking smile ✨", note: "The sight that lights up my entire universe every single day." },
        { image: "/images/couple/couple-04.webp", caption: "Adventures of a lifetime 💫", note: "Every moment by your side is an adventure I cherish." },
        { image: "/images/couple/couple-08.webp", caption: "Forever my queen 👑", note: "Kind, radiant, and the most beautiful soul on earth." }
      ],
      reasons: [
        "The way your eyes light up whenever you laugh",
        "How you make every single day feel like home",
        "Your endless kindness and the purest heart",
        "How we can talk for hours about absolutely everything"
      ],
      shuffleCompliments: [
        "You make my entire universe brighter just by existing 🌟",
        "You are the definition of breathtaking beauty inside and out 💖",
        "I fall in love with you all over again every single day 🌸",
        "Your gentle touch calms any storm in my life 🕊️",
        "Nobody in the world could ever replace you 👑",
        "Your happiness is my highest priority forever and always ✨"
      ],
      letterText: "Dearest you,\n\nFrom the moment you walked into my life, you brought colors, laughter, and a warmth I never knew existed.\n\nWatching you grow, smile, and achieve your dreams is my greatest joy. Thank you for being my partner, my best friend, and my whole heart.\n\nHere is to celebrating you today, tomorrow, and across a lifetime of blooming love.\n\nI love you endlessly. ♡",
      treatyVow: "I promise to love you on peaceful mornings and in wild storms, to cherish your laugh, to support your dreams, and to walk hand-in-hand with you through every tomorrow.",
      constellations: [
        { title: "The First Spark", date: "Where It Began", note: "The exact moment the universe guided my eyes to yours, and my world changed forever.", x: 20, y: 32 },
        { title: "Midnight Drives", date: "2 AM Talks", note: "Late-night drives with windows down, singing along, sharing every quiet dream.", x: 45, y: 22 },
        { title: "Quiet Safe Harbor", date: "The Comfort", note: "Finding the only person in the world where silence feels completely peaceful and safe.", x: 78, y: 35 },
        { title: "The Turning Point", date: "I Just Knew", note: "The day I caught myself smiling at nothing, realizing I never want a tomorrow without you.", x: 32, y: 72 },
        { title: "Our North Star", date: "Forever Yours", note: "Through every storm, change of seasons, and adventure, you are my eternal guiding light.", x: 68, y: 76 }
      ],
      milestones: [
        {
          num: "01",
          icon: "✨",
          tag: "THE SPARK",
          title: "Where Our Story Began",
          date: "June 14, 2022",
          image: "/images/couple/couple-01.webp",
          desc: "One single glance that stopped time. A brief hello that quietly turned into the most meaningful connection of my entire life."
        },
        {
          num: "02",
          icon: "🌙",
          tag: "THE CONFESSION",
          title: "Falling in Love with Your Soul",
          date: "August 28, 2022",
          image: "/images/couple/couple-02.webp",
          desc: "Laughing so hard our ribs hurt, talking until 4 AM about childhood dreams and life philosophies. I realized I was falling completely."
        },
        {
          num: "03",
          icon: "🛡️",
          tag: "THE ANCHOR",
          title: "Weathering Every Storm Together",
          date: "February 12, 2023",
          image: "/images/couple/couple-03.webp",
          desc: "Life isn't always sunny, but standing shoulder-to-shoulder with you proved that we can conquer any challenge as a team."
        },
        {
          num: "04",
          icon: "📸",
          tag: "THE ADVENTURES",
          title: "A Thousand Unfiltered Memories",
          date: "October 05, 2023",
          image: "/images/couple/couple-04.webp",
          desc: "Spontaneous road trips, messy cooking experiments, late-night grocery runs. The ordinary world becomes pure magic with you."
        },
        {
          num: "05",
          icon: "💍",
          tag: "ETERNITY",
          title: "Today, Tomorrow & Across Lifetimes",
          date: "Forever & Always",
          image: "/images/couple/couple-08.webp",
          desc: "In a world of fleeting moments, choosing you is the easiest decision I'll ever make. My heart is, and will forever be, your home."
        }
      ]
    }
  },

  tree: {
    id: "tree",
    name: "Golden Hour Cinema",
    badge: "35mm Sunset Film 🎞️🌅",
    icon: "🎞️",
    description: "Anamorphic 35mm sunset film experience: warm amber/terracotta/cream palette, subtle film grain, letterbox reel opener, 3D parallax golden clouds & fireflies, dolly-zoom memory frames, and typewriter director's letter.",
    defaultTheme: {
      primary: "#B84A27",
      bgGradient: "linear-gradient(135deg, #FFF6EB 0%, #FCEAD6 55%, #D97736 100%)",
      accent: "#C59B5F"
    },
    defaultData: {
      recipientName: "My Love",
      senderName: "Cupid",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "ROMANTIC SCORE",
      audioSrc: "/audio/alfaaz.mp3",
      gateLabel: "tap to unwrap",
      eyebrow: "a little something, for you",
      hint: "pull & release",
      kEyebrow: "make a wish…",
      wLine1: "Happy",
      wLine2: "Birthday",
      kSub: "to someone worth celebrating",
      wEyebrow: "and… make it count",
      wHero: "Happy Birthday",
      wSub: "here’s to a year that blooms",
      loveHint: "✦ tap the blossoms ✦",
      loveNotes: [
        "You are the prettiest sight in my entire world 🌸",
        "Every moment with you feels like pure magic ✨",
        "Your smile is my absolute favourite thing in life 🥰",
        "I love you more than words can ever describe 💖",
        "Thank you for being my constant happy place 🫶",
        "Here's to a lifetime of love and unforgettable memories 🥂"
      ],
      scrapbookEyebrow: "a little scrapbook",
      scrapbookTitle: "Memory Lane",
      polaroids: [
        { image: "/images/couple/couple-01.webp", caption: "Our favourite sunset walk 🌅" },
        { image: "/images/couple/couple-02.webp", caption: "Always laughing with you 🫶" },
        { image: "/images/couple/couple-03.webp", caption: "Your breathtaking smile ✨" },
        { image: "/images/couple/couple-04.webp", caption: "Adventures of a lifetime 💫" },
        { image: "/images/couple/couple-08.webp", caption: "Forever my queen 👑" }
      ],
      reasons: [
        "The way your eyes light up whenever you laugh",
        "How you make every single day feel like home",
        "Your endless kindness and the purest heart",
        "How we can talk for hours about absolutely everything"
      ],
      shuffleCompliments: [
        "You make my entire universe brighter just by existing 🌟",
        "You are the definition of breathtaking beauty inside and out 💖",
        "I fall in love with you all over again every single day 🌸",
        "Your gentle touch calms any storm in my life 🕊️",
        "Nobody in the world could ever replace you 👑",
        "Your happiness is my highest priority forever and always ✨"
      ],
      letterText: "Dear you, Happy birthday! From the moment you walked into my life, you brought colors, laughter, and a warmth I never knew existed. Watching you grow, smile, and achieve your dreams is my greatest joy. Thank you for being my partner, my best friend, and my whole heart. Here is to celebrating you today and always. I love you endlessly. ♡"
    }
  },

  blossom: {
    id: "blossom",
    name: "Midnight Vinyl & Polaroid Reel",
    badge: "60s Vinyl Reel 💿✨",
    icon: "💿",
    description: "Snappy, beat-synced 60-second vertical story for WhatsApp & Instagram: interactive 3D spinning vinyl turntable synced to your track, secret PIN code, kinetic editorial titles, and 3D swipeable polaroid stack.",
    defaultTheme: {
      primary: "#E11D48",
      bgGradient: "radial-gradient(120% 90% at 50% 20%, #241033 0%, #12091d 65%, #07040d 100%)",
      accent: "#F472B6"
    },
    defaultData: {
      recipientName: "my gurll",
      senderName: "Yours",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "BLOSSOM LOVE",
      audioSrc: "/audio/alfaaz.mp3",
      // Scene 1: Touch the Blossom
      blossomPrompt: "Touch the blossom",
      // Scene 2: Passcode Keypad
      keypadTitle: "For you, my love",
      keypadSubtitle: "I love you",
      // Scene 3: Opening Note
      introHeading: "Hey Baby,",
      introLine1: "I know this isn't a normal birthday gift...",
      introLine2: "But I made this just for you.",
      // Scene 4: Flame button
      flamePrompt: "Touch the flame to light",
      // Scene 5: Pixel Cake
      cakeHeadline: "Happy Birthday, My Girl!",
      cakeSubtext: "Make a wish and tap the candles 🎂",
      // Scene 6: 3D Swipe Cards
      memoriesHeading: "BEAUTIFUL MEMORIES",
      memoriesSubtitle: "Swipe the cards ✨",
      cards: [
        { image: "/images/couple/couple-07.webp", caption: "Sweet moments with you" },
        { image: "/images/couple/couple-06.webp", caption: "Adventures in cold snow" },
        { image: "/images/couple/couple-03.webp", caption: "Campfire songs & warmth" },
        { image: "/images/couple/couple-02.webp", caption: "Painting our memories together" },
        { image: "/images/couple/couple-01.webp", caption: "Riding into the sunset" }
      ],
      // Scene 7: Hanging Lamp
      lampPrompt: "DRAG THE STRING DOWN TO PULL",
      // Scene 8: Letter Modal
      letterPrompt: "A Letter, Just For You",
      letterSubprompt: "Tap the envelope to unseal",
      letterModalTitle: "Happy Birthday ✨",
      letterModalSub: "Just for you ♡",
      letterBody: `Happiest birthday my gurll 🧚‍♀️ 🎂

I pray you achieve all your dreams, stay happy, and keep smiling the way you do...

because that smile is my favorite thing 🫶

Everyday is your day because you are the main character... and YOU KNOW IT 🥰

Let's share unlimited laughs, love, fights, and happiness 🧿 🫂

I love you forever and ever and ever

Thankyou for being my partner in every sense, happy 19th darlzzz 🧚‍♀️ 💋

I love you darlzzzz please be with mee chelloo 🥺 🤌`
    }
  },

  bloom_reveal: {
    id: "bloom_reveal",
    name: "Bloom Reveal Surprise",
    badge: "Bloom Reveal 🌸💜",
    icon: "🌸",
    description: "The viral flower-reveal romance template: Interactive 4-digit PIN gate, 88-flower spiral vortex curtain parting reveal, 10 Things I Love About You glass accordion, 10 Polaroid memories gallery, scroll-illuminated parchment love letter, Spotify top songs, and typewriter devotion finale.",
    defaultTheme: {
      primary: "#360f5a",
      bgGradient: "linear-gradient(180deg, #fbf7f5 0%, #edd9ed 100%)",
      accent: "#d4235c"
    },
    defaultData: {
      recipientName: "Beautiful",
      senderName: "Yours Forever",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      bloomPin: "0000",
      gateGreeting: "Hi, beautiful",
      gateSubtitle: "Enter the correct password to see your surprise :)",
      reasonsTitle: "10 things I love about you",
      reasonsList: [
        {
          title: "Your Virtual Good Morning Smiles",
          body: "Waking up to your sleepy face on our morning video calls instantly brightens my entire day. Even when we are miles apart, that sweet smile makes me feel like you are right beside me."
        },
        {
          title: "The Way You Laugh at My Bad Jokes",
          body: "I know my sense of humor can be terrible, but you always let out the most genuine, joyful laugh anyway. Hearing that sound over the phone is absolute music to my ears."
        },
        {
          title: "Your Unwavering Support",
          body: "Whenever I feel overwhelmed by a busy week, you always know exactly the right words to encourage me. Your belief in my dreams pushes me to be the best version of myself every single day."
        },
        {
          title: "Our Late-Night Movie Syncs",
          body: "There is nothing better than counting down from three so we can press play on a movie at the exact same time. Hearing you gasp or laugh at the same moments makes the distance between us completely disappear."
        },
        {
          title: "The Little Care Packages You Send",
          body: "Opening the mail to find my favorite snacks and a handwritten letter from you always brings tears to my eyes. It is a beautiful physical reminder of how deeply you love and care for me."
        },
        {
          title: "Your Passion for Your Hobbies",
          body: "Watching you light up while talking about your digital illustrations or new projects is incredibly inspiring. Your dedication to your creative pursuits is just one of the many reasons I fell for you."
        },
        {
          title: "The Way You Remember Small Details",
          body: "You always surprise me by bringing up a random passing comment I made weeks ago. It shows me how intently you listen and how much you genuinely value our conversations."
        },
        {
          title: "Your Sweet Voice Notes",
          body: "Sometimes I wake up to random voice recordings of you singing or just telling me about your day. I play them on repeat whenever I am missing you a little extra."
        },
        {
          title: "The Comfort of Your Advice",
          body: "You have an incredible ability to look at any problem I face with a calm and logical perspective. I can always rely on your quiet wisdom to help me navigate through stressful situations."
        },
        {
          title: "Dreaming About Our Future Together",
          body: "We spend hours talking about the day we finally close the gap and can share the same space permanently. Just the thought of building a life with you keeps me going through the toughest of times."
        }
      ],
      polaroids: [
        { title: "Sweet Beginning 🌸", image: "/images/couple/couple-01.webp", note: "Where our journey quietly began, full of tender smiles." },
        { title: "Pure Joy ✨", image: "/images/couple/couple-02.webp", note: "Sunlight and carefree laughs that stay with me forever." },
        { title: "Quiet Moments ☕", image: "/images/couple/couple-03.webp", note: "Just peaceful afternoons together lost in time." },
        { title: "Golden Hour 🌅", image: "/images/couple/couple-04.webp", note: "The warm sky that couldn't compare to your radiance." },
        { title: "Holding Hands 💫", image: "/images/couple/couple-05.webp", note: "Finding home in the gentle warmth of your hand." },
        { title: "Little Surprises 🎁", image: "/images/couple/couple-06.webp", note: "Every sweet memory we built step by step." },
        { title: "Endless Laughter 🫶", image: "/images/couple/couple-07.webp", note: "Unfiltered giggles that erase every worry." },
        { title: "Dreaming Big 🌙", image: "/images/couple/couple-08.webp", note: "Talking for hours under late night stars." },
        { title: "Always Beside You 🕊️", image: "/images/couple/couple-01.webp", note: "Through sunny days and stormy seasons." },
        { title: "Forever & Ever 👑", image: "/images/couple/couple-02.webp", note: "My whole heart belongs entirely to you." }
      ],
      letterTitle: "My Dearest,",
      letterText: "My Dearest, I am writing this because words sometimes catch in my throat when I look at you, overwhelmed by how much you mean to me. Please keep this little note as a token of my heart—a small reminder of a love that belongs entirely to you, even when we are apart. Lately, the distance between us feels a little heavier, and I find myself yearning for you in the quietest moments of the day. I miss the simple warmth of your hand in mine, the soft sound of your laughter, and the way the world just makes sense whenever you are near. You are my peace, my constant joy, and the brightest part of my life. No matter where we are or how long the days feel before I can hold you again, please never forget how deeply, truly, and completely you are loved. You have my whole heart, today and for all the days to come. Forever and always yours, With all my love",
      songsTitle: "Our Top Songs",
      spotifyTracks: [
        "6Qyc6fS4DsZjB2mRW9DsQs",
        "7sapKrjDij2fpDVj0GxP66",
        "3vsNteZn6E5qBSSBO78W7b",
        "1EzrEOXmMH3G43AXT1y7pA",
        "1JSTJqkT5qHq8MDJnJbRE1"
      ],
      endingQuote: "I love you, to the moon and back.",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "BLOOM REVEAL SURPRISE",
      audioSrc: "/audio/alfaaz.mp3"
    }
  },

  birthday: {
    id: "birthday",
    name: "Relationship-Adaptive Birthday Studio",
    badge: "7 Visual Worlds 🎂✨",
    icon: "🎂",
    description: "7 relationship-adaptive editorial worlds (Partner Atelier, Polaroid Scrapbook, Botanical Lilac, Espresso Film, Heirloom Linen, Buttercream Confetti, Ink & Parchment): signature tactile openers, Wish Cake / Keepsake Tree, Bloom accordion & scroll letter, Polaroid wall, cassette deck & finale release.",
    defaultTheme: {
      primary: "#E05A3F",
      bgGradient: "linear-gradient(135deg, #FAF6EE 0%, #FFF9F4 100%)",
      accent: "#2E5EAA"
    },
    defaultData: {
      relationship: "best-friend",
      recipientPersona: "best-friend",
      recipientName: "Alex",
      nickname: "Day One",
      senderName: "Maya",
      eventDate: getFutureIsoDate(14),
      enableCountdownLock: false,
      passcode: "",
      audioTitle: "Golden Birthday Acoustic",
      audioSubtitle: "BIRTHDAY MIXTAPE",
      audioSrc: "/audio/song.mp3",
      spotifyUrl: "https://open.spotify.com/",
      youtubeUrl: "https://www.youtube.com/",
      age: "",
      heroTitle: "Happy Birthday",
      heroSubtitle: "Thank you for turning ordinary days into legendary core memories.",
      polaroids: [
        { title: "Golden Hour 🌅", date: "Golden Hour", category: "Milestones", image: "/images/couple/couple-01.webp", note: "Chasing sunlit horizons and unforgettable evenings together." },
        { title: "Pure Joy 🫶", date: "Pure Joy", category: "Candid", image: "/images/couple/couple-02.webp", note: "The kind of laughter that makes time stand completely still." },
        { title: "Brightest Day ✨", date: "Brightest Day", category: "Portraits", image: "/images/couple/couple-03.webp", note: "A radiant spirit that brings warmth into every single room." },
        { title: "Adventures 💫", date: "Adventures", category: "Travel", image: "/images/couple/couple-04.webp", note: "Every journey feels lighter and brighter with you around." },
        { title: "Celebration 👑", date: "Celebration", category: "Special", image: "/images/couple/couple-08.webp", note: "Here is to another year of strength, grace, and big wins." }
      ]
    }
  },

  sorry: {
    id: "sorry",
    name: "Heartfelt Apology ('The Lighthouse')",
    badge: "A Sorry in Eight Lights 🕯️🌅",
    icon: "🕯️",
    description: "Cinematic storm-to-dawn apology: hold a lantern to calm the sea, read a letter that illuminates word by word, light a constellation of reasons, release promises as sky lanterns, flip hanging keepsakes, visit an optional storm jar, claim small reparations, and sign a peace treaty at dawn.",
    defaultTheme: {
      primary: "#C96B74",
      bgGradient: "linear-gradient(135deg, #040C14 0%, #0D2A38 58%, #3A2A24 100%)",
      accent: "#FFC37A"
    },
    defaultData: {
      recipientName: "My Dearest",
      senderName: "Sincerely Yours",
      creatorPhoto: "/images/couple/couple-02.webp",
      includeVentRoom: false,
      eventDate: "2026-11-22T00:00",
      enableCountdownLock: false,
      passcode: "0000",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "I'M SO SORRY",
      audioSrc: "/audio/alfaaz.mp3",
      heroTitle: "I Let the Storm Get Loud",
      heroSubtitle: "I'm not here to explain myself. I'm here to listen.",
      apologyMessage: "Dearest,\n\nI know I hurt you. Not in the way a storm hurts a house — slowly, loudly, and then all at once. I've replayed the moment more times than I can count, and every version ends the same way: you deserved softer, and I gave you louder.\n\nI'm not writing this to talk you out of being upset. I'm writing it because you were right to be. I should have listened before I defended, stayed before I left, and chosen you before I chose being right.\n\nSo this is me, putting the light back where you can see it. No excuses. No hurry. Just the truth: you matter to me more than my pride ever will.",
      reasonsToForgive: [
        "Because you have never once been too much — and I made you feel like you were.",
        "Because I would rather learn how to love you better than win an argument.",
        "Because your laughter is the sound my whole life is tuned to.",
        "Because you deserve someone who protects your peace, not someone who tests it."
      ],
      promises: [
        "I will ask what you need before I explain what I meant.",
        "I will take your hurt seriously, even when I do not understand it yet.",
        "I will come back and repair, not disappear until it feels easier.",
        "I will choose us on the days it costs me something."
      ],
      penances: [
        "Your favourite boba, delivered before you have to ask 🧋",
        "A full evening with no phone, no defence, no clock 💛",
        "The massage, the takeaway, and the film you pick 🎬",
        "One handwritten note for every day I made you feel small 📝"
      ],
      treatyClauses: [
        "Party A is declared right in all past, present, and future disputes. Party B will listen before he defends.",
        "Hurt will never be met with silence. We will come back to each other, even when it is hard.",
        "The hoodie, the jacket, and the last bite of dessert belong to Party A, without complaint.",
        "No going to sleep angry. We talk, we breathe, we repair. Cuddles are mandatory.",
        "This treaty does not require forgiveness today. It only promises that tomorrow will be gentler."
      ],
      polaroids: [
        { image: "/images/couple/couple-01.webp", caption: "That evening we stayed until the sky went quiet", note: "I remember thinking: whatever happens, I want to keep coming back to this person. I still do." },
        { image: "/images/couple/couple-02.webp", caption: "The laugh I can hear through a phone", note: "You make the world feel less heavy just by being in it. I am sorry I made yours heavier." },
        { image: "/images/couple/couple-03.webp", caption: "You, completely at peace", note: "This is the version of you I want to protect. I will do better by her." }
      ],
      coupons: [
        { icon: "🎟️", title: "One Free \"You Were Right\"", desc: "Win any future argument instantly. No rebuttal. No footnote." },
        { icon: "🍫", title: "Midnight Craving Pass", desc: "Redeemable 24/7 for chocolate, snacks, or a very late drive." },
        { icon: "🧸", title: "Unlimited Bear Hugs", desc: "Non-expiring. Long, tight, and absolutely no questions asked." },
        { icon: "👑", title: "Queen For A Day", desc: "Your every gentle wish becomes his command for twenty-four hours." }
      ]
    }
  },

  real_3d_museum: {
    id: "real_3d_museum",
    name: "Real 3D Museum",
    badge: "Custom Avatar Gallery 🏛️🎭",
    icon: "🏛️",
    description: "Walkable modern 3D art museum matching the iconic reference courtyard: customize your 3D avatar (Kai or Mira, height, skin, hair, eyes & full outfit), step past double oak doors into porcelain track-lit gallery wings, inspect photos, sit on benches & play up to 4 friends together.",
    defaultTheme: {
      primary: "#c5a059",
      bgGradient: "linear-gradient(155deg, #27231e 0%, #161513 55%, #0c0c0b 100%)",
      accent: "#eae2d6"
    },
    defaultData: {
      recipientName: "Emily",
      senderName: "Ayaan",
      eventDate: "2026-12-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "MUSEUM AMBIENCE & STRINGS",
      audioSrc: "/audio/alfaaz.mp3",
      museumTitle: "Real 3D Museum",
      museumSubtitle: "A Private Modern Exhibition",
      museumDedication: "Dedicated to the one who turns every shared photograph into timeless art. Walk freely through our rooms, sit by our film, and celebrate together.",
      establishmentDate: "2026 Collection",
      centerpieceTitle: "Our Masterpiece: You & Me",
      centerpieceImage: "/images/couple/couple-01.webp",
      centerpieceVideo: "/video/couple_memories.mp4",
      proposalQuestion: "Will you keep building memories with me forever?",
      proposalSubtitle: "Every room in this gallery holds a piece of our story.",
      photos: [
        { id: 1, image: "/images/couple/couple-01.webp", title: "The Golden Spark", date: "The Day We Met", desc: "Where every quiet moment became unforgettable." },
        { id: 2, image: "/images/couple/couple-02.webp", title: "Unstoppable Laughter", date: "Summer Afternoon", desc: "Inside jokes and sunlit evenings we never want to end." },
        { id: 3, image: "/images/couple/couple-03.webp", title: "Quiet Sanctuary", date: "Late Night", desc: "Talking about dreams under the warm city lights." },
        { id: 4, image: "/images/couple/couple-04.webp", title: "Timeless Grace", date: "An Unforgettable Evening", desc: "In any room full of people, my eyes always find you." },
        { id: 5, image: "/images/couple/couple-05.webp", title: "Open Road Horizon", date: "Weekend Drive", desc: "Singing at the top of our lungs with the windows rolled down." },
        { id: 6, image: "/images/couple/couple-08.webp", title: "Forever & Always", date: "Private Gallery", desc: "You are not just a chapter in my story — you are the whole museum." }
      ]
    }
  },

  our_museum: {
    id: "our_museum",
    name: "Our Museum (3D Interactive Gallery)",
    badge: "Virtual 3D Gallery 🏛️✨",
    icon: "🏛️",
    description: "Giftvera-inspired 3D virtual art museum: Stroll through sunlit marble & oak galleries, view your memories in spotlighted gold frames, read curatorial memory plaques, take a seat on the gallery bench, and experience the grand centerpiece cinema proposal with falling heart confetti.",
    defaultTheme: {
      primary: "#c5a059",
      bgGradient: "radial-gradient(120% 90% at 50% 10%, #1a1614 0%, #120e0d 50%, #090707 100%)",
      accent: "#f5e6ca"
    },
    defaultData: {
      recipientName: "My Beloved",
      senderName: "Yours Always",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      audioTitle: "Alfaaz - Hamza Malik & Zain Zohaib",
      audioSubtitle: "MUSEUM AMBIENCE & STRINGS",
      audioSrc: "/audio/alfaaz.mp3",
      museumTitle: "The Museum of Us",
      museumSubtitle: "A Lifetime of Curated Wonders",
      museumDedication: "Dedicated to the one who turned everyday moments into priceless works of art. Every hall in this museum is built from our smiles, our quiet midnight talks, and the love that holds my universe together.",
      establishmentDate: "Est. November 2026",
      centerpieceTitle: "The Masterpiece: You & Me",
      centerpieceImage: "/images/couple/couple-08.webp",
      centerpieceVideo: "/video/couple_memories.mp4",
      proposalQuestion: "Will you walk through every chapter of life with me?",
      proposalSubtitle: "Every single day with you is my greatest adventure. Will you be mine forever?",
      proposalYesBtn: "Yes, Forever & Always! 💍💖",
      proposalCelebrateTitle: "She Said Yes! 💍✨",
      proposalCelebrateMsg: "From this moment until eternity, my heart is completely yours. Welcome to our forever.",
      photos: [
        {
          id: 1,
          image: "/images/couple/couple-01.webp",
          title: "The Golden Spark",
          date: "The Day We Met",
          desc: "The exact moment our paths crossed. The light hit your eyes just right, and suddenly every ordinary thing became magical."
        },
        {
          id: 2,
          image: "/images/couple/couple-02.webp",
          title: "Unstoppable Laughter",
          date: "Summer Afternoon",
          desc: "Laughing until our stomachs ached over silly inside jokes that nobody else would ever understand."
        },
        {
          id: 3,
          image: "/images/couple/couple-03.webp",
          title: "Quiet Sanctuary",
          date: "Late Night Talks",
          desc: "Sitting under the city lights, talking about childhood dreams and future hopes until 3 AM."
        },
        {
          id: 4,
          image: "/images/couple/couple-04.webp",
          title: "Breathtaking Grace",
          date: "An Unforgettable Evening",
          desc: "In a room full of people, my eyes only ever search for you. You take my breath away every single day."
        },
        {
          id: 5,
          image: "/images/couple/couple-05.webp",
          title: "High Fashion & Adventure",
          date: "Our Roadtrip",
          desc: "Singing along at the top of our lungs with the windows rolled down. Anywhere with you is paradise."
        },
        {
          id: 6,
          image: "/images/couple/couple-06.webp",
          title: "Pure Confidence & Charm",
          date: "Unfiltered Magic",
          desc: "Fierce, brilliant, and hopelessly adorable. The way you light up any room you walk into is pure magic."
        },
        {
          id: 7,
          image: "/images/couple/couple-07.webp",
          title: "The Sweetest Soul",
          date: "Gentle Mornings",
          desc: "Your boundless kindness, the warm coffee mornings, and the endless gentleness you bring into this world."
        },
        {
          id: 8,
          image: "/images/couple/couple-08.webp",
          title: "My Eternal Muse",
          date: "Forever & Always",
          desc: "You are not just a chapter in my story — you are the entire book. My muse, my best friend, and my whole heart."
        }
      ]
    }
  },

  birthday_paigaam: {
    id: "birthday_paigaam",
    name: "Birthday Paigaam (Love Letter Scrapbook)",
    badge: "Paigaam Love Letter 💌🎂",
    icon: "💌",
    description: "Authentic Paigaam-style 7-stage celebration: Secret PIN Cameo unlock, playful bunny question with escaping NO button, wax-sealed unfolding love letter, nostalgic cassette voice note, retro turntable music box, flipbook polaroid memory scrapbook with love notes, and blowable cake candles with confetti & fireworks.",
    defaultTheme: {
      primary: "#C2185B",
      bgGradient: "radial-gradient(120% 88% at 50% 24%, #FFF4D6 0%, #F9C6D4 50%, #FFD9B8 100%)",
      accent: "#C2185B",
      blush: "#F9C6D4",
      cream: "#FFF4D6",
      peach: "#FFD9B8",
      lavender: "#D9C8F5"
    },
    defaultData: {
      recipientName: "Meher",
      senderName: "Rahul",
      eventDate: "2026-11-25T00:00",
      enableCountdownLock: false,
      passcode: "1234",
      passcodeHint: "Psst… it’s 1 2 3 4",
      cameoImage: "/paigaam/bp-share.jpg",
      questionPrompt: "I have a little surprise for you. Wanna see it?",
      noMessages: [
        "How dare you click NO!",
        "Excuse me?? Try that again 😤",
        "Wrong button, birthday star 🙄",
        "I’m telling everyone you said no 😭",
        "My heart just did a tiny crack 💔",
        "The YES button is getting lonely…",
        "Okay now you’re just being silly 🙈",
        "Fine. NO is officially out of order."
      ],
      letterTitle: "for Meher",
      letterSalutation: "Dear Meher,",
      letterText: "Happy birthday, my favourite human.\n\nI wanted to give you something you can open again and again — so I made you this little corner of the internet, full of us.\n\nThank you for the laughs that make my stomach hurt, the late-night talks, and for being exactly, wonderfully you. I hope this year is soft on you, and full of everything you wish for.\n\nNow keep going — there’s more.",
      letterSignoff: "Forever yours,",
      voiceTitle: "Press play, I have something to say",
      voiceSubtitle: "a voice note, just for you",
      voiceUrl: "/paigaam/bp-voice-demo.mp3",
      voiceLabel: "for Meher ♡ side A",
      audioSrc: "/audio/song.mp3",
      songTitle: "Happy Birthday Acoustic Wish",
      songArtist: "Celebration Studio",
      songUrl: "/audio/song.mp3",
      polaroids: [
        { image: "/images/couple/couple-02.webp", caption: "sunset ice-creams 🍦", note: "You stole a bite of mine and pretended you didn’t." },
        { image: "/images/couple/couple-03.webp", caption: "our cafe ☕", note: "Same table, same order, every single time." },
        { image: "/images/couple/couple-07.webp", caption: "rain walk ☔", note: "Best soggy shoes of my life." },
        { image: "/images/couple/couple-04.webp", caption: "the road trip!", note: "Singing at the top of our lungs off-key." },
        { image: "/images/couple/couple-01.webp", caption: "picnic day 🌸", note: "Sandwiches, sunshine, and your giggles." },
        { image: "/images/couple/couple-08.webp", caption: "movie night", note: "You fell asleep 10 minutes in. A record." }
      ],
      loveNotes: [
        "Your laugh (especially the snort)",
        "How you remember the tiny things",
        "Your terrible-but-perfect dance moves",
        "The way you make everyone feel at home",
        "Your 2am thoughts",
        "How brave you are, even when you’re scared"
      ],
      reasonsList: [
        "You make ordinary days feel like little adventures.",
        "You are kind even when nobody is watching.",
        "You turn my bad days around without even trying.",
        "You are the first person I want to tell everything.",
        "The world is softer with you in it."
      ],
      finaleTitle: "Happy Birthday, Meher!",
      finaleLine: "Here’s to you — today, and every day after.",
      cakeHint: "Make a wish… then tap the candles to blow them out 🕯️",
      thankYouText: "I just opened my birthday surprise 🥹💕 Thank you, Rahul!"
    }
  },

  wedding_invite: {
    id: "wedding_invite",
    name: "Royal Wedding Invitation",
    badge: "Royal Wedding 🏰💍",
    icon: "💍",
    description: "The luxury Indian wedding card (ShubhWeds): Carved sage doors video opener, Sunehra royal shehnai score, sacred Ganesh Shloka, interactive scratch-to-reveal Save the Date, multi-event ceremony itinerary (Haldi, Mehendi, Sangeet, Vivah), live countdown clock, romantic portraits gallery, interactive RSVP, and blessing butterflies.",
    defaultTheme: {
      primary: "#a8485e",
      bgGradient: "linear-gradient(180deg, #fbf7f0 0%, #f5eee2 100%)",
      accent: "#a98450"
    },
    defaultData: {
      recipientName: "You & Your Beloved",
      senderName: "Kapoor & Shah Families",
      groomName: "You",
      groomParents: "S/O Shri Rajiv Kapoor & Smt. Meera Kapoor",
      brideName: "Your Beloved",
      brideParents: "D/O Shri Arvind Shah & Smt. Kavita Shah",
      familiesLine: "the Kapoor and Shah families",
      hashtag: "#YouAndYourBeloved",
      
      eventDate: "2027-02-21T19:00",
      weddingDateDisplay: "Sunday, 21st February 2027",
      ceremonyTitle: "Shubh Vivah",
      venueName: "The Oberoi Udaivilas",
      venueCity: "Udaipur, Rajasthan",
      venueAddress: "Haridas Ji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001",
      mapUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
      
      invocation: "॥ श्री गणेशाय नमः ॥",
      shlokaLine1: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।",
      shlokaLine2: "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      blessingIntro: "With the blessings of Lord Ganesha",
      invitationKicker: "we request the honour of your presence at the wedding celebration of",
      
      saveDateDay: "Sunday",
      saveDateNum: "21",
      saveDateMonth: "February",
      saveDateYear: "2027",
      
      audioTitle: "Alfaaz - Royal Wedding Score",
      audioSubtitle: "ROYAL WEDDING SCORE",
      audioSrc: "/audio/alfaaz.mp3",
      introVideoSrc: "https://media.shubhweds.in/template-6/template-6-intro-preview.mp4",
      introPoster: "https://media.shubhweds.in/template-6/intro-poster.webp",
      introEnd: "https://media.shubhweds.in/template-6/intro-end.webp",
      
      functions: [
        {
          id: "haldi",
          name: "Haldi",
          subtitle: "Mangal Snanam",
          time: "10:00 AM - 1:00 PM",
          date: "Friday, 19th February 2027",
          venueName: "Poolside Courtyard",
          venueAddress: "The Palace Lawns, Udaipur",
          mapUrl: "https://maps.google.com/?q=The+Palace+Lawns+Udaipur",
          dressCode: "Shades of Yellow",
          accent: "#E8B85C",
          image: "https://media.shubhweds.in/template-6/function-haldi.webp"
        },
        {
          id: "mehendi",
          name: "Mehendi",
          subtitle: "Henna & Melodies",
          time: "4:00 PM - 8:00 PM",
          date: "Friday, 19th February 2027",
          venueName: "Garden Terrace",
          venueAddress: "The Palace Lawns, Udaipur",
          mapUrl: "https://maps.google.com/?q=The+Palace+Lawns+Udaipur",
          dressCode: "Greens & Pastels",
          accent: "#9DAA80",
          image: "https://media.shubhweds.in/template-6/function-mehendi.webp"
        },
        {
          id: "sangeet",
          name: "Sangeet",
          subtitle: "Music, Dance & Celebration",
          time: "7:30 PM - 11:30 PM",
          date: "Saturday, 20th February 2027",
          venueName: "Grand Ballroom",
          venueAddress: "The Palace Lawns, Udaipur",
          mapUrl: "https://maps.google.com/?q=The+Palace+Lawns+Udaipur",
          dressCode: "Indo-Western Glam",
          accent: "#C78A9A",
          image: "https://media.shubhweds.in/template-6/function-sangeet.webp"
        },
        {
          id: "wedding",
          name: "Wedding",
          subtitle: "Shubh Vivah",
          time: "7:00 PM Onwards",
          date: "Sunday, 21st February 2027",
          venueName: "The Palace Lawns",
          venueAddress: "Udaipur, Rajasthan",
          mapUrl: "https://maps.google.com/?q=The+Palace+Lawns+Udaipur",
          dressCode: "Traditional Ethnic",
          accent: "#A8485E",
          image: "https://media.shubhweds.in/template-6/function-wedding.webp"
        }
      ],
      
      gallery: [
        {
          src: "/images/couple/couple-01.webp",
          caption: "Where our journey began",
          note: "A serendipitous meeting that turned into a lifetime promise."
        },
        {
          src: "/images/couple/couple-02.webp",
          caption: "Hand in hand towards forever",
          note: "Through every sunset, laughter, and adventure."
        },
        {
          src: "/images/couple/couple-03.webp",
          caption: "Our little world of joy",
          note: "Every moment with you feels like home."
        },
        {
          src: "/images/couple/couple-08.webp",
          caption: "Forever begins here",
          note: "Looking ahead to a lifetime of love and togetherness."
        }
      ],
      
      rsvpDeadline: "Kindly reply by 10 January 2027",
      thanksMessage: "for your love and blessings. Our celebration will not be complete without you.",
      blessings: [
        "May you keep choosing each other, every single day.",
        "Wishing you a lifetime of laughter, harmony and long talks.",
        "May your home always bloom with peace and prosperity.",
        "Two souls, two families, one eternal love story.",
        "May every tomorrow be sweeter than today.",
        "Here's to a blessed lifetime of joy, laughter and togetherness.",
        "May Lord Ganesha shower your union with unending happiness.",
        "Blessings, divine light and boundless love to you both."
      ]
    }
  },
  nikah_invite: {
    id: "nikah_invite",
    name: "Royal Nikah Invitation",
    badge: "Royal Nikah 🌙🕌",
    icon: "🌙",
    description: "Luxury Islamic & Mughal wedding invitation: 3D carved emerald-and-gold Mashrabiya doors opener, Bismillah & Surah Ar-Rum calligraphy arch, interactive 8-point star scratch-to-reveal date, Dholki/Mehndi/Nikah/Walima itinerary, live countdown, arched portrait album, RSVP, and glowing Dua lanterns.",
    defaultTheme: {
      primary: "#0f3327",
      bgGradient: "linear-gradient(180deg, #0e3024 0%, #f6ede0 100%)",
      accent: "#c89b3c"
    },
    defaultData: {
      recipientName: "You & Your Beloved",
      senderName: "Siddiqui & Qureshi Families",
      groomName: "You",
      groomParents: "S/O Janab Tariq Siddiqui & Mohtarma Farida Begum",
      brideName: "Your Beloved",
      brideParents: "D/O Janab Imran Qureshi & Mohtarma Sabiha Begum",
      familiesLine: "the Siddiqui and Qureshi families",
      hashtag: "#NikahMubarak",

      eventDate: "2027-02-21T19:00",
      weddingDateDisplay: "Sunday, 21st February 2027",
      ceremonyTitle: "Aqd-e-Nikah",
      venueName: "Taj Falaknuma Palace",
      venueCity: "Hyderabad, Telangana",
      venueAddress: "Engine Bowli, Falaknuma, Hyderabad, Telangana 500053",
      mapUrl: "https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad",

      invocation: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      shlokaLine1: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا",
      shlokaLine2: "لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
      blessingIntro: "“And He placed between you affection and mercy.” — Surah Ar-Rum (30:21)",
      invitationKicker: "In the name of Allah, the Most Gracious, the Most Merciful, we request your presence and duas at the Nikah of",

      saveDateDay: "Sunday",
      saveDateNum: "21",
      saveDateMonth: "February",
      saveDateYear: "2027",

      audioTitle: "Alfaaz - Sufi Acoustic Score",
      audioSubtitle: "ROYAL NIKAH SCORE",
      audioSrc: "/audio/alfaaz.mp3",

      functions: [
        {
          id: "dholki",
          name: "Dholki & Manjha",
          subtitle: "Saffron, Songs & Warm Blessings",
          weekday: "Friday",
          time: "4:00 PM - 8:00 PM",
          date: "19 February 2027",
          venueName: "Noor Mahal Courtyard",
          venueAddress: "Falaknuma Lawns, Hyderabad",
          mapUrl: "https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad",
          dressCode: "Saffron Yellow & Ivory",
          accent: "#d99b26",
          image: ""
        },
        {
          id: "mehndi",
          name: "Rasm-e-Heena",
          subtitle: "Henna, Chai & Sufi Melodies",
          weekday: "Saturday",
          time: "6:30 PM - 10:30 PM",
          date: "20 February 2027",
          venueName: "Chahar Bagh Terrace",
          venueAddress: "Falaknuma Lawns, Hyderabad",
          mapUrl: "https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad",
          dressCode: "Emerald Green & Antique Gold",
          accent: "#1f5a46",
          image: ""
        },
        {
          id: "nikah",
          name: "Aqd-e-Nikah",
          subtitle: "The Sacred Covenant & Khutbah",
          weekday: "Sunday",
          time: "6:00 PM Sharp (After Maghrib)",
          date: "21 February 2027",
          venueName: "Grand Marble Darbar",
          venueAddress: "Taj Falaknuma Palace, Hyderabad",
          mapUrl: "https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad",
          dressCode: "Traditional Royal Sherwani & Gharara",
          accent: "#8c3b4a",
          image: ""
        },
        {
          id: "walima",
          name: "Walima Reception",
          subtitle: "Grand Feast & Family Blessings",
          weekday: "Monday",
          time: "7:30 PM Onwards",
          date: "22 February 2027",
          venueName: "Nizam Durbar Hall",
          venueAddress: "Taj Falaknuma Palace, Hyderabad",
          mapUrl: "https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad",
          dressCode: "Midnight Sapphire & Gold",
          accent: "#172b42",
          image: ""
        }
      ],

      gallery: [
        {
          src: "/images/couple/couple-01.webp",
          caption: "Written in Allah’s finest plan",
          note: "A prayer answered with serenity and grace."
        },
        {
          src: "/images/couple/couple-02.webp",
          caption: "Two souls, one shared Dua",
          note: "Walking together in faith, kindness, and gratitude."
        },
        {
          src: "/images/couple/couple-03.webp",
          caption: "Grace, warmth, and serenity",
          note: "Moments framed by timeless light."
        },
        {
          src: "/images/couple/couple-08.webp",
          caption: "Insha’Allah, forever begins here",
          note: "Looking ahead to a lifetime of barakah."
        }
      ],

      rsvpDeadline: "Kindly respond by 10 January 2027",
      thanksMessage: "for honouring our union with your presence and heartfelt duas. May Allah bless your homes with abundant peace and joy.",
      blessings: [
        "Barakallahu lakuma wa baraka ’alaykuma wa jama’a baynakuma fi khayr.",
        "May Allah grant your home Sakina (tranquility), Mawaddah (love), and Rahmah (mercy).",
        "May your bond grow deeper in faith, kindness, and gratitude every day.",
        "May every sunrise bring barakah and peace to your new life together.",
        "Two hearts united for the sake of Allah, forever blessed, Ameen."
      ]
    }
  },
  nikah_envelope: {
    id: "nikah_envelope",
    name: "Royal Envelope Nikah",
    badge: "Wax-Seal Nikah ✉️🌙",
    icon: "✉️",
    description: "Deep-navy wax-sealed envelope Nikah invitation: interactive 3D flap opening, chandelier & sunlit florals, Bismillah calligraphy, live countdown, Google Maps venue card, Add to Calendar (.ICS/Google/Outlook), navy arch ceremony itinerary, and original soundtrack.",
    defaultTheme: {
      primary: "#172a55",
      bgGradient: "linear-gradient(180deg, #10204a 0%, #f5e9d8 100%)",
      accent: "#c9b078"
    },
    defaultData: {
      recipientName: "Wife & Husband",
      senderName: "With the blessings of our families",
      wifeName: "Wife",
      wifeParents: "D/o Wife's Parents",
      husbandName: "Husband",
      husbandParents: "S/o Husband's Parents",
      brideName: "Wife",
      brideParents: "D/o Wife's Parents",
      groomName: "Husband",
      groomParents: "S/o Husband's Parents",

      eventDate: "2027-02-21T12:00",
      saveDateDay: "Sunday",
      saveDateNum: "21",
      saveDateMonth: "February",
      saveDateYear: "2027",
      weddingDateDisplay: "Sunday, 21 February 2027",
      weddingDayHeading: "Sunday, 21st February 2027",

      venueName: "Adyar Gardens",
      venueCity: "Mangaluru, Karnataka",
      venueShortLine: "Adyar Gardens, Mangaluru",
      mapUrl: "https://www.google.com/maps/dir/?api=1&destination=Adyar+Gardens+Mangaluru+Karnataka",

      invocation: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
      bismillahTranslation: "In the name of Allah, the Most Gracious, the Most Merciful",
      invitationKicker: "Joyfully invite you\nto their wedding",
      duaArabic: "بَارَكَ ٱللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
      duaTranslation: "May Allah bless you both, shower His blessings upon you, and unite you in goodness.",
      closingKicker: "With the blessings of Allah",

      audioTitle: "Royal Nikah Envelope Score",
      audioSubtitle: "ORIGINAL SOUNDTRACK",
      audioSrc: "/audio/royal_envelope_bgm.mp3",

      events: [
        {
          kicker: "The Ceremony",
          title: "Nikah",
          description: "Join us as {{COUPLE}} begin their life together, in the presence of family and friends and with the blessings of Allah.",
          location: "Adyar Gardens, Mangaluru"
        },
        {
          kicker: "Followed by",
          title: "Wedding Lunch",
          description: "Please stay and share a warm, festive lunch with us after the Nikah as we celebrate together.",
          location: "Adyar Gardens, Mangaluru"
        },
        {
          kicker: "Your Presence",
          title: "Blessings & Duas",
          description: "Your presence and heartfelt duas are the most precious gift we could ask for.",
          location: ""
        }
      ]
    }
  },
  kitten_wish: {
    id: "kitten_wish",
    name: "Kitten Wish",
    badge: "3D Plush Kitten 🐱💌",
    icon: "🐱💌",
    description: "An adorable 3D plush kitten walks in carrying an airmail letter, asks your custom question, reacts with tears if they say no, and celebrates with confetti when they say yes!",
    defaultTheme: {
      primary: "#f43f5e",
      bgGradient: "radial-gradient(circle at 50% 38%, #fff7f0 0%, #ffe6d4 54%, #ffd0b5 100%)",
      accent: "#fb923c"
    },
    defaultData: {
      mode: "wish",
      bgTheme: "peach",
      recipientName: "Lily",
      senderName: "Ethan",
      letterTitle: "A little note before I ask you something",
      letterText: "Lily, I have been trying to find the right moment for weeks, so I asked a very small, very serious kitten to help me.\n\nYou make ordinary days feel like a good song on repeat. I laugh more since I met you, I notice the sky more, and I catch myself smiling at my phone like an idiot.\n\nSo here is the thing I have been too nervous to say out loud.",
      signOff: "With love",
      question: "Will you go on a date with me?",
      yesSubtitle: "Saturday at seven. I am already smiling.",
      audioSrc: "/audio/blossom_song.mp3"
    }
  },
  kitten_sorry: {
    id: "kitten_sorry",
    name: "Comedy Sorry Kitten",
    badge: "Peach 3D Apology 🐱🍑",
    icon: "🐱🥺",
    description: "Warm peach 3D plush kitten apology: delivers an emergency comedy petition to stop being mad at you, cries 4K HD tears if she clicks 'Still mad', and wins her back with confetti & a treat coupon!",
    defaultTheme: {
      primary: "#fb7185",
      bgGradient: "radial-gradient(circle at 50% 38%, #fff7f0 0%, #ffe6d4 54%, #ffd0b5 100%)",
      accent: "#fb923c"
    },
    defaultData: {
      mode: "sorry",
      bgTheme: "peach",
      recipientName: "Cutie",
      senderName: "Your Certified Idiot",
      letterTitle: "Official Petition to Stop Being Mad at Me",
      letterText: "Cutie, I sent this very small, very dramatic kitten because I messed up and my brain clearly went on vacation without telling me.\n\nExhibit A: I am 100% an idiot. Exhibit B: Nobody else will share their fries with you AND still look at you like you're literal magic.\n\nSo please accept this tiny kitten, my formal apology, and let me make you fall for me all over again.",
      signOff: "Forever sorry (and yours)",
      question: "Do you forgive me & let me make you fall for me again?",
      yesBtnLabel: "Fine, forgiven 💖",
      noBtnLabel: "Still mad 😤",
      yesSubtitle: "Case closed! Preparing unlimited hugs, snacks, and making you fall for me all over again.",
      couponText: "🎟️ REDEEM: 1 Free Hug + Your Favorite Treat (No Expiry)",
      audioSrc: "/audio/alfaaz.mp3"
    }
  },
  ever_tide: {
    id: "ever_tide",
    name: "Ever Tide Island",
    badge: "3D Sunset Multiplayer 🌅✈️",
    icon: "🌅✈️",
    description: "Explore a photoreal Three.js sunset beach cove together in real-time multiplayer: walk the sculpted dunes and wooden pier, inspect seaside memory easels, release sky lanterns, fly a custom airplane banner, sit by the sunset cinema, and propose under the floral gazebo.",
    defaultTheme: {
      primary: "#f43f5e",
      bgGradient: "linear-gradient(135deg, #3b2458 0%, #d86c70 50%, #ffd480 100%)",
      accent: "#fb923c"
    },
    defaultData: {
      recipientName: "Sophie",
      senderName: "Daniel",
      islandTitle: "Ever Tide Island",
      islandSubtitle: "A Private Sunset Cove Built For Us",
      planeMessage: "Sophie, will you marry me? ~ Daniel",
      sandSender: "Daniel",
      sandRecipient: "Sophie",
      couplePhoto: "/images/couple/couple-01.webp",
      centerpieceTitle: "Our Sunset Horizon",
      centerpieceVideo: "/video/couple_memories.mp4",
      proposalQuestion: "Will you walk every shoreline of life with me?",
      proposalSubtitle: "From golden sunsets to starlit tides, every wave brings me closer to you.",
      proposalYesBtn: "Yes, Forever & Always! 💍💖",
      proposalCelebrateTitle: "She Said YES! 💍🌅",
      proposalCelebrateMsg: "Under the golden horizon and drifting lanterns, our forever begins.",
      audioTitle: "Ever Tide Sunset",
      audioSubtitle: "ISLAND SERENADE",
      audioSrc: "/audio/alfaaz.mp3",
      photos: [
        { id: 1, image: "/images/couple/couple-01.webp", title: "Golden Horizon", date: "First Sunset", desc: "Standing by the tide watching the sky catch fire while talking for hours." },
        { id: 2, image: "/images/couple/couple-02.webp", title: "Salt Air & Laughter", date: "Coastal Drive", desc: "Windows rolled down, ocean breeze in your hair, and laughter that never fades." },
        { id: 3, image: "/images/couple/couple-03.webp", title: "Lantern Twilight", date: "Midnight Cove", desc: "Quiet whispers beside the shoreline bonfire under the emerging stars." },
        { id: 4, image: "/images/couple/couple-04.webp", title: "Breathtaking Grace", date: "Golden Hour", desc: "Even the brightest sunset fades beside the warmth of your smile." },
        { id: 5, image: "/images/couple/couple-05.webp", title: "Island Footprints", date: "Our Escape", desc: "Two sets of footprints side by side along the wet shore." },
        { id: 6, image: "/images/couple/couple-08.webp", title: "My Forever Tide", date: "Always & Forever", desc: "Like the ocean and the shore, my heart always returns to you." }
      ]
    }
  },
  kintsugi_apology: {
    id: "kintsugi_apology",
    name: "After the Rain · Kintsugi",
    badge: "5-Act 3D Apology 🌧️✨",
    icon: "🌧️✨",
    description: "An intimate, emotionally restrained 5-Act WebGL apology journey: midnight rain, Kintsugi gold-veined 3D heart repair, distraction-free letter, interactive promise cards, and a respectful no-pressure closing.",
    defaultTheme: {
      primary: "#e5b87a",
      bgGradient: "linear-gradient(160deg, #0a0f1a 0%, #151e2e 55%, #3a2628 100%)",
      accent: "#d99b9b"
    },
    defaultData: {
      recipientName: "Maya",
      senderName: "Alex",
      openingHook: "I messed up, and you deserve more than a quick text.",
      acknowledgmentLines: [
        "I let my pride speak louder than my care for you, and that was unfair.",
        "You deserved patience, honesty, and to feel genuinely heard.",
        "I am not here to make excuses — only to own the hurt I caused."
      ],
      letterBody: "I've been sitting with the quiet since we last spoke, replaying how I handled things and wishing I had paused before speaking.\n\nYou mean far too much to me to leave things heavy between us. Even when I fall short, my care for you has never wavered.\n\nI don't expect an instant fix. I just wanted to put my heart somewhere calm, with no pressure and no noise — only the truth of how sorry I am.",
      promises: [
        {
          title: "Listen Before Reacting",
          detail: "When things feel tense, I will pause, breathe, and truly hear your side first."
        },
        {
          title: "Own My Mistakes Early",
          detail: "No defensiveness or silence — I will take responsibility the moment I slip up."
        },
        {
          title: "Protect Your Peace",
          detail: "Your feelings matter more than winning an argument. I will guard our calm."
        },
        {
          title: "Show Up Consistently",
          detail: "Not just in grand apologies, but in the small, everyday ways you deserve."
        }
      ],
      optionalPhotos: [],
      replyLink: "",
      whatsappNumber: "",
      accentMood: "Midnight Rain",
      audioSrc: "/audio/alfaaz.mp3"
    }
  },

  "paigaam-bloom-birthday": {
    id: "paigaam-bloom-birthday",
    name: "Paigaam Bloom · 3D Realistic Romance Birthday",
    badge: "12-Act 3D Romance",
    icon: "🌹",
    description: "Twelve continuous Three.js PBR acts — rose-gold passcode locket, 28-petal damask rose bloom, Cupid's bow & arrow, starfield milestones, cotton-paper Paigaam letter, 3D Polaroid orbit, moonlight firefly bridge, sky lanterns, birthday cake blowout, and sealed devotion treaty.",
    defaultTheme: {
      primary: "#d96b86",
      bgGradient: "linear-gradient(155deg, #2d0c19 0%, #5e1529 52%, #190915 100%)",
      accent: "#e7c891"
    },
    defaultData: {
      recipientName: "My Love",
      senderName: "Always Yours",
      passcode: "1402",
      heroTitle: "Happy Birthday, My Love",
      audioSrc: "/audio/blossom_song.mp3",
      letterText: "",
      reasons: [
        "The effortless warmth you bring into every ordinary room the second you smile.",
        "How your laughter turns heavy days into stories we never want to stop retelling.",
        "Your quiet courage, kindness, and the gentle way you remember every small detail.",
        "The unmistakable feeling of coming home whenever my hand finds yours."
      ],
      milestones: [
        { star: "Polaris - First Spark", note: "The exact evening everything shifted from ordinary conversation into quiet magic." },
        { star: "Lyra - Shared Laughter", note: "Hours lost talking under late lights when neither of us wanted the night to end." },
        { star: "Vega - Unspoken Trust", note: "Knowing we can sit in comfortable silence and still understand everything." },
        { star: "Altair - Every Season", note: "Standing side by side through calm mornings, storms, and every milestone since." },
        { star: "Sirius - Today and Beyond", note: "Celebrating your birthday tonight and every chapter waiting ahead of us." }
      ],
      promises: [
        "Always listen closely to your unspoken thoughts.",
        "Protect your peace and celebrate your smallest victories.",
        "Never stop courting you with little surprises and handwritten notes.",
        "Walk beside you through every birthday season to come."
      ],
      polaroids: [
        { image: "/images/couple/couple-01.webp", caption: "Golden Hour Smile", note: "Margin note 01: still my favorite view in the world." },
        { image: "/images/couple/couple-02.webp", caption: "Late Evening Walk", note: "Margin note 02: where time slowed down for us." },
        { image: "/images/couple/couple-03.webp", caption: "Candlelight Toast", note: "Margin note 03: wishing every year feels this bright." },
        { image: "/images/couple/couple-07.webp", caption: "Quiet Morning Coffee", note: "Margin note 04: proof that ordinary days with you shine." }
      ]
    }
  },

  handmade_birthday: {
    id: "handmade_birthday",
    name: "Handmade Birthday Scrapbook",
    badge: "9-Step Scrapbook 🎀",
    icon: "🎀",
    description: "Blush-cream handmade scrapbook birthday gift: sealed envelope opener, 3D gift box unboxing, taped hero & scrollable Polaroid rail, 6 flip-card reasons I love you, interactive 3-candle cake blowout, cosmic wish orb, 5-heart catcher mini-game, wax-sealed final letter, and midnight starry finale.",
    defaultTheme: {
      primary: "#ee7ba3",
      bgGradient: "linear-gradient(155deg, #fff6fa 0%, #f4ecff 52%, #fff0e2 100%)",
      accent: "#a67cd9"
    },
    defaultData: {
      recipientName: "Aarav",
      senderName: "Riya",
      heroSubtitle: "today is all about you",
      heroCaption: "my favourite person",
      heroImage: "/images/showcase/party-toast.webp",
      letterText: "Hey {{NAME}}...\n\nI hope today reminds you of just how special you are.\n\nYou deserve all the happiness, love, laughter and beautiful moments in the world.\n\nHappy Birthday!",
      finalLetter: "Dear {{NAME}},\n\nI don't know if words can ever explain how special you are, but I hope this little page reminds you of it.\n\nThank you for being you.\n\nKeep smiling.\nKeep shining.\nAnd never forget how loved you are.\n\nHappy Birthday, {{NAME}}.",
      finaleNote: "may this year be gentle, bright and full of you",
      favoriteThings: [
        "Your smile",
        "Your kindness",
        "Your random talks",
        "The way you make everyone happy",
        "The little things you do",
        "Your energy"
      ],
      polaroids: [
        { image: "/images/showcase/celebration-gift.webp", caption: "best day ever" },
        { image: "/images/showcase/couple-memories.webp", caption: "always laughing" },
        { image: "/images/couple/couple-07.webp", caption: "that smile of yours" },
        { image: "/images/couple/couple-06.webp", caption: "pure joy" },
        { image: "/images/couple/couple-03.webp", caption: "my favourite human" },
        { image: "/images/couple/couple-02.webp", caption: "more adventures soon" }
      ],
      audioSrc: "/audio/song.mp3"
    }
  },

  chai_sorry: {
    id: "chai_sorry",
    name: "Chai & Seal Sorry",
    badge: "Interactive Maafi ☕💌",
    icon: "☕🥺",
    description: "5-step interactive Hinglish apology: crack the kraft wax seal, rate the gussa level, melt the Gussa-meter with 4 flip treats, lift the steaming chai cup to reveal a typed secret note, dodge the 'Nahi' button, and unlock an official Maafi Certificate.",
    defaultTheme: {
      primary: "#D9627A",
      bgGradient: "linear-gradient(155deg, #FBF6EE 0%, #F7D7DC 52%, #F1E2CB 100%)",
      accent: "#C2405C"
    },
    defaultData: {
      recipientName: "Jaan",
      senderName: "Babu",
      senderRole: "b",
      forLine: "{{RECIPIENT}} ke liye",
      heroTitle: "Kuch *aaya* hai",
      heroSubtitle: "{{SENDER}} ne bheja hai. Seal todo aur dekho.",
      envelopeSealText: "sorry 🥺",
      tapHintText: "👆 Seal pe tap karo",
      screen2Title: "Sach batao, kitna *gussa* ho?",
      angerChoices: [
        { emoji: "😤", label: "Bahut zyada", gussa: 100, reply: "Uff 😬 Mission mushkil hai, par chalo." },
        { emoji: "😒", label: "Thoda sa", gussa: 70, reply: "Thoda sa? Ye to ho jayega 😌" },
        { emoji: "🙈", label: "Bas acting kar rahe hain", gussa: 40, reply: "Pata tha 🙈 Phir bhi manana banta hai." }
      ],
      screen3Title: "Manao *mission*",
      screen3Lead: "{{SENDER}} ne manane ke liye ye bheja hai. Ek ek kholo.",
      meterLabel: "Gussa-meter",
      gifts: [
        { label: "Dairy Milk", reply: "Chocolate! Thoda pighle 😌", image: "/images/chai-sorry/choco.webp" },
        { label: "Golgappe", reply: "Golgappe 🤤 Ab to haso", image: "/images/chai-sorry/golgappe.webp" },
        { label: "Sorry wala gaana", reply: "Besura hai, par dil se 🎶", image: "/images/chai-sorry/song.webp" },
        { label: "Ice cream", reply: "Ice cream… game over 🍦", image: "/images/chai-sorry/icecream.webp" }
      ],
      screen4Title: "Ek cheez *aur*…",
      cupLead: "Chai ka cup utha ke dekho ☕",
      cupRevealedLead: "Kuch likha hai… 👀",
      cupNoteTeaser: "psst… 💌",
      apologyMessage: "Sorry. Tumhe hurt karna kabhi intention nahi tha, bas sab pehle jaisa ho jaye.",
      nextButtonText: "Aage chalo →",
      screen5Title: "To… *maaf* kiya?",
      askLead: "{{SENDER}} ko jawab ka intezaar hai 🥺",
      yesBtnLabel: "Haan 🤍",
      noTexts: ["Nahi 😤", "Pakka? 🥺", "Dil toot gaya 💔", "Achha theek hai, haan 🙈"],
      sadLeads: ["{{SENDER}} ka mood off 🥺", "{{SENDER}} aur udaas 😢", "Ab aansu aane wale hain 😭"],
      certBadge: "Maafi certificate",
      certTitle: "{{SENDER}} ko *maaf* kiya gaya",
      certSubtitle: "…is baar 😌 Agli baar double chocolate lagegi.",
      certStamp: "MAAF ✓",
      replyBtnLabel: "Reply bhejo",
      ownBtnLabel: "Apna banao",
      footerText: "Made with love · {{SENDER}} & {{RECIPIENT}}",
      whatsappNumber: "",
      replyLink: "",
      polaroids: [],
      audioSrc: ""
    }
  }
};

// Aliases for seamless routing and backward compatibility
TEMPLATES['chai-sorry'] = TEMPLATES.chai_sorry;
TEMPLATES.maafi_chai = TEMPLATES.chai_sorry;
TEMPLATES.sorry_chai = TEMPLATES.chai_sorry;
TEMPLATES['handmade-birthday'] = TEMPLATES.handmade_birthday;
TEMPLATES.wedding = TEMPLATES.wedding_invite;
TEMPLATES.shubh_weds = TEMPLATES.wedding_invite;
TEMPLATES.nikah = TEMPLATES.nikah_invite;
TEMPLATES.royal_nikah = TEMPLATES.nikah_invite;
TEMPLATES['nikah-envelope'] = TEMPLATES.nikah_envelope;
TEMPLATES.navy_nikah = TEMPLATES.nikah_envelope;
TEMPLATES.paigaam = TEMPLATES.birthday_paigaam;
TEMPLATES['real-3d-museum'] = TEMPLATES.real_3d_museum;

