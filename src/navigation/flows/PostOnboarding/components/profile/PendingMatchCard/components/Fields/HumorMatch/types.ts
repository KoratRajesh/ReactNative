export type Props = {
  variant: 'blue' | 'green';
  humorScore: number;
  matchProfilePhoto: string;
  matchName: string;
  matchID: number;
  povDetails: {
    postId: number;
    contentUrl: string;
    prompt: string;
  }[];
};
