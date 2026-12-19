/* Wedding invitation — edit this file, then redeploy.
   Netlify: drag this folder onto https://app.netlify.com/drop
   Replies collect under Netlify → Forms → "rsvp".
   A guest link greets them and signs their reply: ?to=Meera%20Aunty
   Leave whatsapp empty to hide the WhatsApp button. */

window.INVITE = {
  meta: {
    title: "Dr. Priti & Shravan | PRIRAV Wedding Invitation",
    description:
      "With the blessings of Shri Ganesh, the Derbay and Kushwaha families invite you to the wedding of Dr. Priti Kumari and Shravan Kumar — Tuesday, 26 January 2027, Hotel Vrindavan, Godda, Jharkhand.",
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
      first: "Dr. Priti",
      last: "Kumari",
      hindi: "डॉ. प्रीति",
      lastHindi: "कुमारी",
    },
  },

  /* Elders — shown as: honorific + couple name, then "Son/Daughter of" + parents.
     honorific is the customary title: चि. (Chiranjeev) for the groom,
     सौ.कां. (Saubhagyakankshini) for the bride. Leave empty to hide. */
  families: {
    groom: {
      honorific: { en: "Chiranjeev", hi: "चि." },
      role: { en: "Elder Son of", hi: "ज्येष्ठ सुपुत्र" },
      parents: "Smt. Anita Devi & Shri Jawahar Lal Singh",
      parentsHindi: "श्रीमती अनीता देवी एवं श्री जवाहर लाल सिंह",
      home: { en: "Godda", hi: "गोड्डा" },
    },
    bride: {
      honorific: { en: "Saubhagyakankshini", hi: "सौ.कां." },
      role: { en: "Elder Daughter of", hi: "ज्येष्ठ सुपुत्री" },
      parents: "Smt. Kalyani Devi & Shri Kumar Sachchidanand",
      parentsHindi: "श्रीमती कल्याणी देवी एवं श्री कुमार सच्चिदानन्द",
      home: { en: "Godda", hi: "गोड्डा" },
    },
  },

  wedding: {
    /* Countdown aims at the pheras. Year is 2027 so the live counter stays ahead of today. */
    iso: "2027-01-26T22:00:00+05:30",
    endIso: "2027-01-27T01:00:00+05:30",
    dateLine: { en: "Tuesday\n26 January 2027", hi: "मंगलवार\n26 जनवरी 2027" },
    muhurat: {
      en: "Baraat 6:00 PM  ·  Pheras 10:00 PM",
      hi: "बारात सायं 6:00  ·  फेरे रात्रि 10:00",
    },
  },

  /* Main venue. name, address and note can be plain text or { en, hi }.
     "Find the way" opens mapUrl (directions) when set; otherwise builds
     directions to mapAddress. timeZone drives event card dates (IANA). */
  venue: {
    name: { en: "Hotel Vrindavan", hi: "होटल वृंदावन" },
    address: {
      en: "Near Mission Chowk, Block Road, Godda, Jharkhand 814133",
      hi: "मिशन चौक के पास, ब्लॉक रोड, गोड्डा, झारखंड 814133",
    },
    note: {
      en: "Dinner and reception follow the pheras here.",
      hi: "फेरों के बाद यहीं प्रीतिभोज होगा।",
    },
    mapAddress: "Hotel Vrindavan, Near Mission Chowk, Godda, Jharkhand 814133",
    mapUrl:
      "https://www.google.com/maps/dir/?api=1&destination=24.82949,87.20699&travelmode=driving",
    timeZone: "Asia/Kolkata",
  },

  /* Drop an mp3 in /audio and set the path. Empty uses a soft tanpura drone.
     Shri Krishna Govind Hare Murari — soft bhajan for Sacred Rituals */
  audio: {
    src: "audio/hare-murari.mp3",
    volume: 0.28,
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
    invitationLabel: { en: "Dear", hi: "प्रिय" },
    blessingMark: { en: "॥ शुभ विवाह ॥", hi: "॥ शुभ विवाह ॥" },
    tapHint: { en: "Touch the seal to open", hi: "खोलने हेतु मुहर छुएँ" },
    scrollCue: { en: "Scroll for more", hi: "आगे देखें" },
    petals: 22,
  },

  /* Leave gallery empty to show the illustrated placeholders. */
  gallery: [],
  placeholders: [
    {
      src: "images/gallery-couple.webp",
      caption: { en: "Before the sacred fire", hi: "पवित्र अग्नि के समक्ष" },
      alt: { en: "A painted scene before the sacred fire", hi: "पवित्र अग्नि के समक्ष एक चित्रित दृश्य" },
    },
    {
      src: "images/gallery-bride.webp",
      caption: { en: "A bride adorned", hi: "सज्जित वधू" },
      alt: { en: "A painted bride, offered as a blessing", hi: "आशीर्वाद स्वरूप एक चित्रित वधू" },
    },
    {
      src: "images/gallery-groom.webp",
      caption: { en: "A groom garlanded", hi: "मालाधारी वर" },
      alt: { en: "A painted groom, offered as a blessing", hi: "आशीर्वाद स्वरूप एक चित्रित वर" },
    },
  ],

  copy: {
    om: "ॐ",
    invocation: "ॐ  श्री गणेशाय नमः",
    slokaLine1: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।",
    slokaLine2: "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
    joy: { en: "With joy in our hearts", hi: "हर्षोल्लास सहित" },
    and: { en: "weds", hi: "संग" },
    request: {
      en: "request the pleasure of your company at their wedding",
      hi: "आपको अपने शुभ विवाह में सादर आमंत्रित करते हैं",
    },
    together: {
      en: "With joy, both families invite you to bless their children",
      hi: "दोनों परिवार आपको सादर आमंत्रित करते हैं कि आकर उनकी संतान का आशीर्वाद दें",
    },
    blessing: {
      en: "With the blessings of Shri Ganesh\nand our elders",
      hi: "श्री गणेश एवं बुजुर्गों के आशीर्वाद से",
    },
    enter: { en: "Enter with your blessings", hi: "आशीर्वाद सहित पधारें" },
    letterTease: {
      en: "We await your gracious blessings",
      hi: "आपके कृपापूर्ण आशीर्वाद की प्रतीक्षा है",
    },
    replyAs: { en: "With regards, {name}", hi: "सादर, {name}" },
    scratchAria: {
      en: "Scratch the heart to reveal the wedding date",
      hi: "शुभ तिथि देखने हेतु हृदय को खुरचें",
    },
    scratchLead: {
      en: "Scratch the heart to reveal the date",
      hi: "तिथि देखने हेतु हृदय खुरचें",
    },
    scratchHint: { en: "Scratch here", hi: "यहाँ खुरचें" },
    saveDate: { en: "The auspicious day", hi: "शुभ तिथि" },
    galleryMark: { en: "॥ शुभ आरंभ ॥", hi: "॥ शुभ आरंभ ॥" },
    galleryTitle: { en: "Auspicious scenes", hi: "मंगल दृश्य" },
    galleryLead: {
      en: "Painted blessings for the journey toward the sacred fire",
      hi: "पवित्र अग्नि की ओर इस यात्रा के चित्रित आशीर्वाद",
    },
    venueScene: {
      en: "An auspicious scene, offered in blessing",
      hi: "आशीर्वाद स्वरूप एक मंगल दृश्य",
    },
    countdownTitle: { en: "Counting the auspicious days", hi: "शुभ घड़ी की प्रतीक्षा" },
    countdownSub: { en: "Until the seven sacred vows", hi: "सात फेरों तक" },
    today: { en: "The auspicious day has arrived", hi: "आज वह शुभ दिन है" },
    days: { en: "Days", hi: "दिन" },
    hours: { en: "Hours", hi: "घंटे" },
    minutes: { en: "Min", hi: "मिनट" },
    seconds: { en: "Sec", hi: "सेकंड" },
    celebrationsMark: { en: "॥ मांगलिक कार्यक्रम ॥", hi: "॥ मांगलिक कार्यक्रम ॥" },
    celebrationsTitle: { en: "Sacred Rituals", hi: "मंगल उत्सव" },
    celebrationsSub: {
      en: "Three days of Mangalik ceremonies, sealed for you to unveil.",
      hi: "तीन दिन के मांगलिक अनुष्ठान — आपके हाथों से खोलने हेतु सुंदर बंद।",
    },
    parchmentHint: {
      en: "Tap the tassel, or pull down a little",
      hi: "झुमके को टैप करें, या थोड़ा नीचे खींचें",
    },
    parchmentPullAria: {
      en: "Tap or pull the tassel downward to open this day's scroll",
      hi: "इस दिन का पत्र खोलने हेतु झुमके को टैप करें या नीचे खींचें",
    },
    attire: { en: "Attire", hi: "परिधान" },
    vowsMark: { en: "॥ सप्तपदी ॥", hi: "॥ सप्तपदी ॥" },
    vowsTitle: { en: "Seven Sacred Vows", hi: "सात पावन वचन" },
    vowsLead: {
      en: "Light a diya for each sacred vow",
      hi: "प्रत्येक वचन हेतु एक दीप जलाएँ",
    },
    vowsDone: {
      en: "May these vows bless them for a lifetime.",
      hi: "ये वचन उन्हें जीवन भर आशीर्वाद दें।",
    },
    venueMark: { en: "॥ शुभ स्थल ॥", hi: "॥ शुभ स्थल ॥" },
    venueTitle: { en: "Where we unite", hi: "जहाँ गठेगा मंगल बंधन" },
    openMaps: { en: "Directions", hi: "मार्ग देखें" },
    addCalendar: { en: "Add to calendar", hi: "कैलेंडर में जोड़ें" },
    rsvpTitle: { en: "We'd love to have you", hi: "आप आएँ, तो बहुत खुशी होगी" },
    rsvpLead: {
      en: "If you can come, our joy is complete — if not, your blessings mean just as much",
      hi: "आ सकें तो हमारी खुशी पूरी — नहीं आ पाएँ तो भी आपके आशीर्वाद ही पर्याप्त हैं",
    },
    accept: { en: "Joyfully attending", hi: "हम अवश्य पधारेंगे" },
    decline: { en: "Sending blessings", hi: "आशीर्वाद भेजते हैं" },
    closing: {
      en: "We await the grace of your presence",
      hi: "आपके दर्शन की प्रतीक्षा है",
    },
    hashtag: "#PRIRAVWedding",
    hashtagSub: { en: "Priti & Shravan", hi: "प्रीति एवं श्रवण" },
    footerNote: {
      en: "With love — the Derbay & Kushwaha families",
      hi: "सप्रेम — देरबेय एवं कुशवाहा परिवार",
    },
    reopen: { en: "Back to the envelope", hi: "लिफाफे पर लौटें" },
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
      start: "2027-01-24T09:00:00+05:30",
      end: "2027-01-24T10:30:00+05:30",
      time: { en: "9:00 AM", hi: "प्रातः 9:00" },
      note: {
        en: "Auspicious beginnings with Shri Ganesh's blessings.",
        hi: "श्री गणेश के आशीर्वाद से शुभारंभ।",
      },
      dress: { en: "Traditional", hi: "पारंपरिक" },
      art: "images/evt-ganesh.webp",
      accent: "#c47a3a",
    },
    {
      id: "haldi",
      enabled: true,
      name: { en: "Haldi", hi: "हल्दी" },
      start: "2027-01-24T11:30:00+05:30",
      end: "2027-01-24T13:30:00+05:30",
      time: { en: "11:30 AM", hi: "प्रातः 11:30" },
      note: {
        en: "Turmeric blessings for the couple.",
        hi: "दंपति के लिए मंगल हल्दी।",
      },
      dress: { en: "Yellow tones", hi: "पीत वर्ण" },
      art: "images/evt-haldi.webp",
      accent: "#d4a017",
    },
    {
      id: "mehendi",
      enabled: true,
      name: { en: "Mehendi", hi: "मेहंदी" },
      start: "2027-01-25T16:00:00+05:30",
      end: "2027-01-25T19:00:00+05:30",
      time: { en: "4:00 PM", hi: "सायं 4:00" },
      note: {
        en: "Henna and songs for the bride.",
        hi: "वधू के लिए मेहंदी एवं लोकगीत।",
      },
      dress: { en: "Greens & jewel tones", hi: "हरित एवं रत्न वर्ण" },
      art: "images/evt-mehendi.webp",
      accent: "#6e8b4f",
    },
    {
      id: "sangeet",
      enabled: true,
      name: { en: "Sangeet", hi: "संगीत" },
      start: "2027-01-25T19:00:00+05:30",
      end: "2027-01-25T23:00:00+05:30",
      time: { en: "7:00 PM", hi: "सायं 7:00" },
      note: {
        en: "Music, dance, and a festive evening meal.",
        hi: "संगीत, नृत्य एवं उत्सवी संध्या भोज।",
      },
      dress: { en: "Festive", hi: "उत्सवी" },
      art: "images/evt-sangeet.webp",
      accent: "#8c4a6a",
    },
    {
      id: "wedding",
      enabled: true,
      name: { en: "Shubh Vivah", hi: "शुभ विवाह" },
      start: "2027-01-26T18:00:00+05:30",
      end: "2027-01-27T01:00:00+05:30",
      time: {
        en: "Baraat 6 PM · Pheras 10 PM",
        hi: "बारात 6 बजे · फेरे 10 बजे",
      },
      note: {
        en: "Sacred pheras, then feast and reception.",
        hi: "पवित्र फेरे, तत्पश्चात प्रीतिभोज।",
      },
      dress: { en: "Traditional silks", hi: "रेशमी पारंपरिक" },
      art: "images/evt-wedding.webp",
      accent: "#8e2f3a",
    },
  ],

  rsvp: {
    whatsapp: "917222949706",
    /*
      Google Form collector (preferred). Create a Form with 3 questions:
        1) Name (short answer)
        2) Attending (short answer)
        3) Message / blessings (paragraph)
      Then: ⋮ → Get pre-filled link → fill sample answers → Get link.
      From that URL, copy:
        • action: change /viewform to /formResponse
          e.g. https://docs.google.com/forms/d/e/1FAIpQL…/formResponse
        • entries: the entry.XXXXXXXX ids from the query string
      Leave action empty to skip Google Forms (falls back to Netlify / WhatsApp).
    */
    googleForm: {
      action: "",
      entries: {
        name: "entry.000000000",
        attending: "entry.000000001",
        message: "entry.000000002",
      },
    },
    thankYou: {
      en: "Thank you — we look forward to welcoming you.",
      hi: "धन्यवाद — आपका स्वागत करने की प्रतीक्षा है।",
    },
    declined: {
      en: "Thank you — your blessings mean a lot to us.",
      hi: "धन्यवाद — आपके आशीर्वाद हमारे लिए अनमोल हैं।",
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
    whatsappFallback: {
      en: "Opening WhatsApp so your reply reaches us.",
      hi: "आपका उत्तर पहुँचाने के लिए व्हाट्सऐप खोल रहे हैं।",
    },
    needChoice: {
      en: "Kindly let us know whether you will be able to attend.",
      hi: "कृपया बताएँ कि आप पधार सकेंगे या नहीं।",
    },
    error: {
      en: "Your reply could not be sent. Kindly use WhatsApp below, or try once more.",
      hi: "उत्तर नहीं भेजा जा सका। कृपया नीचे व्हाट्सऐप से भेजें, या पुनः प्रयास करें।",
    },
  },
};
