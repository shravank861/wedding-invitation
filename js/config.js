/* Wedding invitation — edit this file, then redeploy.
   Netlify: drag this folder onto https://app.netlify.com/drop
   Replies collect under Netlify → Forms → "rsvp".
   A guest link greets them and signs their reply: ?to=Meera%20Aunty
   Leave whatsapp empty to hide the WhatsApp button. */

window.INVITE = {
  meta: {
    title: "Shravan & Priti | Wedding Invitation",
    description:
      "With the blessings of Shri Ganesh, the families of Shravan Kumar and Priti Kumari humbly request your gracious presence at their sacred wedding — Tuesday, 26 January 2027, Hotel Vrindavan, Godda, Jharkhand.",
    robots: "noindex, nofollow",
  },

  /* Royal maroon and pink. Change any of these to restyle the card. */
  theme: {
    cream: "#fff6f4",
    ink: "#3a1420",
    inkSoft: "#7a4154",
    sage: "#8e1d42",
    sageDeep: "#6e1230",
    gold: "#e4c27a",
    goldDeep: "#a9783c",
    blush: "#f3b7c8",
    blushDeep: "#c45b7a",
    ground: "#8a3a56",
  },

  /* Fallback when the link has no ?to=. The link you send is the guest's name. */
  guest: {
    name: "Dear Guest",
  },

  couple: {
    /* "groom-first" (default) or "bride-first" — flips names on the cover,
       families block, calendar titles, and {couple} in the RSVP message. */
    order: "bride-first",
    groom: {
      first: "Shravan",
      last: "Kumar",
      hindi: "श्रवण",
      lastHindi: "कुमार",
    },
    bride: {
      first: "Priti",
      last: "Kumari",
      hindi: "प्रीति",
      lastHindi: "कुमारी",
    },
  },

  /* Elders — shown as: honorific + couple name, then "Son/Daughter of" + parents.
     honorific is the customary title: चि. (Chiranjeev) for the groom,
     सौ.कां. (Saubhagyakankshini) for the bride. Leave empty to hide. */
  families: {
    groom: {
      honorific: { en: "Chi.", hi: "चि." },
      role: { en: "Son of", hi: "सुपुत्र" },
      parents: "Smt. Anita Devi & Shri Jawahar Lal Singh",
      parentsHindi: "श्रीमती अनीता देवी एवं श्री जवाहर लाल सिंह",
      home: { en: "Godda", hi: "गोड्डा" },
    },
    bride: {
      honorific: { en: "Sau. Ka.", hi: "सौ.कां." },
      role: { en: "Daughter of", hi: "सुपुत्री" },
      parents: "Smt. Kiran & Shri Sachida Nand",
      parentsHindi: "श्रीमती किरण एवं श्री सचिदानन्द",
      home: { en: "Godda", hi: "गोड्डा" },
    },
  },

  wedding: {
    /* Countdown aims at the pheras. Year is 2027 so the live counter stays ahead of today. */
    iso: "2027-01-26T22:00:00+05:30",
    endIso: "2027-01-27T01:00:00+05:30",
    dateLine: { en: "Tuesday, 26 January 2027", hi: "मंगलवार, 26 जनवरी 2027" },
    muhurat: {
      en: "Baraat 6:00 PM  ·  Pheras 10:00 PM",
      hi: "बारात सायं 6:00  ·  फेरे रात्रि 10:00",
    },
  },

  /* Main venue. name, address and note can be plain text or { en, hi }.
     "Open in Maps" opens mapAddress in Google Maps. To pin an exact spot,
     paste a Google Maps share link into mapUrl instead (it wins when set).
     timeZone drives the dates shown on event cards (IANA name, e.g. "America/New_York"). */
  venue: {
    name: { en: "Hotel Vrindavan", hi: "होटल वृंदावन" },
    address: {
      en: "Near Mission Chowk, Block Road, Godda, Jharkhand 814133",
      hi: "मिशन चौक के पास, ब्लॉक रोड, गोड्डा, झारखंड 814133",
    },
    note: {
      en: "The wedding feast and reception will follow the pheras at the same venue.",
      hi: "फेरों के उपरांत इसी स्थल पर प्रीतिभोज एवं स्वागत समारोह आयोजित है।",
    },
    mapAddress: "Hotel Vrindavan, Near Mission Chowk, Godda, Jharkhand 814133",
    mapUrl:
      "https://www.google.com/maps/place/Hotel+Vrindavan/@24.82949,87.20699,17z/data=!3m1!4b1!4m6!3m5!1s0x39f0f4df4b6dc819:0x820f81da1a4b547f!8m2!3d24.82949!4d87.20699",
    timeZone: "Asia/Kolkata",
  },

  /* Drop an mp3 in /audio and set the path. Empty uses a soft tanpura drone.
     Current: soft Hindu wedding shehnai (CC0) — freesound.org/people/bobv2/sounds/395024 */
  audio: {
    src: "audio/shehnai-wedding.mp3",
    volume: 0.3,
  },

  sections: {
    families: true,
    countdown: true,
    events: true,
    vows: true,
    venue: true,
    gallery: true,
    rsvp: true,
  },

  cover: {
    kicker: { en: "By the grace of Shri Ganesh", hi: "श्री गणेश की कृपा से" },
    invitationLabel: { en: "Humbly inviting", hi: "सादर आमंत्रित" },
    blessingMark: { en: "॥ शुभ विवाह ॥", hi: "॥ शुभ विवाह ॥" },
    tapHint: { en: "Touch the seal to receive our invitation", hi: "निमंत्रण ग्रहण करने हेतु मुहर स्पर्श करें" },
    scrollCue: { en: "The invitation awaits within", hi: "निमंत्रण भीतर प्रतीक्षारत है" },
    petals: 22,
  },

  /* Leave gallery empty to show the illustrated placeholders. */
  gallery: [],
  placeholders: [
    {
      src: "images/gallery-couple.webp",
      caption: { en: "Together before Agni", hi: "अग्नि के समक्ष" },
      alt: { en: "The couple at the sacred fire", hi: "अग्नि के समक्ष युगल" },
    },
    {
      src: "images/gallery-bride.webp",
      caption: { en: "The bride", hi: "वधू" },
      alt: { en: "Portrait of the bride", hi: "वधू का चित्र" },
    },
    {
      src: "images/gallery-groom.webp",
      caption: { en: "The groom", hi: "वर" },
      alt: { en: "Portrait of the groom", hi: "वर का चित्र" },
    },
  ],

  copy: {
    om: "ॐ",
    invocation: "ॐ  श्री गणेशाय नमः",
    joy: { en: "With joy in our hearts", hi: "हर्षोल्लास सहित" },
    and: { en: "weds", hi: "संग" },
    request: {
      en: "humbly request the honour of your gracious presence at their sacred wedding",
      hi: "अपने शुभ विवाह के पावन अवसर पर आपको सादर आमंत्रित करते हैं",
    },
    together: {
      en: "Both families humbly request the honour of your gracious presence and blessings as their children unite in the sacred bond of matrimony",
      hi: "इस पावन परिणय-बंधन के शुभ अवसर पर दोनों परिवार आपकी गरिमामयी उपस्थिति एवं शुभाशीर्वाद हेतु सादर प्रार्थी हैं",
    },
    blessing: {
      en: "With the divine grace of Shri Ganesh and the blessings of our elders",
      hi: "श्री गणेश जी की असीम कृपा एवं पूज्य बुजुर्गों के आशीर्वाद से",
    },
    enter: { en: "Come celebrate with us", hi: "आइए, उत्सव में शामिल हों" },
    letterTease: {
      en: "Together with our families, we humbly seek your presence and blessings",
      hi: "परिवारजनों सहित, आपकी उपस्थिति एवं आशीर्वाद की विनम्र प्रार्थना",
    },
    replyAs: { en: "With regards, {name}", hi: "सादर, {name}" },
    scratchAria: {
      en: "Scratch the golden heart with your finger to reveal the auspicious date",
      hi: "शुभ तिथि देखने हेतु सुनहरे हृदय को उंगली से धीरे से खुरचें",
    },
    scratchLead: {
      en: "The auspicious muhurat awaits — scratch the heart gently to reveal it",
      hi: "शुभ मुहूर्त प्रतीक्षारत है — हृदय को धीरे से खुरचकर देखें",
    },
    scratchHint: { en: "Scratch here", hi: "यहाँ खुरचें" },
    saveDate: { en: "The auspicious day", hi: "शुभ तिथि" },
    galleryMark: { en: "॥ शुभ आरंभ ॥", hi: "॥ शुभ आरंभ ॥" },
    galleryTitle: { en: "Blessed beginnings", hi: "मंगलमय यात्रा" },
    galleryLead: {
      en: "Moments from the journey that brings us before the sacred fire",
      hi: "वो पावन पल, जो हमें अग्नि के समक्ष ले आए",
    },
    countdownTitle: { en: "Counting the auspicious days", hi: "शुभ घड़ी की प्रतीक्षा" },
    countdownSub: { en: "Until the seven sacred vows", hi: "सात फेरों तक" },
    today: { en: "The auspicious day has arrived", hi: "आज वह शुभ दिन है" },
    days: { en: "Days", hi: "दिन" },
    hours: { en: "Hours", hi: "घंटे" },
    minutes: { en: "Minutes", hi: "मिनट" },
    seconds: { en: "Seconds", hi: "सेकंड" },
    celebrationsMark: { en: "॥ मांगलिक कार्यक्रम ॥", hi: "॥ मांगलिक कार्यक्रम ॥" },
    celebrationsTitle: { en: "Sacred Rituals", hi: "मंगल उत्सव" },
    celebrationsSub: {
      en: "Each ritual a prayer, each moment a blessing — kindly grace them with your presence",
      hi: "प्रत्येक रस्म एक प्रार्थना, प्रत्येक क्षण एक आशीर्वाद — कृपया पधारकर शोभा बढ़ाएँ",
    },
    attire: { en: "Attire", hi: "परिधान" },
    vowsMark: { en: "॥ सप्तपदी ॥", hi: "॥ सप्तपदी ॥" },
    vowsTitle: { en: "Seven Sacred Vows", hi: "सात पावन वचन" },
    vowsLead: {
      en: "Kindly light a diya for each vow taken before Agni Dev, and bless the couple",
      hi: "अग्निदेव के समक्ष लिए गए प्रत्येक वचन हेतु एक-एक दीप प्रज्वलित करें और नवदंपति को आशीर्वाद दें",
    },
    vowsDone: {
      en: "With Agni Dev as witness, may these seven vows bind them for seven lifetimes.",
      hi: "अग्निदेव साक्षी रहें — ये सात वचन उन्हें सात जन्मों तक साथ रखें।",
    },
    venueMark: { en: "॥ शुभ स्थल ॥", hi: "॥ शुभ स्थल ॥" },
    venueTitle: { en: "Where we unite", hi: "जहाँ बंधन होगा" },
    openMaps: { en: "Find the way", hi: "मार्ग देखें" },
    addCalendar: { en: "Save the date", hi: "तिथि सहेजें" },
    rsvpTitle: { en: "Your presence is our blessing", hi: "आपकी उपस्थिति ही हमारा आशीर्वाद" },
    rsvpLead: {
      en: "Kindly let us know if you will grace the occasion. Our celebration is incomplete without your blessings.",
      hi: "कृपया सूचित करें कि आप पधार सकेंगे। आपके आशीर्वाद के बिना यह उत्सव अधूरा है।",
    },
    accept: { en: "We shall gladly attend", hi: "हम अवश्य पधारेंगे" },
    decline: { en: "Blessings from afar", hi: "दूर से शुभाशीष" },
    closing: { en: "Eagerly awaiting your presence", hi: "दर्शनाभिलाषी" },
    hashtag: "#ShravanWedsPriti",
    footerNote: {
      en: "With humble regards — the families of Shravan & Priti",
      hi: "विनीत — श्रवण एवं प्रीति के परिवार",
    },
    reopen: { en: "Return to the envelope", hi: "निमंत्रण-पत्र पर लौटें" },
  },

  /* The seven vows of the Saptapadi, one diya each. */
  vows: [
    { en: "Nourishment", hi: "अन्न" },
    { en: "Strength", hi: "बल" },
    { en: "Prosperity", hi: "धन-धान्य" },
    { en: "Joy & wisdom", hi: "सुख-ज्ञान" },
    { en: "Family", hi: "संतान-परिवार" },
    { en: "Health", hi: "आरोग्य" },
    { en: "Lifelong friendship", hi: "आजीवन सखा" },
  ],

  /* Sacred Rituals timeline — edit freely.
     • Order on the page = order in this array
     • Remove an event: delete its object, or set enabled: false
     • Add an event: copy a block, give it a unique id, update name/times/art
     • Per-event venue (optional): venue: { name, address, mapAddress }
       or mapAddress alone to keep the main venue name with a different pin */
  events: [
    {
      id: "ganesh",
      enabled: true,
      name: { en: "Ganesh Puja", hi: "गणेश पूजा" },
      start: "2027-01-23T10:00:00+05:30",
      end: "2027-01-23T11:00:00+05:30",
      time: { en: "10:00 AM", hi: "प्रातः 10:00 बजे" },
      note: {
        en: "We begin by seeking the blessings of Vighnaharta Shri Ganesh",
        hi: "विघ्नहर्ता श्री गणेश के आशीर्वाद से मंगल शुभारंभ",
      },
      dress: { en: "Traditional attire", hi: "पारंपरिक परिधान" },
      art: "images/evt-ganesh.webp",
      accent: "#c47a3a",
    },
    {
      id: "mehendi",
      enabled: true,
      name: { en: "Mehendi", hi: "मेहंदी" },
      start: "2027-01-24T16:00:00+05:30",
      end: "2027-01-24T19:00:00+05:30",
      time: { en: "4:00 PM onwards", hi: "सायं 4:00 बजे से" },
      note: {
        en: "Henna, folk songs and heartfelt blessings for the bride",
        hi: "मेहंदी, लोकगीत एवं वधू के लिए मंगलकामनाएँ",
      },
      dress: { en: "Green and jewel tones", hi: "हरित एवं रत्न-वर्ण परिधान" },
      art: "images/evt-mehendi.webp",
      accent: "#6e8b4f",
    },
    {
      id: "sangeet",
      enabled: true,
      name: { en: "Sangeet", hi: "संगीत" },
      start: "2027-01-24T19:00:00+05:30",
      end: "2027-01-24T23:00:00+05:30",
      time: { en: "7:00 PM onwards", hi: "सायं 7:00 बजे से" },
      note: {
        en: "An evening of music, dance and togetherness, followed by dinner",
        hi: "संगीत, नृत्य एवं आत्मीयता की संध्या, तत्पश्चात रात्रिभोज",
      },
      dress: { en: "Festive attire", hi: "उत्सवी परिधान" },
      art: "images/evt-sangeet.webp",
      accent: "#8c4a6a",
    },
    {
      id: "haldi",
      enabled: true,
      name: { en: "Haldi", hi: "हल्दी" },
      start: "2027-01-25T11:00:00+05:30",
      end: "2027-01-25T13:00:00+05:30",
      time: { en: "11:00 AM onwards", hi: "प्रातः 11:00 बजे से" },
      note: {
        en: "The sacred turmeric ritual, blessing the couple with a radiant new beginning",
        hi: "मंगल हल्दी की रस्म — नवजीवन के उज्ज्वल आरंभ का आशीर्वाद",
      },
      dress: { en: "Shades of yellow", hi: "पीत परिधान" },
      art: "images/evt-haldi.webp",
      accent: "#d4a017",
    },
    {
      id: "wedding",
      enabled: true,
      name: { en: "Shubh Vivah", hi: "शुभ विवाह" },
      start: "2027-01-26T18:00:00+05:30",
      end: "2027-01-27T01:00:00+05:30",
      time: {
        en: "Baraat 6:00 PM  ·  Pheras 10:00 PM",
        hi: "बारात सायं 6:00  ·  फेरे रात्रि 10:00",
      },
      note: {
        en: "Pheras before the sacred fire, followed by the wedding feast and reception",
        hi: "पवित्र अग्नि के समक्ष फेरे, तत्पश्चात प्रीतिभोज एवं स्वागत समारोह",
      },
      dress: { en: "Traditional silks", hi: "पारंपरिक रेशमी परिधान" },
      art: "images/evt-wedding.webp",
      accent: "#8e2f3a",
    },
  ],

  rsvp: {
    whatsapp: "917222949706",
    thankYou: {
      en: "Thank you — your reply has reached us. We eagerly await the honour of welcoming you.",
      hi: "धन्यवाद — आपका उत्तर हमें प्राप्त हुआ। आपके स्वागत की हमें उत्सुकता से प्रतीक्षा है।",
    },
    declined: {
      en: "Thank you for your kind words. Your blessings will be with us on the sacred day.",
      hi: "आपके स्नेह के लिए धन्यवाद। पावन दिवस पर आपका आशीर्वाद हमारे साथ रहेगा।",
    },
    /* Tokens: {name} {answer} {couple} {groom} {bride} {note}
       Prefer {couple} — it follows couple.order (bride-first / groom-first). */
    messageTemplate: {
      en: "Jai Shri Ganesh. This is {name}. We shall {answer} the wedding of {couple}. {note}",
      hi: "जय श्री गणेश। मैं {name}। हम {couple} के शुभ विवाह में {answer}। {note}",
    },
    acceptedAnswer: { en: "gladly attend", hi: "अवश्य पधारेंगे" },
    declinedAnswer: { en: "regretfully be unable to attend", hi: "उपस्थित न हो सकेंगे, किंतु आशीर्वाद भेजते हैं" },
  },

  form: {
    noteLabel: { en: "Your blessings for the couple", hi: "नवदंपति के लिए आपका आशीर्वाद" },
    submit: { en: "Send our reply", hi: "उत्तर भेजें" },
    submitYes: { en: "Confirm with joy", hi: "सहर्ष स्वीकार" },
    submitNo: { en: "Send our blessings", hi: "शुभाशीष भेजें" },
    whatsapp: { en: "Reply on WhatsApp", hi: "व्हाट्सऐप पर उत्तर दें" },
    needChoice: {
      en: "Kindly let us know whether you will be able to attend.",
      hi: "कृपया बताएँ कि आप पधार सकेंगे या नहीं।",
    },
    error: {
      en: "Your reply could not be sent. Kindly try once more.",
      hi: "उत्तर नहीं भेजा जा सका। कृपया पुनः प्रयास करें।",
    },
  },
};
