import { MatchUgcMemes } from '@api/v3/matches/types';
export type FooterType = 'schmoozedYou_compliment' | 'pendingMatch_compliment';
export type Props = {
  footerType: FooterType;
  currentIndex: number;
  memes?: MatchUgcMemes[];
  profileNudgePrompted?: boolean; // not related to ugc
};
export type IComplimentFooter = {
  onPressCompliment: () => void;
};
