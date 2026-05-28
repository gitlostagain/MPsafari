/**
 * @fileoverview Tiger reserve data for all 9 Madhya Pradesh tiger reserves.
 * Park IDs are verified against the official MPOnline forest booking portal.
 * Data includes zone details, pricing, timings, safari types, and booking URLs.
 *
 * @module data/reserves
 * @see https://forest.mponline.gov.in
 */

/**
 * @typedef {Object} Zone
 * @property {string} id - Unique zone identifier
 * @property {string} name - Display name of the zone
 * @property {string} gate - Entry gate name
 */

/**
 * @typedef {Object} SafariType
 * @property {string} type - Safari vehicle type identifier
 * @property {string} label - Human-readable label
 * @property {number} capacity - Number of tourists per vehicle
 * @property {string} icon - Emoji icon for display
 */

/**
 * @typedef {Object} PriceTier
 * @property {number} weekday - Weekday price in INR
 * @property {number} weekend - Weekend price in INR
 */

/**
 * @typedef {Object} Pricing
 * @property {PriceTier} indian - Pricing for Indian nationals
 * @property {PriceTier} foreign - Pricing for foreign nationals
 */

/**
 * @typedef {Object} ShiftTiming
 * @property {string} entry - Entry time window
 * @property {string} exit - Exit time window
 */

/**
 * @typedef {Object} Timings
 * @property {ShiftTiming} morning - Morning safari shift
 * @property {ShiftTiming} evening - Evening safari shift
 */

/**
 * @typedef {Object} Season
 * @property {string} open - Season opening date
 * @property {string} close - Season closing date
 * @property {boolean} monsoonClosed - Whether the reserve closes during monsoon
 */

/**
 * @typedef {Object} Reserve
 * @property {string} id - Unique slug identifier
 * @property {string} parkId - MPOnline portal park ID
 * @property {string} name - Full official name
 * @property {string} shortName - Abbreviated name for UI pills/badges
 * @property {string} district - Administrative district(s)
 * @property {string} state - State (always 'Madhya Pradesh')
 * @property {string} area - Total area with unit
 * @property {number} established - Year of establishment/notification
 * @property {string} tigerCount - Approximate tiger population
 * @property {string} description - 2-3 sentence marketing description
 * @property {string} image - Relative path to reserve image
 * @property {'active'|'limited'|'coming-soon'} status - Booking availability status
 * @property {{ core: Zone[], buffer: Zone[] }} zones - Core and buffer zone details
 * @property {SafariType[]} safariTypes - Available safari vehicle types
 * @property {Pricing} pricing - Entry pricing by nationality and day type
 * @property {Timings} timings - Morning and evening shift timings
 * @property {Season} season - Operating season details
 * @property {string} weeklyOff - Weekly closure schedule
 * @property {string} bookingUrl - Direct MPOnline booking URL
 * @property {string[]} highlights - Key attractions and features
 */

/**
 * Complete data for all 9 Madhya Pradesh tiger reserves.
 * Ordered by MPOnline park ID (numeric first, then alphabetical codes).
 * @type {Reserve[]}
 */
export const reserves = [
  // ──────────────────────────────────────────────────
  // 1. Bandhavgarh National Park (Park ID: 1)
  // ──────────────────────────────────────────────────
  {
    id: 'bandhavgarh',
    parkId: '1',
    name: 'Bandhavgarh Tiger Reserve',
    shortName: 'Bandhavgarh',
    district: 'Umaria',
    state: 'Madhya Pradesh',
    area: '1536 sq km',
    established: 1968,
    tigerCount: '80+',
    description:
      'Bandhavgarh boasts the highest density of Bengal tigers in the world. ' +
      'The ancient fort atop the hill and the iconic white tigers make it one of India\'s ' +
      'most sought-after wildlife destinations.',
    image: 'images/bandhavgarh.png',
    status: 'active',
    importantNotes: [
      { text: 'Mobile phones are strictly prohibited inside all core zones (Tala, Magadhi, Khitauli). Devices must be deposited at the gate before entry.', type: 'warning' },
      { text: 'Premium Tatkal booking opens 7 days prior at 11:00 AM. Standard advance booking opens 120 days prior at 11:00 AM.', type: 'info' },
      { text: 'Cancellation charges: 0% (30+ days), 50% (15–29 days), 75% (1–14 days). MPOnline service charge of ₹100 is non-refundable.', type: 'info' },
      { text: 'Arrive at the gate at least 30 minutes before your scheduled safari. Late arrivals may forfeit their permit.', type: 'warning' },
    ],
    zones: {
      core: [
        { id: 'tala', name: 'Tala', gate: 'Tala Gate' },
        { id: 'magadhi', name: 'Magadhi', gate: 'Magadhi Gate' },
        { id: 'khitauli', name: 'Khitauli', gate: 'Khitauli Gate' },
      ],
      buffer: [
        { id: 'dhamokhar', name: 'Dhamokhar', gate: 'Dhamokhar Gate' },
        { id: 'johila', name: 'Johila', gate: 'Johila Gate' },
        { id: 'panpatha', name: 'Panpatha', gate: 'Panpatha Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 8500, weekend: 9500 },
      foreign: { weekday: 13500, weekend: 15000 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=1',
    highlights: [
      'Highest tiger density of any national park in India',
      'Ancient Bandhavgarh Fort with Vishnu reclining statue',
      'Excellent sighting probability — over 60% on a 3-day visit',
      'Home to leopards, sloth bears, and over 250 bird species',
    ],
  },

  // ──────────────────────────────────────────────────
  // 2. Kanha National Park (Park ID: 2)
  // ──────────────────────────────────────────────────
  {
    id: 'kanha',
    parkId: '2',
    name: 'Kanha Tiger Reserve',
    shortName: 'Kanha',
    district: 'Mandla / Balaghat',
    state: 'Madhya Pradesh',
    area: '1945 sq km',
    established: 1955,
    tigerCount: '90+',
    description:
      'Kanha is the inspiration behind Rudyard Kipling\'s "The Jungle Book" and is ' +
      'home to the rare hard-ground barasingha (swamp deer). Its sweeping sal forests ' +
      'and vast meadows offer some of India\'s most cinematic safari experiences.',
    image: 'images/kanha.png',
    status: 'active',
    importantNotes: [
      { text: 'Vehicle and guide charges are INCLUDED in the online permit price — no additional payment required at the gate. This differs from most other parks.', type: 'info' },
      { text: 'Canter (20-seater bus) safaris are available at Kanha and Mukki zones only. Book via the correct gate (Khatia / Mukki / Sarhi).', type: 'info' },
      { text: 'Once issued, permits are non-refundable, non-transferable, and non-cancellable.', type: 'warning' },
      { text: 'Arrival at gate at least 30 minutes before scheduled time is mandatory. Buffer zone safaris may remain open during monsoon — check current status.', type: 'info' },
    ],
    zones: {
      core: [
        { id: 'kanha', name: 'Kanha', gate: 'Khatia Gate' },
        { id: 'kisli', name: 'Kisli', gate: 'Khatia Gate' },
        { id: 'mukki', name: 'Mukki', gate: 'Mukki Gate' },
        { id: 'sarhi-khatiya', name: 'Sarhi (Entry Gate Khatiya)', gate: 'Khatia Gate' },
        { id: 'sarhi-sarhi', name: 'Sarhi (Entry Gate Sarhi)', gate: 'Sarhi Gate' },
      ],
      buffer: [
        { id: 'khapa', name: 'Khapa', gate: 'Khapa Gate' },
        { id: 'khatia', name: 'Khatia', gate: 'Khatia Gate' },
        { id: 'phen', name: 'Phen', gate: 'Phen Gate' },
        { id: 'sijora', name: 'Sijora', gate: 'Sijora Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
      { type: 'canter', label: 'Canter Safari', capacity: 16, icon: '🚌' },
    ],
    pricing: {
      indian: { weekday: 9000, weekend: 10000 },
      foreign: { weekday: 13500, weekend: 15000 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=2',
    highlights: [
      'The real-life setting of Rudyard Kipling\'s "The Jungle Book"',
      'Only habitat of the endangered hard-ground barasingha',
      'Sprawling meadows ideal for tiger photography',
      'Canter safaris available for larger groups',
    ],
  },

  // ──────────────────────────────────────────────────
  // 3. Panna National Park (Park ID: 3)
  // ──────────────────────────────────────────────────
  {
    id: 'panna',
    parkId: '3',
    name: 'Panna Tiger Reserve',
    shortName: 'Panna',
    district: 'Panna / Chhatarpur',
    state: 'Madhya Pradesh',
    area: '576 sq km',
    established: 1981,
    tigerCount: '55+',
    description:
      'Panna is a remarkable tiger conservation success story — its population was ' +
      'restored from zero through reintroduction. The stunning Ken River gorge and ' +
      'Raneh Falls offer unique boat safari experiences alongside jeep drives.',
    image: 'images/panna.png',
    status: 'active',
    importantNotes: [
      { text: 'Vehicle and guide charges are SEPARATE and must be paid in cash at the safari gate — they are not included in the online permit fee.', type: 'warning' },
      { text: 'Zone cannot be changed after booking. Rescheduling requires forfeiture of the original permit amount.', type: 'warning' },
      { text: 'Boat safari on the Ken River is seasonal and subject to river water levels. Verify availability before travel.', type: 'info' },
    ],
    zones: {
      core: [
        { id: 'akola-core', name: 'Akola(Core)', gate: 'Akola Gate' },
        { id: 'hinouta', name: 'Hinouta', gate: 'Hinouta Gate' },
        { id: 'madla', name: 'Madla', gate: 'Madla Gate' },
      ],
      buffer: [
        { id: 'akola', name: 'Akola', gate: 'Akola Gate' },
        { id: 'jinna', name: 'Jinna', gate: 'Jinna Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
      { type: 'boat', label: 'Boat Safari (Ken River)', capacity: 8, icon: '🚤' },
    ],
    pricing: {
      indian: { weekday: 7500, weekend: 8500 },
      foreign: { weekday: 12000, weekend: 13500 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=3',
    highlights: [
      'Incredible tiger reintroduction success — from 0 to 55+ tigers',
      'Boat safaris on the scenic Ken River gorge',
      'Proximity to UNESCO World Heritage Site Khajuraho',
      'Vulture conservation program with nesting cliffs',
    ],
  },

  // ──────────────────────────────────────────────────
  // 4. Pench National Park (Park ID: 4)
  // ──────────────────────────────────────────────────
  {
    id: 'pench',
    parkId: '4',
    name: 'Pench Tiger Reserve',
    shortName: 'Pench',
    district: 'Seoni / Chhindwara',
    state: 'Madhya Pradesh',
    area: '758 sq km',
    established: 1975,
    tigerCount: '60+',
    description:
      'Pench straddles the Madhya Pradesh–Maharashtra border and is another landscape ' +
      'linked to "The Jungle Book." Its teak forests and Pench River draw diverse wildlife ' +
      'including wild dogs, leopards, and large herds of chital and sambar.',
    image: 'images/pench.png',
    status: 'active',
    importantNotes: [
      { text: 'Morning safari entry time may be revised seasonally (e.g., 7:30 AM in winter months). Check the official portal for the current schedule before travel.', type: 'warning' },
      { text: 'Touria (Turia) gate is the most popular and books out fastest. Karmajhiri and Jhamtara gates offer better last-minute availability.', type: 'info' },
      { text: 'Zone cannot be changed after booking. Forfeiture of permit amount applies if rebooking is needed.', type: 'warning' },
    ],
    zones: {
      core: [
        { id: 'touria', name: 'Touria', gate: 'Touria Gate' },
        { id: 'karmajhiri', name: 'Karmajhiri', gate: 'Karmajhiri Gate' },
        { id: 'jhamtara', name: 'Jhamtara', gate: 'Jhamtara Gate' },
      ],
      buffer: [
        { id: 'khawasa', name: 'Khawasa', gate: 'Khawasa Gate' },
        { id: 'khumbhpani', name: 'Khumbhpani', gate: 'Khumbhpani Gate' },
        { id: 'masurnala', name: 'Masurnala', gate: 'Masurnala Gate' },
        { id: 'rukhad', name: 'Rukhad', gate: 'Rukhad Gate' },
        { id: 'teliya', name: 'Teliya', gate: 'Teliya Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 8000, weekend: 9000 },
      foreign: { weekday: 13000, weekend: 14500 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=4',
    highlights: [
      'One of India\'s top destinations for wild dog sightings',
      'Scenic teak and mixed deciduous forests along the Pench River',
      'Cross-border tiger corridor with Maharashtra\'s Pench reserve',
      'Excellent bird diversity with over 285 recorded species',
    ],
  },

  // ──────────────────────────────────────────────────
  // 5. Satpura Tiger Reserve (Park ID: 5)
  // ──────────────────────────────────────────────────
  {
    id: 'satpura',
    parkId: '5',
    name: 'Satpura Tiger Reserve',
    shortName: 'Satpura',
    district: 'Narmadapuram',
    state: 'Madhya Pradesh',
    area: '1427 sq km',
    established: 1981,
    tigerCount: '50+',
    description:
      'Satpura is India\'s hidden gem — the only tiger reserve offering walking safaris, ' +
      'canoe rides on the Denwa River, and rugged terrain with deep gorges. Low tourist ' +
      'density makes it the perfect off-the-beaten-path destination.',
    image: 'images/satpura.png',
    status: 'active',
    importantNotes: [
      { text: 'Madhai Gate access requires crossing the Denwa River by boat — factor extra transit time into your travel plan.', type: 'warning' },
      { text: 'Boat / canoe safaris on the Denwa River and walking safaris require separate permits — they are NOT covered by the standard jeep safari booking.', type: 'info' },
      { text: 'If you arrive more than 1 hour late for your scheduled time, your permit is automatically cancelled — no refund applies.', type: 'warning' },
      { text: 'Churna (Bheemkund) zone: in certain cases, private pollution-free vehicles may be permitted at standard buffer rates if registered vehicles are unavailable.', type: 'info' },
    ],
    zones: {
      core: [
        { id: 'bheemkund-churna', name: 'Bheemkund(Churna)', gate: 'Churna Gate' },
        { id: 'madhai', name: 'Madhai', gate: 'Madhai Gate' },
        { id: 'mallupura', name: 'Mallupura', gate: 'Mallupura Gate' },
        { id: 'panaarpani-pachmarhi', name: 'Panaarpani(Pachmarhi)', gate: 'Pachmarhi Gate' },
      ],
      buffer: [
        { id: 'bheemkund-kapildhara', name: 'Bheemkund(Kapildhara)', gate: 'Kapildhara Gate' },
        { id: 'bineka', name: 'Bineka', gate: 'Bineka Gate' },
        { id: 'burgodi-pipariya', name: 'Burgodi (Pipariya)', gate: 'Pipariya Gate' },
        { id: 'jamani-dev', name: 'Jamani Dev', gate: 'Jamani Dev Gate' },
        { id: 'parsapani', name: 'Parsapani', gate: 'Parsapani Gate' },
        { id: 'tamia-delakhari', name: 'Tamia Delakhari', gate: 'Delakhari Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
      { type: 'boat', label: 'Boat Safari (Denwa River)', capacity: 8, icon: '🚤' },
      { type: 'walking', label: 'Walking Safari', capacity: 4, icon: '🥾' },
    ],
    pricing: {
      indian: { weekday: 7000, weekend: 8000 },
      foreign: { weekday: 11000, weekend: 12500 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=5',
    highlights: [
      'Only Indian tiger reserve offering walking safaris',
      'Boat and canoe safaris on the serene Denwa River',
      'Dramatically low tourist density for exclusive experiences',
      'Ancient rock shelters and cave paintings within the reserve',
    ],
  },

  // ──────────────────────────────────────────────────
  // 6. Sanjay-Dubri Tiger Reserve (Park ID: STR)
  // ──────────────────────────────────────────────────
  {
    id: 'sanjay-dubri',
    parkId: 'STR',
    name: 'Sanjay-Dubri Tiger Reserve',
    shortName: 'Sanjay-Dubri',
    district: 'Sidhi / Singrauli',
    state: 'Madhya Pradesh',
    area: '812 sq km',
    established: 2008,
    tigerCount: '30+',
    description:
      'Sanjay-Dubri is an emerging tiger habitat in the Vindhyan landscape, forming a ' +
      'critical corridor connecting tiger populations across central India. Its unspoiled ' +
      'sal and bamboo forests provide a tranquil and crowd-free safari experience.',
    image: 'images/sanjay-dubri.png',
    status: 'active',
    importantNotes: [
      { text: 'Private vehicles are NOT permitted inside any zone. All safaris use authorized Forest Department jeeps only — no exceptions.', type: 'warning' },
      { text: 'Safari vehicles do NOT provide hotel pickup or drop — you must arrange your own transport to the park gate.', type: 'info' },
      { text: 'Prohibited items: disposable plastics, firearms, explosives, and audio devices. Wear light-colored clothing; avoid strong perfumes.', type: 'info' },
    ],
    zones: {
      core: [
        { id: 'dubri', name: 'Dubri', gate: 'Dubri Gate' },
        { id: 'bastua', name: 'Bastua', gate: 'Bastua Gate' },
      ],
      buffer: [
        { id: 'badkadol', name: 'Badkadol', gate: 'Badkadol Gate' },
        { id: 'gadduha', name: 'Gadduha', gate: 'Gadduha Gate' },
        { id: 'koilary', name: 'Koilary', gate: 'Koilary Gate' },
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 6000, weekend: 7000 },
      foreign: { weekday: 10000, weekend: 11000 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=STR',
    highlights: [
      'Key corridor connecting Bandhavgarh and Palamu tiger populations',
      'Rich sal and bamboo forests of the Vindhyan range',
      'Low tourist footfall — ideal for offbeat wildlife enthusiasts',
      'Sanjay Dhara waterfall and Son River scenery within the reserve',
    ],
  },

  // ──────────────────────────────────────────────────
  // 7. Ratapani Tiger Reserve (Park ID: RTR)
  // ──────────────────────────────────────────────────
  {
    id: 'ratapani',
    parkId: 'RTR',
    name: 'Ratapani Tiger Reserve',
    shortName: 'Ratapani',
    district: 'Raisen',
    state: 'Madhya Pradesh',
    area: '824 sq km',
    established: 2013,
    tigerCount: '15+',
    description:
      'Located near Bhopal, Ratapani is the state capital\'s closest tiger reserve. ' +
      'Home to the UNESCO World Heritage Bhimbetka rock shelters, it blends prehistoric ' +
      'heritage with emerging tiger conservation in dry deciduous forests.',
    image: 'images/ratapani.png',
    status: 'limited',
    importantNotes: [
      { text: 'CRITICAL: Ratapani bookings do NOT support cancellation, add-on, or rescheduling. Book only when you are certain of your visit — no refunds under any circumstances.', type: 'warning' },
      { text: 'The park season closes on June 15 (not June 30 like other reserves). Plan your visit accordingly.', type: 'warning' },
      { text: 'Vehicle and guide charges are SEPARATE and must be paid in cash at the park counter.', type: 'info' },
      { text: 'Only Jhiri and Delawadi zones are available for online booking. Bhimbetka area entry may require an offline/on-site permit.', type: 'info' },
    ],
    zones: {
      core: [
        { id: 'delawadi', name: 'Delawadi', gate: 'Delawadi Gate' },
        { id: 'jhiri', name: 'Jhiri', gate: 'Jhiri Gate' },
      ],
      buffer: [
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 5000, weekend: 6000 },
      foreign: { weekday: 9000, weekend: 10000 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 15', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=RTR',
    highlights: [
      'Closest tiger reserve to Bhopal — just 50 km away',
      'UNESCO Bhimbetka rock shelters with 30,000-year-old cave paintings',
      'Emerging tiger corridor connecting central Indian habitats',
      'Dry deciduous landscape with seasonal waterholes attracting wildlife',
    ],
  },

  // ──────────────────────────────────────────────────
  // 8. Veerangana Durgavati Tiger Reserve (Park ID: 6)
  // ──────────────────────────────────────────────────
  {
    id: 'veerangana-durgavati',
    parkId: '6',
    name: 'Veerangana Durgavati Tiger Reserve',
    shortName: 'Durgavati',
    district: 'Damoh / Sagar / Narsimhapur',
    state: 'Madhya Pradesh',
    area: '2340 sq km',
    established: 2022,
    tigerCount: '8+',
    description:
      'The newest and largest tiger reserve in Madhya Pradesh, Veerangana Durgavati is ' +
      'named after the legendary Gond queen. It forms a vital corridor between Panna and ' +
      'Satpura, and tourism infrastructure is currently under development.',
    image: 'images/veerangana-durgavati.png',
    status: 'coming-soon',
    zones: {
      core: [
        { id: 'bina', name: 'Bina', gate: 'Bina Gate' },
        { id: 'hinoti', name: 'Hinoti', gate: 'Hinoti Gate' },
      ],
      buffer: [
      ]
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 0, weekend: 0 },
      foreign: { weekday: 0, weekend: 0 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl: 'https://forest.mponline.gov.in/Search.aspx?park=6',
    highlights: [
      'Largest tiger reserve in Madhya Pradesh at 2340 sq km',
      'Critical corridor linking Panna and Satpura tiger landscapes',
      'Named after the valiant Gond queen Rani Durgavati',
      'Tourism infrastructure currently under development',
    ],
  },

  // ──────────────────────────────────────────────────
  // 9. Madhav National Park (Park ID: MNP)
  // ──────────────────────────────────────────────────
  {
    id: 'madhav',
    parkId: 'MNP',
    name: 'Madhav National Park',
    shortName: 'Madhav',
    district: 'Shivpuri',
    state: 'Madhya Pradesh',
    area: '354 sq km',
    established: 2025,
    tigerCount: '5+',
    description:
      'Declared a tiger reserve in March 2025, Madhav is built around the scenic ' +
      'Sakhya Sagar and Madhav Sagar lakes — former Scindia royal hunting grounds. ' +
      'It aims to become a key northern corridor for tiger dispersal in the state.',
    image: 'images/madhav.png',
    status: 'coming-soon',
    zones: {
      core: [
        { id: 'sakhya sagar', name: 'Sakhya Sagar', gate: 'Sakhya Sagar Gate' },
        { id: 'madhav sagar', name: 'Madhav Sagar', gate: 'Madhav Sagar Gate' },
      ],
      buffer: [],
    },
    safariTypes: [
      { type: 'jeep', label: 'Jeep Safari', capacity: 6, icon: '🚙' },
    ],
    pricing: {
      indian: { weekday: 0, weekend: 0 },
      foreign: { weekday: 0, weekend: 0 },
    },
    timings: {
      morning: { entry: '5:30 AM - 6:30 AM', exit: '10:30 AM - 11:30 AM' },
      evening: { entry: '2:30 PM - 3:30 PM', exit: '5:30 PM - 6:30 PM' },
    },
    season: { open: 'October 1', close: 'June 30', monsoonClosed: true },
    weeklyOff: 'Wednesday afternoon',
    bookingUrl:
      'https://forest.mponline.gov.in/Tier2Forest/SelectTripCategoryEntryNew.aspx?T=Tier2&ParkID=MNP',
    highlights: [
      'Newly declared tiger reserve (March 2025) in historic Shivpuri',
      'Picturesque Sakhya Sagar and Madhav Sagar lakes',
      'Former Scindia royal hunting grounds with George Castle viewpoint',
      'Potential northern tiger dispersal corridor for Madhya Pradesh',
    ],
  },
  // ──────────────────────────────────────────────────
  // 10. Mukundpur White Tiger Safari
  // ──────────────────────────────────────────────────
  {
    id: 'mukundpur',
    parkId: 'MUK',
    name: 'Mukundpur White Tiger Safari',
    shortName: 'Mukundpur',
    district: 'Rewa',
    state: 'Madhya Pradesh',
    area: '25 sq km',
    established: 2016,
    tigerCount: 'N/A',
    description:
      'Home to the majestic white tigers, Mukundpur Safari offers a unique opportunity to see these rare felines in a naturalistic habitat, celebrating the legacy of Mohan, the first white tiger found in Rewa.',
    image: 'images/mukundpur.png',
    status: 'active',
    zones: {
      core: [
        { id: 'safari zone', name: 'Safari Zone', gate: 'Main Gate' },
      ],
      buffer: [],
    },
    safariTypes: [
      { type: 'bus', label: 'Safari Bus', capacity: 20, icon: '🚌' },
    ],
    pricing: {
      indian: { weekday: 250, weekend: 250 },
      foreign: { weekday: 1000, weekend: 1000 },
    },
    timings: {
      morning: { entry: '9:00 AM - 1:00 PM', exit: '1:00 PM - 2:00 PM' },
      evening: { entry: '2:00 PM - 4:30 PM', exit: '4:30 PM - 5:30 PM' },
    },
    season: { open: 'Year Round', close: 'Year Round', monsoonClosed: false },
    weeklyOff: 'Wednesday',
    bookingUrl:
      'https://forest.mponline.gov.in/Search.aspx?park=mukundpur',
    highlights: [
      'White Tiger Safari',
      'Zoological Park',
      'Legacy of the Maharajas of Rewa',
    ],
  },
];

/**
 * @typedef {Object} Alert
 * @property {string} icon - Emoji icon for the alert
 * @property {string} text - Alert message text
 * @property {'warning'|'info'} type - Severity level
 */

/**
 * Recent regulatory alerts and rule changes for the 2025-26 safari season.
 * These should be displayed prominently to users before booking.
 * @type {Alert[]}
 */
export const recentAlerts = [
  {
    icon: '📵',
    text: 'Mobile phones banned in all core zones (Supreme Court directive). Deposit at the gate before entry.',
    type: 'warning',
  },
  {
    icon: '💰',
    text: '10% price hike on park entry tickets from July 1, 2025 (MP Govt. Order no F 14-82-1988 dated 22/10/24).',
    type: 'warning',
  },
  {
    icon: '⏰',
    text: 'Advance booking opens 120 days prior at 11:00 AM. Tatkal opens 7 days prior. Single-seat opens 1 day prior at 2:00 PM.',
    type: 'info',
  },
  {
    icon: '🔄',
    text: 'Cancellation policy: 0% charge (30+ days), 50% (15–29 days), 75% (1–14 days). ₹100 MPOnline service fee is always non-refundable.',
    type: 'info',
  },
  {
    icon: '🎫',
    text: 'All safaris must be pre-booked online. No walk-in permits. Permits are non-transferable. Carry original govt. ID used during booking.',
    type: 'info',
  },
  {
    icon: '🚪',
    text: 'Arrive at the park gate at least 30 minutes before your scheduled safari time. Late arrivals forfeit their permit.',
    type: 'warning',
  },
  {
    icon: '🚫',
    text: 'Parks closed every Wednesday afternoon (no evening safaris). Also closed on Holi and Diwali.',
    type: 'info',
  },
];
