export interface AppAssetsData {
  gifs: GifAssets;
  lotties: LottieAssets;
  other: OtherAssets;
  meta: MetaLinks;
}

export interface GifAssets {
  cancelCat: string;
  moderation: string;
  'unlock-people': string;
  catfish: string;
  'dating-min': string;
  'meme-vibe-min': string;
  studying: string;
  working: string;
  'onboarding-hi-min': string;
  'age-blocker': string;
  waiting: string;
  people: string;
  notification: string;
  'underage-denied': string;
  incognito: string;
}

export interface LottieAssets {
  floating_gift: string;
  'publish-on-memeverse': string;
  'publish-to-my-profile': string;
  its_a_match: string;
  'meme-fue-one-v1': string;
  'meme-fue-two': string;
  'meme-fue-three': string;
  schmooze_snooze: string;
  premium: string;
  'fresh-start-loader': string;
  'green-shimmer': string;
  'yellow-shimmer': string;
  'blue-shimmer': string;
  'random-dice': string;
}

export interface OtherAssets {
  Schmooze_stories: string;
  'user-placeholder': string;
  'verification-demo-video': string;
  'verification-demo-loader': string;
  'emma-dummy-profile': string;
  'new-contact-icon': string;
  'pause-account.gif': string;
  'freshStart.gif': string;
  'found-someone.gif': string;
  'schmooze-boo': string;
  'launched-cities-17': string;
  'music-loading': string;
  'ugc-fc-badge': string;
  'movies-loading': string;
  flyingDodge: string;
  leaves: string;
  profile_bg: string;
  meme_preference: string;
  match_preference: string;
  profile_setup: string;
  'underage-blocker': string;
  'two-x-men': string;
  'two-x-women': string;
  'two-x-nb': string;
  'two-x-wave': string;
  'two-x-exhausted': string;
  'app-blocker-logo': string;
  'support-logo': string;
  'schmooze-boo-dp': string;
  sydney_video: string;
}
export interface MetaLinks {
  mediaServerUrl: string;
  schmoozeSocials: {
    instagram: string;
    youtube: string;
    linkedin: string;
    x: string;
  };
  faq: string;
  privacyPolicy: string;
  tnc: string;
  appStores: {
    apple: string;
    google: string;
  };
}
