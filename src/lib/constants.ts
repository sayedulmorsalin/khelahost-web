export const AppConstants = {
  appName: 'KhelaHost',
  packageId: 'com.sayedulmarsalin.khelahost',
  games: [
    'PUBG Mobile',
    'Free Fire',
    'eFootball',
    'Call of Duty Mobile',
    'Valorant Mobile',
    'Mobile Legends',
    'Clash Royale',
    'Clash of Clans',
  ] as const,

  playerCounts: [16, 32, 50, 100] as const,

  // Official URLs
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://khelahost.netlify.app'
  ).replace(/\/+$/, ''),
  websiteUrl: 'https://khelahost.netlify.app/',
  privacyPolicyUrl: 'https://khelahost.netlify.app/privacy-policy.html',
  termsUrl: 'https://khelahost.netlify.app/terms-and-conditions.html',
  deleteAccountUrl: 'https://khelahost.netlify.app/delete-account.html',
  githubRepoUrl: 'https://github.com/sayedulmorsalin/khelahost',
  effectiveDate: 'December 25, 2026',

  // Unified Coin / Point Economy (Exact match with Flutter app)
  signupBonusCoins: 50,
  hostTournamentCost: 50,
  joinTournamentCost: 50,
  dailyLoginReward: 15,
  watchAdReward: 10,
  maxDailyAdWatches: 5,
  webAdDurationSeconds: 10,

  // 3-hour winner claim submission window
  winnerClaimWindowHours: 3,

  // Payment methods
  paymentMethods: ['bKash', 'Nagad', 'Rocket', 'Upay', 'Bank', 'Other'] as const,

  // Real mobile app icon asset paths
  gameAssetIcons: {
    'PUBG Mobile': '/assets/games/pubg_mobile.png',
    'Free Fire': '/assets/games/free_fire.png',
    eFootball: '/assets/games/efootball.png',
    'Call of Duty Mobile': '/assets/games/cod_mobile.png',
    'Valorant Mobile': '/assets/games/valorant_mobile.png',
    'Mobile Legends': '/assets/games/mobile_legends.png',
    'Clash Royale': '/assets/games/clash_royale.png',
    'Clash of Clans': '/assets/games/clash_of_clans.png',
  } as Record<string, string>,

  // Fallback emojis
  gameIcons: {
    'PUBG Mobile': '🎯',
    'Free Fire': '🔥',
    eFootball: '⚽',
    'Call of Duty Mobile': '💥',
    'Valorant Mobile': '⚡',
    'Mobile Legends': '⚔️',
    'Clash Royale': '👑',
    'Clash of Clans': '🏰',
  } as Record<string, string>,
};

export type GameName = (typeof AppConstants.games)[number];
export type PaymentMethod = (typeof AppConstants.paymentMethods)[number];
