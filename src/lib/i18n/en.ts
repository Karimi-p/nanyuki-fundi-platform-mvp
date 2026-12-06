import type { ServiceSlug } from "@/config/site";
import type { ErrorKey, TimeWindow } from "@/lib/validation";

type ServiceCopy = {
  name: string;
  short: string;
  intro: string;
  includes: string[];
  prepare: string[];
  note?: string;
};

export type Dict = {
  langName: string;
  switchTo: string;
  switchToLabel: string;
  skip: string;
  nav: { services: string; how: string; trust: string; areas: string; faq: string; join: string };
  cta: { book: string; whatsapp: string; join: string };
  hero: { title: string; lede: string; signCall: string; pick: string };
  price: { from: (amount: string) => string; onRequest: string; estimateNote: string; guideTitle: string };
  services: Record<ServiceSlug, ServiceCopy>;
  servicePage: { includes: string; prepare: string; back: string; otherServices: string };
  how: { title: string; steps: { title: string; body: string }[] };
  trust: {
    title: string;
    lede: string;
    checks: { title: string; body: string }[];
    safetyTitle: string;
    safety: string[];
  };
  areas: { title: string; lede: string; outside: string };
  faq: { title: string; items: { q: string; a: string }[] };
  footer: { hours: string; disclaimer: string; join: string };
  book: {
    servicePlaceholder: string;
    title: string;
    lede: string;
    service: string;
    area: string;
    areaPlaceholder: string;
    areaOther: string;
    landmark: string;
    landmarkHint: string;
    date: string;
    time: string;
    timeOptions: Record<TimeWindow, string>;
    description: string;
    descriptionHint: string;
    photo: string;
    photoHint: string;
    photoRemove: string;
    name: string;
    phone: string;
    phoneHint: string;
    submit: string;
    submitNoWhatsApp: string;
    sending: string;
    whatNext: string;
    successTitle: string;
    successRef: (ref: string) => string;
    successWhatsApp: string;
    successNoWhatsApp: string;
    successPhoto: string;
    openWhatsApp: string;
    another: string;
  };
  join: {
    title: string;
    lede: string;
    requirementsTitle: string;
    requirements: string[];
    name: string;
    phone: string;
    trades: string;
    area: string;
    years: string;
    hasId: string;
    yes: string;
    no: string;
    reference: string;
    referenceHint: string;
    notes: string;
    notesHint: string;
    submit: string;
    sending: string;
    successTitle: string;
    successBody: (ref: string) => string;
    successFallback: string;
  };
  errors: Record<ErrorKey, string> & {
    rate_limited: string;
    server: string;
    fix_fields: string;
  };
  /** Words used inside the WhatsApp messages. */
  msg: {
    bookingIntro: string;
    ref: string;
    service: string;
    area: string;
    when: string;
    details: string;
    name: string;
    phone: string;
    photo: string;
    applicationIntro: string;
    trades: string;
    years: string;
    hasId: string;
    reference: string;
    notes: string;
  };
  days: string[];
  months: string[];
  notFound: { title: string; body: string; home: string };
};

export const en: Dict = {
  langName: "English",
  switchTo: "Kiswahili",
  switchToLabel: "Soma kwa Kiswahili",
  skip: "Skip to content",
  nav: {
    services: "Services",
    how: "How it works",
    trust: "Verified fundis",
    areas: "Areas",
    faq: "Questions",
    join: "Become a fundi",
  },
  cta: {
    book: "Request a fundi",
    whatsapp: "Chat on WhatsApp",
    join: "Apply to join",
  },
  hero: {
    title: "Verified fundis for your home in Nanyuki",
    lede: "TV mounting, plumbing, electrical work, and Wi-Fi or TV setup. Send your request, we confirm a checked fundi, and you pay by M‑Pesa when the job is done.",
    signCall: "WhatsApp",
    pick: "What do you need done?",
  },
  price: {
    from: (amount) => `from KES ${amount}`,
    onRequest: "Price on request",
    estimateNote:
      "These are estimates. The fundi looks at the job and agrees the final price with you before starting.",
    guideTitle: "Price guide",
  },
  services: {
    "tv-mounting": {
      name: "TV mounting",
      short: "Wall brackets, level and secure, cables tidied.",
      intro:
        "Get your TV on the wall safely. The fundi checks the wall type first, uses the right fixings, and makes sure the TV sits level.",
      includes: [
        "Checking the wall (stone, block or partition) and choosing fixings",
        "Fitting your bracket and hanging the TV",
        "Tidying cables, or hiding them in trunking if you choose",
        "Testing the TV, decoder and sound bar connections",
      ],
      prepare: [
        "The TV size and model, if you know it",
        "A bracket, or ask the fundi to bring one at cost",
        "Where on the wall you want it, and where the socket is",
      ],
    },
    plumbing: {
      name: "Plumbing",
      short: "Leaks, taps, toilets, blocked drains, tanks.",
      intro:
        "For leaks and blockages that cannot wait, and small fixes you have been putting off. Tell us what you can see and we send the right fundi.",
      includes: [
        "Leaking taps, pipes and joints",
        "Toilet cisterns that run or will not flush",
        "Blocked sinks, showers and drains",
        "Tank and pump connections",
      ],
      prepare: [
        "Where the stopcock or main valve is, if you know",
        "A photo of the problem helps us send the right fundi",
      ],
    },
    electrical: {
      name: "Electrical",
      short: "Sockets, switches, lights, fault finding.",
      intro:
        "Small electrical jobs around the home and business, done safely. Power is switched off at the board before work starts.",
      includes: [
        "Replacing sockets and switches",
        "Fitting lights and fittings",
        "Finding why a circuit keeps tripping",
        "Adding a new point near an existing circuit",
      ],
      prepare: [
        "Where your main board (consumer unit) is",
        "What happened before the fault, if something stopped working",
      ],
      note: "New wiring and work on the main board go only to electricians who show us a valid EPRA licence.",
    },
    "internet-tv-setup": {
      name: "Internet and TV setup",
      short: "Wi-Fi, DStv and GOtv, Starlink mounting.",
      intro:
        "Get connected and get a clear picture. Router setup and placement, dish and aerial alignment, and Starlink kit mounting.",
      includes: [
        "Setting up a Wi-Fi router and a strong password",
        "Finding the best spot for the router, or extending coverage",
        "Installing and aligning a DStv dish or GOtv aerial",
        "Mounting a Starlink kit and running the cable",
      ],
      prepare: [
        "Your equipment, already bought and in the box",
        "Your account details from the provider, if needed for activation",
      ],
      note: "We are an independent installer and are not affiliated with DStv, GOtv or Starlink.",
    },
  },
  servicePage: {
    includes: "What the fundi can do",
    prepare: "Have this ready",
    back: "All services",
    otherServices: "Other services",
  },
  how: {
    title: "How booking works",
    steps: [
      {
        title: "Send your request",
        body: "Fill in the short form. It opens WhatsApp with your details ready, so you just press send.",
      },
      {
        title: "We confirm a verified fundi",
        body: "We reply with the fundi's name, the visit time and a price estimate. Nothing is booked until you say yes.",
      },
      {
        title: "The job gets done",
        body: "The fundi checks the job and agrees the final price with you before starting.",
      },
      {
        title: "Pay the fundi by M‑Pesa",
        body: "Pay only when the work is finished and you are happy with it. Keep the M‑Pesa message as your receipt.",
      },
    ],
  },
  trust: {
    title: "What “verified” means here",
    lede: "Every fundi we send has passed these three checks first. If they have not, we do not send them.",
    checks: [
      {
        title: "ID check",
        body: "We meet the fundi in person, see their national ID and keep a record of who they are.",
      },
      {
        title: "Reference check",
        body: "We call past customers they have worked for and ask about the quality of the work and their conduct.",
      },
      {
        title: "Trial job",
        body: "Their first job through us is followed up closely before they get regular work.",
      },
    ],
    safetyTitle: "Before the fundi arrives",
    safety: [
      "You get the fundi's name and phone number on WhatsApp.",
      "Your job reference ties the visit to your request.",
      "If anything feels wrong, message us and quote the reference.",
    ],
  },
  areas: {
    title: "Areas we cover",
    lede: "Nanyuki and the places around it:",
    outside: "Somewhere else nearby? Ask on WhatsApp. We will tell you honestly if we can get a fundi there.",
  },
  faq: {
    title: "Questions people ask",
    items: [
      {
        q: "How much will it cost?",
        a: "The price guide gives a starting point. Every job is different, so the fundi agrees the final price with you before any work starts. If you do not agree, you do not pay for work.",
      },
      {
        q: "How do I pay?",
        a: "Pay the fundi directly by M‑Pesa when the job is finished and you are satisfied. Keep the M‑Pesa confirmation message.",
      },
      {
        q: "Who buys the materials?",
        a: "The fundi tells you what is needed. You can buy it yourself, or the fundi buys it and you refund the cost against the receipt.",
      },
      {
        q: "Is there a visit fee?",
        a: "If a visit or inspection fee applies to your job, we tell you before the fundi comes.",
      },
      {
        q: "What if there is a problem after the job?",
        a: "Message us on WhatsApp with your job reference. We follow up with the fundi to sort it out.",
      },
      {
        q: "When do you reply?",
        a: "We answer WhatsApp messages {hours}, and confirm a fundi as soon as one is free.",
      },
    ],
  },
  footer: {
    hours: "WhatsApp replies",
    disclaimer: "Prices shown are estimates. Fundis are independent tradespeople checked by us before their first job.",
    join: "Are you a fundi? Apply to join",
  },
  book: {
    servicePlaceholder: "Choose a service",
    title: "Request a fundi",
    lede: "Takes about a minute. We confirm by WhatsApp before anything is booked.",
    service: "Service",
    area: "Area",
    areaPlaceholder: "Choose your area",
    areaOther: "Other (describe in landmark)",
    landmark: "Landmark or directions",
    landmarkHint: "For example: behind the Catholic church, blue gate",
    date: "Preferred date",
    time: "Preferred time",
    timeOptions: {
      morning: "Morning (8am to 12pm)",
      afternoon: "Afternoon (12pm to 4pm)",
      evening: "Evening (4pm to 6pm)",
      any: "Any time",
    },
    description: "What needs doing?",
    descriptionHint: "Say what you see, for example: kitchen tap leaking at the base.",
    photo: "Photo (optional)",
    photoHint: "A photo helps us send the right fundi. It is made smaller before upload.",
    photoRemove: "Remove photo",
    name: "Your name",
    phone: "Phone number",
    phoneHint: "Safaricom, Airtel or Telkom, e.g. 0712 345 678",
    submit: "Send request on WhatsApp",
    submitNoWhatsApp: "Send request",
    sending: "Sending…",
    whatNext: "Next, WhatsApp opens with your request ready. Press send and we reply to confirm.",
    successTitle: "Request received",
    successRef: (ref) => `Your job reference is ${ref}.`,
    successWhatsApp: "WhatsApp should open now with your request. If it did not, use the button below.",
    successNoWhatsApp: "We will call or message you on the number you gave to confirm a fundi.",
    successPhoto: "Send the photo in the same WhatsApp chat as well.",
    openWhatsApp: "Open WhatsApp",
    another: "Make another request",
  },
  join: {
    title: "Become a Nanyuki Fundi",
    lede: "Get steady work close to home. We send you jobs, you agree the price with the customer, and they pay you directly by M‑Pesa.",
    requirementsTitle: "What we ask of every fundi",
    requirements: [
      "Bring your national ID when we meet",
      "Give us two past customers we can call",
      "Do one trial job that we follow up on",
      "For electrical work on wiring or the main board: a valid EPRA licence",
    ],
    name: "Full name",
    phone: "Phone number (WhatsApp)",
    trades: "Which work do you do?",
    area: "Where are you based?",
    years: "Years of experience",
    hasId: "Do you have a Kenyan national ID?",
    yes: "Yes",
    no: "No",
    reference: "A past customer we can call",
    referenceHint: "Name and phone number",
    notes: "Anything else",
    notesHint: "Tools you have, certificates, the kind of jobs you prefer",
    submit: "Send application",
    sending: "Sending…",
    successTitle: "Application received",
    successBody: (ref) => `Thank you. Your application reference is ${ref}. We will call you to arrange the ID check.`,
    successFallback: "Our list is not connected right now. Please send your application on WhatsApp so it is not lost.",
  },
  errors: {
    required: "Please fill this in.",
    too_short: "Please add a little more detail.",
    too_long: "This is too long. Please shorten it.",
    phone_invalid: "Enter a Kenyan mobile number, like 0712 345 678.",
    service_invalid: "Choose a service.",
    area_invalid: "Choose an area from the list.",
    date_invalid: "Choose a date.",
    date_out_of_range: "Choose a date from today up to two months ahead.",
    time_invalid: "Choose a time.",
    trades_required: "Choose at least one.",
    years_invalid: "Enter a number of years from 0 to 50.",
    choice_invalid: "Choose one option.",
    photo_invalid: "Use a JPG, PNG or WebP photo under 1.5 MB.",
    rate_limited: "Too many requests from this connection. Wait a few minutes, or message us on WhatsApp.",
    server: "Something stopped the request. Check your connection and try again.",
    fix_fields: "Check the highlighted fields.",
  },
  msg: {
    bookingIntro: "Hello Nanyuki Fundi, I would like to book a fundi.",
    ref: "Job ref",
    service: "Service",
    area: "Area",
    when: "When",
    details: "Details",
    name: "Name",
    phone: "Phone",
    photo: "I have a photo of the job to share.",
    applicationIntro: "Hello Nanyuki Fundi, I would like to join as a fundi.",
    trades: "Work",
    years: "Years of experience",
    hasId: "Has national ID",
    reference: "Reference",
    notes: "Notes",
  },
  days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  notFound: {
    title: "This page is not here",
    body: "The link may be old or mistyped.",
    home: "Go to the home page",
  },
};
