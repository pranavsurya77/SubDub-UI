/**
 * Brand → simpleicons slug mapping.
 * Pulled live from https://cdn.simpleicons.org/{slug}?viewbox=auto
 * If the name is unknown the UI falls back to a colored chip with the
 * merchant's initials.
 *
 * Keys are lowercase, match-any-substring against the subscription name.
 */

import type { Category } from './types.js';

const SLUGS: Record<string, string> = {
  netflix: 'netflix',
  spotify: 'spotify',
  'apple music': 'applemusic',
  applemusic: 'applemusic',
  'apple fitness': 'apple',
  'fitness+': 'apple',
  youtube: 'youtube',
  'youtube premium': 'youtube',
  'youtube music': 'youtube',
  prime: 'amazon',
  'amazon prime': 'amazon',
  'prime video': 'amazon',
  disney: 'disney',
  'disney+': 'disney',
  hotstar: 'disney',
  hulu: 'hulu',
  hbo: 'hbo',
  max: 'hbo',
  peacock: 'peacock',
  paramount: 'paramount',
  showtime: 'showtime',
  crunchyroll: 'crunchyroll',
  vimeo: 'vimeo',
  tidal: 'tidal',
  deezer: 'deezer',
  audible: 'audible',
  kindle: 'amazon',
  twitch: 'twitch',
  zee5: 'zee5',
  sonyliv: 'sonyliv',
  jiocinema: 'jio',
  voot: 'voot',
  plex: 'plex',
  mubi: 'mubi',
  'discovery+': 'discovery',
  figma: 'figma',
  notion: 'notion',
  slack: 'slack',
  github: 'github',
  gitlab: 'gitlab',
  bitbucket: 'bitbucket',
  jira: 'jira',
  linear: 'linear',
  asana: 'asana',
  trello: 'trello',
  monday: 'mondaydotcom',
  clickup: 'clickup',
  basecamp: 'basecamp',
  miro: 'miro',
  framer: 'framer',
  webflow: 'webflow',
  canva: 'canva',
  dropbox: 'dropbox',
  'google drive': 'googledrive',
  drive: 'googledrive',
  onedrive: 'microsoftonedrive',
  evernote: 'evernote',
  bear: 'bear',
  obsidian: 'obsidian',
  roam: 'roamresearch',
  logseq: 'logseq',
  '1password': '1password',
  lastpass: 'lastpass',
  bitwarden: 'bitwarden',
  nordvpn: 'nordvpn',
  expressvpn: 'expressvpn',
  surfshark: 'surfshark',
  proton: 'proton',
  'proton vpn': 'protonvpn',
  zoom: 'zoom',
  teams: 'microsoftteams',
  meet: 'googlemeet',
  googlemeet: 'googlemeet',
  gmeet: 'googlemeet',
  loom: 'loomloom',
  grammarly: 'grammarly',
  deepl: 'deepl',
  chatgpt: 'openai',
  openai: 'openai',
  claude: 'anthropic',
  anthropic: 'anthropic',
  midjourney: 'midjourney',
  runway: 'runwayml',
  elevenlabs: 'elevenlabs',
  perplexity: 'perplexity',
  jetbrains: 'jetbrains',
  intellij: 'jetbrains',
  webstorm: 'jetbrains',
  pycharm: 'jetbrains',
  sublime: 'sublimetext',
  vscode: 'visualstudiocode',
  'visual studio': 'visualstudio',
  'microsoft 365': 'microsoft',
  'office 365': 'microsoft',
  microsoft: 'microsoft',
  google: 'google',
  'google one': 'googleone',
  'google workspace': 'googleworkspace',
  linkedin: 'linkedin',
  'linkedin premium': 'linkedin',
  udemy: 'udemy',
  coursera: 'coursera',
  edx: 'edx',
  skillshare: 'skillshare',
  masterclass: 'masterclass',
  pluralsight: 'pluralsight',
  duolingo: 'duolingo',
  brilliant: 'brilliant',
  khan: 'khanacademy',
  byju: 'byjus',
  unacademy: 'unacademy',
  codecademy: 'codecademy',
  egghead: 'eggheadio',
  'frontend masters': 'frontendmasters',
  dataquest: 'dataquest',
  datacamp: 'datacamp',
  memrise: 'memrise',
  babbel: 'babbel',
  busuu: 'busuu',
  iversity: 'iversity',
  futurelearn: 'futurelearn',
  xbox: 'xbox',
  'xbox game pass': 'xbox',
  'game pass': 'xbox',
  playstation: 'playstation',
  psn: 'playstation',
  'ps plus': 'playstation',
  steam: 'steam',
  epic: 'epicgames',
  'epic games': 'epicgames',
  riot: 'riotgames',
  blizzard: 'blizzard',
  'battle.net': 'blizzard',
  nintendo: 'nintendo',
  'nintendo switch online': 'nintendo',
  ea: 'ea',
  ubisoft: 'ubisoft',
  'ubisoft+': 'ubisoft',
  rockstar: 'rockstargames',
  gog: 'gogdotcom',
  humble: 'humblebundle',
  itchio: 'itchio',
  geforce: 'nvidia',
  geforcenow: 'nvidia',
  'shadow pc': 'shadow',
  discord: 'discord',
  'discord nitro': 'discord',
  genshin: 'genshinimpact',
  minecraft: 'minecraft',
  nike: 'nike',
  adidas: 'adidas',
  peloton: 'peloton',
  strava: 'strava',
  fitbit: 'fitbit',
  garmin: 'garmin',
  'class pass': 'classpass',
  classpass: 'classpass',
  equinox: 'equinox',
  whoop: 'whoop',
  reebok: 'reebok',
  lululemon: 'lululemon',
  underarmour: 'underarmour',
  myfitnesspal: 'myfitnesspal',
  headspace: 'headspace',
  calm: 'calm',
  betterhelp: 'betterhelp',
  talkspace: 'talkspace',
  noom: 'noom',
  comcast: 'comcast',
  xfinity: 'xfinity',
  atnt: 'att',
  'at&t': 'att',
  verizon: 'verizon',
  't-mobile': 'tmobile',
  tmobile: 'tmobile',
  airtel: 'airtel',
  jio: 'jio',
  vodafone: 'vodafone',
  spectrum: 'spectrum',
  cox: 'cox',
  aws: 'amazonwebservices',
  'amazon web services': 'amazonwebservices',
  azure: 'microsoftazure',
  gcp: 'googlecloud',
  'google cloud': 'googlecloud',
  'digital ocean': 'digitalocean',
  digitalocean: 'digitalocean',
  linode: 'linode',
  heroku: 'heroku',
  vercel: 'vercel',
  netlify: 'netlify',
  cloudflare: 'cloudflare',
  godaddy: 'godaddy',
  namecheap: 'namecheap',
  squarespace: 'squarespace',
  wix: 'wix',
  wordpress: 'wordpress',
  shopify: 'shopify',
  bigcommerce: 'bigcommerce',
  quickbooks: 'intuit',
  turbotax: 'intuit',
  mint: 'intuit',
  freshbooks: 'freshbooks',
  wave: 'waveapps',
  geico: 'geico',
  progressive: 'progressive',
  allstate: 'allstate',
  statefarm: 'statefarm',
  liberty: 'libertymutual',
  usaa: 'usaa',
};

export function brandSlug(name: string = ''): string | null {
  const lower = name.toLowerCase();
  for (const key of Object.keys(SLUGS)) {
    if (lower.includes(key)) return SLUGS[key];
  }
  return null;
}

/**
 * Build a brand logo URL. Uses the official jsdelivr CDN for the simple-icons
 * npm package, which is more reliable than cdn.simpleicons.org (which has had
 * rate-limiting and slug-availability issues recently).
 */
export function brandLogoUrl(name: string, { color = 'currentColor' }: { color?: string } = {}): string | null {
  const slug = brandSlug(name);
  if (!slug) return null;
  return `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;
}

const CATEGORY_TINT: Record<Category, string> = {
  entertainment: '#f4a3c4',
  productivity:  '#bca4ec',
  education:     '#a4c4ec',
  gaming:        '#f4a3a3',
  sports:        '#f4cfa3',
  utilities:     '#a3d4c4',
  other:         '#a8acb3',
};

export function categoryTint(category: Category | string): string {
  return CATEGORY_TINT[category as Category] || CATEGORY_TINT.other;
}

export function categoryColor(category: Category | string, { dark = false }: { dark?: boolean } = {}): string {
  if (dark) {
    return ({
      entertainment: '#f06ea4',
      productivity:  '#9d83ff',
      education:     '#5b9bff',
      gaming:        '#e96666',
      sports:        '#e2a14b',
      utilities:     '#5fb1b4',
      other:         '#9ba3a8',
    } as Record<string, string>)[category as string] || CATEGORY_TINT.other;
  }
  return categoryTint(category);
}

/**
 * Original brand colors (used for the colored brand icons — white SVG on a
 * brand-colored background). Falls back to category tints for unknown names.
 */
const BRAND_COLORS: Record<string, string> = {
  netflix: '#E50914',
  spotify: '#1DB954',
  youtube: '#FF0000',
  'apple music': '#FA243C',
  applemusic: '#FA243C',
  'youtube premium': '#FF0000',
  'youtube music': '#FF0000',
  prime: '#1399FF',
  'amazon prime': '#1399FF',
  'amazon prime video': '#1399FF',
  'prime video': '#1399FF',
  'amazon music unlimited': '#00A8E1',
  'amazon music': '#00A8E1',
  disney: '#113CCF',
  'disney+': '#113CCF',
  hotstar: '#113CCF',
  hulu: '#1CE783',
  hbo: '#6A1B9A',
  max: '#0046FF',
  paramount: '#0064FF',
  peacock: '#FF7F32',
  crunchyroll: '#F47521',
  vimeo: '#1AB7EA',
  tidal: '#000000',
  deezer: '#A238FF',
  audible: '#F8991C',
  twitch: '#9146FF',
  notion: '#0A0A0A',
  figma: '#F24E1E',
  slack: '#4A154B',
  github: '#181717',
  'github copilot': '#181717',
  gitlab: '#FC6D26',
  jira: '#0052CC',
  linear: '#5E6AD2',
  asana: '#F06A6A',
  trello: '#0079BF',
  clickup: '#7B68EE',
  miro: '#FFD02F',
  framer: '#0055FF',
  webflow: '#4353FF',
  canva: '#00C4CC',
  dropbox: '#0061FF',
  'google drive': '#4285F4',
  onedrive: '#0078D4',
  evernote: '#00A82D',
  '1password': '#0572EC',
  lastpass: '#D32D27',
  bitwarden: '#175DDC',
  nordvpn: '#4687FF',
  expressvpn: '#DA3940',
  surfshark: '#1DB4D8',
  proton: '#6D4AFF',
  'proton vpn': '#6D4AFF',
  zoom: '#2D8CFF',
  teams: '#4B53BC',
  'google meet': '#00897B',
  meet: '#00897B',
  loom: '#625DF5',
  grammarly: '#15C39A',
  deepl: '#0F2B46',
  chatgpt: '#10A37F',
  openai: '#10A37F',
  claude: '#D97757',
  anthropic: '#D97757',
  midjourney: '#1A1A1A',
  perplexity: '#1A1A1A',
  jetbrains: '#000000',
  vscode: '#007ACC',
  'visual studio code': '#007ACC',
  'microsoft 365': '#0078D4',
  'microsoft 365 personal': '#0078D4',
  'office 365': '#0078D4',
  microsoft: '#5E5E5E',
  google: '#4285F4',
  'google one': '#4285F4',
  'google one (100gb)': '#4285F4',
  'google workspace': '#4285F4',
  linkedin: '#0A66C2',
  'linkedin premium': '#0A66C2',
  apple: '#0A0A0A',
  'apple tv+': '#0A0A0A',
  'apple fitness+': '#0A0A0A',
  'apple fitness': '#0A0A0A',
  icloud: '#0A0A0A',
  'icloud+ (200gb)': '#0A0A0A',
  'icloud+': '#0A0A0A',
  'amazon prime (annual)': '#1399FF',
  udemy: '#A435F0',
  coursera: '#0056D2',
  'coursera plus': '#0056D2',
  edx: '#02262B',
  skillshare: '#1F3A5F',
  masterclass: '#C73E1D',
  pluralsight: '#F15A29',
  duolingo: '#58CC02',
  'duolingo super': '#58CC02',
  brilliant: '#FF7A1A',
  xbox: '#107C10',
  'xbox game pass ultimate': '#107C10',
  'xbox game pass': '#107C10',
  playstation: '#003791',
  'playstation plus': '#003791',
  steam: '#171a21',
  epic: '#313131',
  'epic games': '#313131',
  riot: '#D32936',
  blizzard: '#00A8E1',
  nintendo: '#E60012',
  'nintendo switch online': '#E60012',
  ea: '#000000',
  'ea play': '#000000',
  ubisoft: '#000000',
  'discord nitro': '#5865F2',
  discord: '#5865F2',
  minecraft: '#62B47A',
  genshin: '#4A4A4A',
  'adobe creative cloud': '#FA0F00',
  'adobe creative cloud (all apps)': '#FA0F00',
  nike: '#111111',
  'nike training club premium': '#111111',
  adidas: '#000000',
  peloton: '#DF1E2D',
  'peloton app': '#DF1E2D',
  strava: '#FC4C02',
  'strava premium': '#FC4C02',
  fitbit: '#00B0B9',
  'fitbit premium': '#00B0B9',
  garmin: '#000000',
  'planet fitness': '#000000',
  'planet fitness (black card)': '#000000',
  'amazon web services': '#FF9900',
  aws: '#FF9900',
  azure: '#0078D4',
  'google cloud': '#4285F4',
  gcp: '#4285F4',
  'digital ocean': '#0080FF',
  digitalocean: '#0080FF',
  cloudflare: '#F38020',
  vercel: '#000000',
  netlify: '#00C7B7',
  godaddy: '#1BDBDB',
  shopify: '#7AB55C',
  squarespace: '#000000',
  wix: '#0C6EFC',
  wordpress: '#21759B',
  costco: '#E31837',
  'costco membership': '#E31837',
  paypal: '#003087',
};

const KEYWORD_CATEGORY: Array<[RegExp, Category]> = [
  [/netflix|spotify|hulu|disney|hbo|max|paramount|peacock|youtube|apple\s?tv|crunchyroll|vimeo|tidal|deezer|audible|amazon\s?music|peacock/, 'entertainment'],
  [/figma|notion|slack|github|gitlab|adobe|canva|chatgpt|grammarly|1password|nordvpn|expressvpn|bitwarden|dropbox|google\s?one|icloud|microsoft\s?365|zoom|teams|meet|loom|anthropic|claude|deepl|midjourney|perplexity|jetbrains/, 'productivity'],
  [/udemy|coursera|edx|skillshare|masterclass|pluralsight|duolingo|brilliant|khan|byju|unacademy|codecademy|egghead|linkedin\s?learning/, 'education'],
  [/xbox|playstation|steam|epic|riot|blizzard|nintendo|ea|ubisoft|rockstar|gog|discord|humble|itchio|genshin/, 'gaming'],
  [/nike|adidas|peloton|strava|fitbit|garmin|class\s?pass|equinox|whoop|reebok|lululemon|underarmour|myfitnesspal|costco/, 'sports'],
];

export function brandColor(name: string = ''): string {
  const lower = name.toLowerCase().trim();
  for (const key of Object.keys(BRAND_COLORS)) {
    if (lower.includes(key)) return BRAND_COLORS[key];
  }
  for (const [pattern, cat] of KEYWORD_CATEGORY) {
    if (pattern.test(lower)) return CATEGORY_TINT[cat];
  }
  return CATEGORY_TINT.other;
}

export function isDarkColor(color: string): boolean {
  if (!color) return false;
  const hex = color.replace('#', '').trim();
  let r = 0, g = 0, b = 0;
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else if (hex.length === 6) {
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  } else {
    return false;
  }
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 90;
}

export interface CategoryOption {
  id: Category;
  label: string;
}

export const CATEGORY_LIST: CategoryOption[] = [
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'productivity',  label: 'Productivity' },
  { id: 'education',     label: 'Education' },
  { id: 'gaming',        label: 'Gaming' },
  { id: 'sports',        label: 'Sports' },
  { id: 'utilities',     label: 'Utilities' },
  { id: 'other',         label: 'Other' },
];

export interface FrequencyOption {
  id: 'daily' | 'weekly' | 'monthly' | 'yearly';
  label: string;
  short: string;
}

export const FREQUENCY_LIST: FrequencyOption[] = [
  { id: 'daily',   label: 'Daily',   short: '/day' },
  { id: 'weekly',  label: 'Weekly',  short: '/wk' },
  { id: 'monthly', label: 'Monthly', short: '/mo' },
  { id: 'yearly',  label: 'Yearly',  short: '/yr' },
];

/**
 * "Popular" subscription templates. Used in the Add form as a dropdown.
 * `category` and `plans` help the form pre-fill the category, price, and plan
 * dropdown when one is chosen.
 */
export interface PopularTemplate {
  name: string;
  category: Category;
  price: number;
  currency: 'USD' | 'INR' | 'EUR';
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  plans: string[];
}

export const POPULAR_TEMPLATES: PopularTemplate[] = [
  { name: 'Netflix',                     category: 'entertainment', price: 15.49, currency: 'USD', frequency: 'monthly', plans: ['Basic with Ads', 'Standard', 'Premium'] },
  { name: 'Disney+',                     category: 'entertainment', price: 15.99, currency: 'USD', frequency: 'monthly', plans: ['Basic', 'Premium'] },
  { name: 'Amazon Prime Video',          category: 'entertainment', price:  8.99, currency: 'USD', frequency: 'monthly', plans: ['With Ads', 'Standard'] },
  { name: 'Hulu',                        category: 'entertainment', price:  9.99, currency: 'USD', frequency: 'monthly', plans: ['With Ads', 'No Ads', 'Live TV'] },
  { name: 'Max (HBO)',                   category: 'entertainment', price: 16.99, currency: 'USD', frequency: 'monthly', plans: ['With Ads', 'Standard', 'Ultimate'] },
  { name: 'Apple TV+',                   category: 'entertainment', price:  9.99, currency: 'USD', frequency: 'monthly', plans: ['Standard'] },
  { name: 'Paramount+',                  category: 'entertainment', price: 12.99, currency: 'USD', frequency: 'monthly', plans: ['Essential', 'With Showtime'] },
  { name: 'Peacock',                     category: 'entertainment', price:  7.99, currency: 'USD', frequency: 'monthly', plans: ['Premium', 'Premium Plus'] },
  { name: 'YouTube Premium',             category: 'entertainment', price: 13.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Family', 'Student'] },
  { name: 'Crunchyroll',                 category: 'entertainment', price:  7.99, currency: 'USD', frequency: 'monthly', plans: ['Fan', 'Mega Fan', 'Ultimate Fan'] },
  { name: 'Spotify Premium',              category: 'entertainment', price: 11.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Duo', 'Family', 'Student'] },
  { name: 'Apple Music',                 category: 'entertainment', price: 10.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Family', 'Student'] },
  { name: 'YouTube Music',               category: 'entertainment', price: 10.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Family', 'Student'] },
  { name: 'Tidal',                       category: 'entertainment', price: 10.99, currency: 'USD', frequency: 'monthly', plans: ['HiFi', 'HiFi Plus'] },
  { name: 'Amazon Music Unlimited',      category: 'entertainment', price: 10.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Family', 'Single Device', 'Student'] },
  { name: 'PlayStation Plus',            category: 'gaming',        price: 17.99, currency: 'USD', frequency: 'monthly', plans: ['Essential', 'Extra', 'Premium'] },
  { name: 'Xbox Game Pass Ultimate',     category: 'gaming',        price: 19.99, currency: 'USD', frequency: 'monthly', plans: ['Console', 'PC', 'Ultimate'] },
  { name: 'Nintendo Switch Online',     category: 'gaming',        price:  3.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Family'] },
  { name: 'EA Play',                     category: 'gaming',        price:  5.99, currency: 'USD', frequency: 'monthly', plans: ['EA Play', 'EA Play Pro'] },
  { name: 'Discord Nitro',               category: 'gaming',        price:  9.99, currency: 'USD', frequency: 'monthly', plans: ['Nitro', 'Nitro Basic'] },
  { name: 'Google One (100GB)',          category: 'productivity',  price:  2.99, currency: 'USD', frequency: 'monthly', plans: ['100 GB', '200 GB', '2 TB', '5 TB', '10 TB', '30 TB'] },
  { name: 'iCloud+ (200GB)',             category: 'productivity',  price:  2.99, currency: 'USD', frequency: 'monthly', plans: ['50 GB', '200 GB', '2 TB', '6 TB', '12 TB'] },
  { name: 'Dropbox Plus',                category: 'productivity',  price: 11.99, currency: 'USD', frequency: 'monthly', plans: ['Plus', 'Family', 'Professional', 'Standard', 'Advanced', 'Enterprise'] },
  { name: 'Microsoft 365 Personal',      category: 'productivity',  price:  6.99, currency: 'USD', frequency: 'monthly', plans: ['Personal', 'Family', 'Basic', 'Standard'] },
  { name: 'Notion Plus',                 category: 'productivity',  price: 10.00, currency: 'USD', frequency: 'monthly', plans: ['Free', 'Plus', 'Business', 'Enterprise'] },
  { name: 'Adobe Creative Cloud (All Apps)', category: 'productivity', price: 59.99, currency: 'USD', frequency: 'monthly', plans: ['Photography', 'Single App', 'All Apps', 'Teams'] },
  { name: 'Canva Pro',                   category: 'productivity',  price: 12.99, currency: 'USD', frequency: 'monthly', plans: ['Pro', 'Teams', 'Education'] },
  { name: 'ChatGPT Plus',                category: 'productivity',  price: 20.00, currency: 'USD', frequency: 'monthly', plans: ['Free', 'Plus', 'Team', 'Pro', 'Enterprise'] },
  { name: 'GitHub Copilot',              category: 'productivity',  price: 10.00, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Business', 'Enterprise'] },
  { name: 'LinkedIn Premium',            category: 'productivity',  price: 39.99, currency: 'USD', frequency: 'monthly', plans: ['Career', 'Business', 'Sales Navigator', 'Recruiter Lite'] },
  { name: 'Duolingo Super',              category: 'productivity',  price: 12.99, currency: 'USD', frequency: 'monthly', plans: ['Super', 'Family', 'Teams'] },
  { name: 'Coursera Plus',               category: 'productivity',  price: 59.00, currency: 'USD', frequency: 'monthly', plans: ['Plus', 'Professional Certificate', 'MasterTrack'] },
  { name: 'Grammarly Premium',           category: 'productivity',  price: 12.00, currency: 'USD', frequency: 'monthly', plans: ['Premium', 'Business', 'Enterprise'] },
  { name: '1Password',                   category: 'productivity',  price:  2.99, currency: 'USD', frequency: 'monthly', plans: ['Individual', 'Families', 'Teams', 'Business', 'Enterprise'] },
  { name: 'NordVPN',                     category: 'productivity',  price: 12.99, currency: 'USD', frequency: 'monthly', plans: ['Standard', 'Plus', 'Complete', 'Ultra'] },
  { name: 'Peloton App',                 category: 'sports',        price: 12.99, currency: 'USD', frequency: 'monthly', plans: ['App One', 'App All-Access'] },
  { name: 'Strava Premium',              category: 'sports',        price: 11.99, currency: 'USD', frequency: 'monthly', plans: ['Premium'] },
  { name: 'Planet Fitness (Black Card)', category: 'sports',        price: 24.99, currency: 'USD', frequency: 'monthly', plans: ['Classic', 'Black Card'] },
  { name: 'Fitbit Premium',              category: 'sports',        price:  9.99, currency: 'USD', frequency: 'monthly', plans: ['Standard', 'Family'] },
  { name: 'Nike Training Club Premium',  category: 'sports',        price: 14.99, currency: 'USD', frequency: 'monthly', plans: ['Premium', 'Family'] },
  { name: 'Amazon Prime (Annual)',       category: 'entertainment', price: 139.00, currency: 'USD', frequency: 'yearly', plans: ['Monthly', 'Annual'] },
  { name: 'Costco Membership',           category: 'sports',        price: 65.00, currency: 'USD', frequency: 'yearly', plans: ['Gold Star', 'Business', 'Executive'] },
];
