export type Props = {
  imageSource: string;
  ugcData: {
    rightSwipes: string;
    badgeUrl: string;
    liveMemes: string;
    rank: number;
    state: string;
    type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  };
  matchName: string;
};
