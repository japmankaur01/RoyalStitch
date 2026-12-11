const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const images = {
  hero: u("photo-1560066984-138dadb4c035", 2000),
  heroSecondary: u("photo-1522337360788-8b13dee7a37e", 2000),
  intro: u("photo-1595476108010-b4d1f102b1b1", 1200),
  about: u("photo-1516975080664-ed2fc6a32937", 1200),
  spa: u("photo-1540555700478-4be289fbecef", 1200),
  nails: u("photo-1604654894610-df63bc536371", 1200),
  makeup: u("photo-1487412720507-e7ab37603c6f", 1200),
  hair: u("photo-1562322140-8baeececf3df", 1200),
  skin: u("photo-1570172619644-dfd03ed5d881", 1200),
  bridal: u("photo-1583001931096-959e9a1a6223", 1200),
  interior: u("photo-1600948836101-f9ffda59d250", 1400),
  interior2: u("photo-1580618672591-eb180b1a973f", 1400),
  products: u("photo-1599305090598-fe179d501227", 1200),
  hands: u("photo-1591343395902-1adcb454c4e2", 1200),
  salon2: u("photo-1560869713-7d0a29430803", 1400),
  portrait1: u("photo-1494790108377-be9c29b29330", 600),
  portrait2: u("photo-1500648767791-00dcc994a43e", 600),
  portrait3: u("photo-1534528741775-53994a69daeb", 600),
  portrait4: u("photo-1517841905240-472988babdf9", 600),
  portrait5: u("photo-1506794778202-cad84cf45f1d", 600),
  portrait6: u("photo-1531123897727-8f129e1688ce", 600),
  gallery: [
    u("photo-1522338140262-f46f5913618a", 900),
    u("photo-1633681926022-84c23e8cb2d6", 900),
    u("photo-1595475207225-428b62bda831", 900),
    u("photo-1519699047748-de8e457a634e", 900),
    u("photo-1526045478516-99145907023c", 900),
    u("photo-1591343395902-1adcb454c4e2", 900),
  ],
} as const;

export const stylistImages = [
  images.portrait1,
  images.portrait2,
  images.portrait3,
  images.portrait4,
  images.portrait5,
  images.portrait6,
];
