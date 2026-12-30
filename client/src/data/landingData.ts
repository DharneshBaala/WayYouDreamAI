export interface DestinationItem {
  id: string;
  name: string;
  country: string;
  region: 'Europe' | 'Asia-Pacific' | 'Africa & Middle East';
  tagline: string;
  description: string;
  image: string;
  recommendedStyle: string;
  idealDuration: string;
  estimatedDailyUsd: number;
  attractions: string[];
}

export interface SampleItineraryDay {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
}

export interface SampleItinerary {
  id: string;
  title: string;
  destination: string;
  durationLabel: string;
  travellerType: string;
  style: string;
  estimatedBudgetUsd: number;
  image: string;
  summary: string;
  highlights: string[];
  days: SampleItineraryDay[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  trip: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const POPULAR_DESTINATIONS: DestinationItem[] = [
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    region: 'Asia-Pacific',
    tagline: 'Temples, tea houses, and cedar forests',
    description: 'Balance quiet sunrise shrine walks with kaiseki dining, bamboo groves, and artisan lanes in Higashiyama.',
    image: '/images/dest-kyoto.jpg',
    recommendedStyle: 'Cultural · Food',
    idealDuration: '5–7 days',
    estimatedDailyUsd: 165,
    attractions: ['Fushimi Inari', 'Arashiyama Bamboo Grove', 'Kiyomizu-dera'],
  },
  {
    id: 'amalfi',
    name: 'Amalfi Coast',
    country: 'Italy',
    region: 'Europe',
    tagline: 'Cliffside villages above the Tyrrhenian Sea',
    description: 'Sail between Positano, Amalfi, and Ravello with lemon-grove walks and coastal Mediterranean evenings.',
    image: '/images/dest-amalfi.jpg',
    recommendedStyle: 'Romantic · Luxury',
    idealDuration: '4–6 days',
    estimatedDailyUsd: 240,
    attractions: ['Ravello Gardens', 'Path of the Gods', 'Positano Marina'],
  },
  {
    id: 'queenstown',
    name: 'Queenstown',
    country: 'New Zealand',
    region: 'Asia-Pacific',
    tagline: 'Alpine serenity meets high-country adventure',
    description: 'Pair scenic lakeside drives and Central Otago vineyards with glacier hikes and fjord day trips.',
    image: '/images/dest-queenstown.jpg',
    recommendedStyle: 'Adventure · Nature',
    idealDuration: '5–8 days',
    estimatedDailyUsd: 195,
    attractions: ['Lake Wakatipu', 'Milford Sound', 'Arrowtown'],
  },
  {
    id: 'marrakech',
    name: 'Marrakech',
    country: 'Morocco',
    region: 'Africa & Middle East',
    tagline: 'Lantern-lit riads, souks, and Atlas horizons',
    description: 'Step into carved courtyards, fragrant spice markets, botanical gardens, and golden desert sunsets.',
    image: '/images/dest-marrakech.jpg',
    recommendedStyle: 'Cultural · Relaxation',
    idealDuration: '4–5 days',
    estimatedDailyUsd: 120,
    attractions: ['Jardin Majorelle', 'Ben Youssef Madrasa', 'Atlas Mountains'],
  },
  {
    id: 'iceland',
    name: 'Reykjavik & South Coast',
    country: 'Iceland',
    region: 'Europe',
    tagline: 'Glacier valleys, waterfalls, and geothermal calm',
    description: 'Trace dramatic volcanic coastlines, emerald canyons, black-sand beaches, and mineral lagoons.',
    image: '/images/dest-iceland.jpg',
    recommendedStyle: 'Nature · Photography',
    idealDuration: '6–7 days',
    estimatedDailyUsd: 255,
    attractions: ['Golden Circle', 'Skógafoss', 'Reynisfjara Beach'],
  },
  {
    id: 'santorini',
    name: 'Santorini',
    country: 'Greece',
    region: 'Europe',
    tagline: 'Caldera panoramas and warm Aegean light',
    description: 'Discover quiet clifftop paths from Fira to Oia, volcanic vineyards, and sunset sailing routes.',
    image: '/images/dest-santorini.jpg',
    recommendedStyle: 'Romantic · Relaxation',
    idealDuration: '3–5 days',
    estimatedDailyUsd: 225,
    attractions: ['Oia Caldera', 'Akrotiri Ruins', 'Pyrgos Village'],
  },
];

export const SAMPLE_ITINERARIES: SampleItinerary[] = [
  {
    id: 'sample-kyoto',
    title: 'Timeless Kyoto in Five Days',
    destination: 'Kyoto, Japan',
    durationLabel: '5 Days · 4 Nights',
    travellerType: 'Couple',
    style: 'Cultural & Food Exploration',
    estimatedBudgetUsd: 1650,
    image: '/images/dest-kyoto.jpg',
    summary: 'A calm, well-paced sample plan balancing iconic shrines at dawn with neighbourhood dining and garden strolls.',
    highlights: ['Early-morning shrine routing', 'Realistic rail transfers', 'Meal & tea-house pacing'],
    days: [
      {
        day: 1,
        title: 'Arrival & Historic Gion',
        morning: 'Arrive in Kyoto, drop bags near Kawaramachi, and pick up an IC transit card.',
        afternoon: 'Unwind with a gentle walk through Nishiki Market and Shirakawa Canal.',
        evening: 'Lantern-lit stroll through Gion and a reserved seasonal dinner near Pontocho Alley.',
      },
      {
        day: 2,
        title: 'Eastern Temples & Craft Lanes',
        morning: 'Sunrise visit to Kiyomizu-dera before crowds build, continuing down Sannenzaka.',
        afternoon: 'Tea tasting in Higashiyama followed by Nanzen-ji aqueduct and garden grounds.',
        evening: 'Relaxed ramen or izakaya dinner and evening rest near the hotel.',
      },
      {
        day: 3,
        title: 'Arashiyama Groves & Riverbank',
        morning: 'Early train to Arashiyama Bamboo Grove and Tenryu-ji garden.',
        afternoon: 'Cross Togetsukyo Bridge and enjoy riverside lunch or scenic boat rental.',
        evening: 'Return to central Kyoto for a quiet vegetarian shojin ryori or kaiseki option.',
      },
      {
        day: 4,
        title: 'Fushimi Inari & Uji Tea Country',
        morning: 'Climb the lower and mid-mountain torii trails of Fushimi Inari Taisha.',
        afternoon: 'Short JR Nara Line hop to Uji for Byodo-in Temple and matcha workshops.',
        evening: 'Souvenir browsing near Kyoto Station and farewell dinner.',
      },
      {
        day: 5,
        title: 'Morning Garden & Departure',
        morning: 'Slow breakfast and optional stroll through Kyoto Imperial Palace grounds.',
        afternoon: 'Depart via Haruka Express or Shinkansen to your onward city.',
        evening: 'Travel onward with saved itinerary notes.',
      },
    ],
  },
  {
    id: 'sample-amalfi',
    title: 'Slow Coastal Escape: Amalfi',
    destination: 'Amalfi Coast, Italy',
    durationLabel: '4 Days · 3 Nights',
    travellerType: 'Couple',
    style: 'Romantic & Relaxation',
    estimatedBudgetUsd: 1920,
    image: '/images/dest-amalfi.jpg',
    summary: 'Ferry-connected village stays designed to minimize coastal road traffic while maximizing sea views and unhurried lunches.',
    highlights: ['Ferry-first coastal routing', 'Cliffside terrace viewpoints', 'Rest-first afternoon pacing'],
    days: [
      {
        day: 1,
        title: 'Ravello Heights & Sea Views',
        morning: 'Transfer from Naples/Salerno to your coastal base and settle in.',
        afternoon: 'Visit Villa Cimbrone and Villa Rufolo perched high above the coastline.',
        evening: 'Sunset aperitivo overlooking the gulf followed by handmade pasta dinner.',
      },
      {
        day: 2,
        title: 'Amalfi Town & Lemon Groves',
        morning: 'Explore Amalfi Cathedral square and the historic Paper Mill museum.',
        afternoon: 'Guided walk through terraced lemon orchards with coastal tasting.',
        evening: 'Unhurried waterfront seafood or vegetarian trattoria dinner.',
      },
      {
        day: 3,
        title: 'Positano & Coastal Ferry',
        morning: 'Morning ferry to Positano to skip steep driving queues.',
        afternoon: 'Beachside lounging or ceramic browsing through the upper lanes.',
        evening: 'Golden-hour return boat ride and relaxed cliffside evening.',
      },
      {
        day: 4,
        title: 'Espresso Morning & Departure',
        morning: 'Final terrace breakfast and harbour walk.',
        afternoon: 'Transfer back to Naples or Salerno rail station.',
        evening: 'Continue your European route.',
      },
    ],
  },
  {
    id: 'sample-queenstown',
    title: 'Alpine Lakes & Fjords',
    destination: 'Queenstown, New Zealand',
    durationLabel: '6 Days · 5 Nights',
    travellerType: 'Small Group / Family',
    style: 'Adventure & Nature',
    estimatedBudgetUsd: 2340,
    image: '/images/dest-queenstown.jpg',
    summary: 'A balanced South Island itinerary combining scenic lake towns, gentle hikes, and one unforgettable fjord excursion.',
    highlights: ['Buffer days for alpine weather', 'Family-flexible activity swaps', 'Drive-time realistic routes'],
    days: [
      {
        day: 1,
        title: 'Lake Wakatipu Arrival',
        morning: 'Arrive in Queenstown and collect your rental vehicle or airport shuttle.',
        afternoon: 'Easy walk through Queenstown Gardens along the lakefront.',
        evening: 'Early dinner in town to adjust to local timezone.',
      },
      {
        day: 2,
        title: 'Arrowtown & Gibbston Valley',
        morning: 'Scenic drive to historic Arrowtown for riverside coffee and heritage cottages.',
        afternoon: 'Cycle or tour gentle trails through Gibbston Valley.',
        evening: 'Warm lakeside meal back in Queenstown.',
      },
      {
        day: 3,
        title: 'Glenorchy Scenic Drive',
        morning: 'Trace the dramatic mountain road along Lake Wakatipu to Glenorchy.',
        afternoon: 'Walk the lagoon boardwalk and capture alpine reflections.',
        evening: 'Stargazing from a quiet lake overlook.',
      },
      {
        day: 4,
        title: 'Milford Sound Day Excursion',
        morning: 'Early coach or scenic flight departure into Fiordland National Park.',
        afternoon: 'Fjord cruise past waterfalls and granite cliffs.',
        evening: 'Relaxed recovery evening upon returning to Queenstown.',
      },
      {
        day: 5,
        title: 'Gondola Ridge & Local Markets',
        morning: 'Optional Skyline ridge walk or lake cruise.',
        afternoon: 'Leisurely afternoon for shopping, lakeside spa, or adventure add-ons.',
        evening: 'Celebration dinner overlooking The Remarkables.',
      },
      {
        day: 6,
        title: 'Departure Morning',
        morning: 'Grab artisan pastries and enjoy a final mountain view.',
        afternoon: 'Return rental vehicle and depart Queenstown Airport.',
        evening: 'Safe travels home.',
      },
    ],
  },
];

export const SAMPLE_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote: 'Instead of juggling twelve open tabs and spreadsheets, I shaped a calm five-day Kyoto plan with realistic train times in minutes.',
    author: 'Maya K. (Sample Persona)',
    role: 'Solo Cultural Traveller',
    trip: 'Kyoto, Japan',
  },
  {
    id: 't2',
    quote: 'Being able to ask the assistant for cheaper stays and vegetarian dining without rewriting the entire itinerary felt effortless.',
    author: 'Daniel & Priya R. (Sample Persona)',
    role: 'Weekend & Honeymoon Planners',
    trip: 'Amalfi Coast, Italy',
  },
  {
    id: 't3',
    quote: 'The clear separation between AI suggestions and verified place data immediately earned my trust for planning our family trip.',
    author: 'Thomas H. (Sample Persona)',
    role: 'Family Traveller',
    trip: 'Queenstown, New Zealand',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-guest',
    question: 'Do I need an account to plan a trip?',
    answer: 'No. Guests can explore worldwide destinations, generate itineraries, chat with the AI travel assistant, verify stays and dining, and calculate budgets without registering. Sign in only when you want to permanently save, manage, or share trips.',
  },
  {
    id: 'faq-accuracy',
    question: 'How does WayYouDream AI prevent made-up hotels, restaurants, or hours?',
    answer: 'We separate AI ideation from real-world verification. The AI drafts a structured schedule first, then real location APIs verify names, coordinates, ratings, and opening hours when configured. Any unverified AI suggestion or estimated price is clearly labelled.',
  },
  {
    id: 'faq-budget',
    question: 'How are budgets and international currencies calculated?',
    answer: 'Every total, per-person figure, daily average, and remaining balance is calculated deterministically by application code from validated numeric values—never guessed by an LLM. International ISO currencies are supported without hardcoding any single country.',
  },
  {
    id: 'faq-modify',
    question: 'Can I edit or regenerate parts of my itinerary later?',
    answer: 'Yes. You can add, edit, remove, or reorder activities, regenerate a single day, or ask the conversational AI assistant to adjust pacing, dietary needs, or budget. Proposed AI edits are previewed before being applied.',
  },
  {
    id: 'faq-free',
    question: 'Is WayYouDream AI free to use?',
    answer: 'Yes—WayYouDream AI starts free for worldwide travellers. Our architecture is designed cleanly so optional premium features can be introduced in the future without disrupting your saved trips.',
  },
  {
    id: 'faq-sharing',
    question: 'How do shareable itinerary links protect my privacy?',
    answer: 'Shareable links use unpredictable tokens stored only as cryptographic hashes in the database, with optional expiration and one-click revocation. Public read-only itinerary pages never expose private account details or internal IDs.',
  },
];
