export type Props = {
  variant: 'blue' | 'green';
  matchID?: number;
  humorScore: number;
  matchProfilePhoto: string;
  matchName: string;
  povDetails: {
    postId: number;
    contentUrl: string;
    prompt: string;
  }[];
};
