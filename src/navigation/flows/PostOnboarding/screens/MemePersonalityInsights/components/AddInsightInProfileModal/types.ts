export interface Props {
  insightText: string;
  graphic: string;
  gradient: string[];
  onTapAdd: () => void;
  onClose: () => void;
  from: 'FTUE' | 'All' | 'Thats me' | 'To review';
  autoAdd?: boolean;
}
