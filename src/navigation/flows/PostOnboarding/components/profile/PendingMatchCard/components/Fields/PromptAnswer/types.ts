export interface Props {
  prompt: string;
  answer: string;
  variant: 'blue' | 'green';
  index: number;
  matchType?: 'pending' | 'schmooze';
  matchUserPic?: string;
}
