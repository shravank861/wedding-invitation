/* Wedding invitation — edit this file, then redeploy.
   Netlify: drag this folder onto https://app.netlify.com/drop
   Replies collect under Netlify → Forms → "rsvp".
   A guest link can greet them by name: ?to=Sharma%20family
   Leave whatsapp empty to hide the WhatsApp button. */

window.INVITE = {
  meta: {
    title: "Aarav & Ananya | Wedding Invitation",
    description:
      "Aarav and Ananya request the honour of your presence at their wedding celebrations on Sunday, 21 February 2027 in Jaipur.",
    robots: "noindex, nofollow",
  },

  /* Palette from the floral seal card: cream, sage, blush, antique gold. */
  theme: {
    cream: "#f6efe2",
    ink: "#3c3328",
    inkSoft: "#6e5e4c",
    sage: "#6d7b62",
    sageDeep: "#3e4a38",
    gold: "#c6a15b",
    goldDeep: "#8c6232",
    blush: "#e4b2ad",
    blushDeep: "#c47d78",
    ground: "#2a2521",
  },

  couple: {
    groom: {
      first: "Aarav",
      last: "Sharma",
      hindi: "आरव",
      lastHindi: "शर्मा",
    },
    bride: {
      first: "Ananya",
      last: "Kapoor",
      hindi: "अनन्या",
      lastHindi: "कपूर",
    },
  },

  /* Sample elders — replace with your parents' names. */
  families: {
    groom: {
      role: { en: "Son of", hi: "सुपुत्र" },
      parents: "Smt. Sunita Sharma & Shri Vikram Sharma",
      parentsHindi: "श्रीमती सुनीता शर्मा एवं श्री विक्रम शर्मा",
      home: { en: "Jaipur", hi: "जयपुर" },
    },
    bride: {
      role: { en: "Daughter of", hi: "सुपुत्री" },
      parents: "Smt. Kavita Kapoor & Shri Rajeev Kapoor",
      parentsHindi: "श्रीमती कविता कपूर एवं श्री राजीव कपूर",
      home: { en: "Jaipur", hi: "जयपुर" },
    },
  },

  wedding: {
    /* Countdown aims at the pheras. */
    iso: "2027-02-21T12:30:00+05:30",
    endIso: "2027-02-21T16:30:00+05:30",
    dateLine: { en: "Sunday, 21 February 2027", hi: "रविवार, 21 फ़रवरी 2027" },
    muhurat: {
      en: "Baraat 11:00 AM  ·  Pheras 12:30 PM",
      hi: "बारात सुबह 11:00  ·  फेरे दोपहर 12:30",
    },
  },

  venue: {
    name: "The Royal Lawns",
    address: "Palace Road, Jaipur, Rajasthan",
    note: {
      en: "Lunch and reception follow the pheras, in the same lawns.",
      hi: "फेरों के बाद यहीं दोपहर का भोजन और स्वागत समारोह है।",
    },
    mapQuery: "Palace Road, Jaipur, Rajasthan",
  },

  /* Drop an mp3 in /audio and set the path. Empty uses a soft tanpura drone. */
  audio: {
    src: "",
    volume: 0.45,
  },

  sections: {
    families: true,
    countdown: true,
    events: true,
    vows: true,
    venue: true,
    rsvp: true,
  },

  cover: {
    title: { en: "Invitation", hi: "निमंत्रण" },
    subtitle: { en: "For You", hi: "आपके लिए" },
    hint: { en: "Tap the seal", hi: "मुहर को छुएँ" },
    petals: 14,
  },

  copy: {
    om: "ॐ",
    invocation: "ॐ  श्री गणेशाय नमः",
    joy: { en: "With joy in our hearts", hi: "हर्ष के साथ" },
    and: { en: "and", hi: "एवं" },
    request: {
      en: "request the honour of your presence at their wedding celebrations",
      hi: "आपको अपने विवाह समारोह में सादर आमंत्रित करते हैं",
    },
    together: {
      en: "Together they invite you to their wedding celebrations",
      hi: "वे आपको अपने विवाह समारोह में सादर आमंत्रित करते हैं",
    },
    blessing: {
      en: "With the blessings of the Almighty and both families",
      hi: "ईश्वर और दोनों परिवारों के आशीर्वाद से",
    },
    enter: { en: "Read the invitation", hi: "निमंत्रण पढ़ें" },
    countdownTitle: { en: "Counting down", hi: "उलटी गिनती" },
    countdownSub: { en: "Until we say “I do”", hi: "सात फेरों तक" },
    today: { en: "Today is the day", hi: "आज वह शुभ दिन है" },
    days: { en: "Days", hi: "दिन" },
    hours: { en: "Hours", hi: "घंटे" },
    minutes: { en: "Minutes", hi: "मिनट" },
    seconds: { en: "Seconds", hi: "सेकंड" },
    celebrationsTitle: { en: "The celebrations", hi: "समारोह" },
    celebrationsSub: {
      en: "Three days, one family, a lot of dancing",
      hi: "तीन दिन, एक परिवार, और बहुत सा नाच-गाना",
    },
    vowsTitle: { en: "Seven steps", hi: "सात फेरे" },
    vowsLead: {
      en: "Tap each diya. When all seven are lit, a blessing appears.",
      hi: "हर दीप जलाएँ। सातों जलते ही आशीर्वाद प्रकट होगा।",
    },
    vowsDone: {
      en: "May these seven steps keep you together, always.",
      hi: "ये सात फेरे आपको जन्म-जन्म साथ रखें।",
    },
    venueTitle: { en: "Venue", hi: "स्थान" },
    openMaps: { en: "Open in Maps", hi: "मानचित्र खोलें" },
    addCalendar: { en: "Add to calendar", hi: "कैलेंडर में जोड़ें" },
    rsvpTitle: { en: "Will you join us?", hi: "क्या आप पधारेंगे?" },
    accept: { en: "Joyfully accept", hi: "सहर्ष स्वीकार" },
    decline: { en: "Regretfully decline", hi: "खेद के साथ असमर्थ" },
    closing: { en: "With love and blessings", hi: "प्रेम और आशीर्वाद सहित" },
    hashtag: "#AaravWedsAnanya",
    footerNote: {
      en: "Aarav & Ananya",
      hi: "आरव और अनन्या",
    },
  },

  vows: [
    { en: "Nourishment", hi: "आहार" },
    { en: "Strength", hi: "बल" },
    { en: "Prosperity", hi: "समृद्धि" },
    { en: "Happiness", hi: "सुख" },
    { en: "Family", hi: "परिवार" },
    { en: "Through every season", hi: "हर ऋतु" },
    { en: "Friendship, always", hi: "सदा साथ" },
  ],

  events: [
    {
      id: "ganesh",
      name: { en: "Ganesh Puja", hi: "गणेश पूजा" },
      start: "2027-02-19T09:00:00+05:30",
      end: "2027-02-19T10:00:00+05:30",
      time: { en: "9:00 AM", hi: "सुबह 9:00 बजे" },
      note: {
        en: "A quiet start, invoking Lord Ganesha",
        hi: "भगवान गणेश के आशीर्वाद से शुभारंभ",
      },
      dress: { en: "Traditional", hi: "पारंपरिक वस्त्र" },
      accent: "#c47a3a",
    },
    {
      id: "haldi",
      name: { en: "Haldi", hi: "हल्दी" },
      start: "2027-02-19T11:00:00+05:30",
      end: "2027-02-19T13:00:00+05:30",
      time: { en: "11:00 AM onwards", hi: "सुबह 11:00 बजे से" },
      note: {
        en: "Wear yellow, expect to get messy",
        hi: "पीले वस्त्र पहनें — रंग लग सकता है",
      },
      dress: { en: "Yellow", hi: "पीला" },
      accent: "#d4a017",
    },
    {
      id: "mehendi",
      name: { en: "Mehendi", hi: "मेहंदी" },
      start: "2027-02-19T16:00:00+05:30",
      end: "2027-02-19T19:00:00+05:30",
      time: { en: "4:00 PM onwards", hi: "शाम 4:00 बजे से" },
      note: {
        en: "Henna, music, and a long afternoon",
        hi: "मेहंदी, संगीत और एक लंबी दोपहर",
      },
      dress: { en: "Green or jewel tones", hi: "हरा या गहरे रंग" },
      accent: "#6e8b4f",
    },
    {
      id: "sangeet",
      name: { en: "Sangeet", hi: "संगीत" },
      start: "2027-02-20T19:00:00+05:30",
      end: "2027-02-20T23:00:00+05:30",
      time: { en: "7:00 PM onwards", hi: "शाम 7:00 बजे से" },
      note: {
        en: "Music, dance performances and dinner",
        hi: "संगीत, नृत्य और रात्रिभोज",
      },
      dress: { en: "Festive, bright", hi: "चमकदार पारंपरिक" },
      accent: "#8c4a6a",
    },
    {
      id: "wedding",
      name: { en: "Wedding", hi: "विवाह" },
      start: "2027-02-21T11:00:00+05:30",
      end: "2027-02-21T16:30:00+05:30",
      time: {
        en: "Baraat 11:00 AM  ·  Pheras 12:30 PM",
        hi: "बारात 11:00  ·  फेरे 12:30",
      },
      note: {
        en: "Lunch and reception to follow",
        hi: "तत्पश्चात भोज एवं स्वागत",
      },
      dress: { en: "Traditional silks", hi: "रेशमी पारंपरिक वस्त्र" },
      accent: "#8e2f3a",
    },
  ],

  rsvp: {
    by: { en: "Let us know by 1 February 2027", hi: "कृपया 1 फ़रवरी 2027 तक बताएँ" },
    whatsapp: "",
    maxGuests: 6,
    thankYou: {
      en: "Your reply has been received. We cannot wait to celebrate with you.",
      hi: "आपका उत्तर मिल गया। उत्सव में आपका स्वागत है।",
    },
    declined: {
      en: "Thank you for telling us. You will be missed.",
      hi: "बताने के लिए धन्यवाद। आपकी कमी खलेगी।",
    },
    messageTemplate:
      "Radhe Radhe. This is {name} ({guests} guest/s). We will {answer} the wedding of {groom} and {bride}. Celebrations: {events}. {note}",
  },

  form: {
    nameLabel: { en: "Your name", hi: "आपका नाम" },
    phoneLabel: { en: "Phone", hi: "फ़ोन" },
    guestsLabel: { en: "Number of guests", hi: "अतिथियों की संख्या" },
    mealLabel: { en: "Meal", hi: "भोजन" },
    eventsLabel: { en: "Which celebrations?", hi: "कौन से समारोह?" },
    noteLabel: { en: "A note or blessing", hi: "संदेश या आशीर्वाद" },
    submit: { en: "Send reply", hi: "उत्तर भेजें" },
    whatsapp: { en: "Send RSVP on WhatsApp", hi: "व्हाट्सऐप पर उत्तर भेजें" },
    needChoice: {
      en: "Please accept or decline first.",
      hi: "कृपया पहले स्वीकार या असमर्थ चुनें।",
    },
    error: {
      en: "That did not send. Please try again.",
      hi: "उत्तर नहीं गया। कृपया फिर कोशिश करें।",
    },
  },

  meals: [
    { value: "vegetarian", en: "Vegetarian", hi: "शाकाहारी" },
    { value: "jain", en: "Jain", hi: "जैन" },
    { value: "non-vegetarian", en: "Non-vegetarian", hi: "मांसाहारी" },
  ],
};
