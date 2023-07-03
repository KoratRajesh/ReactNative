export type Props = {
  variant: 'blue' | 'green';
  humorScore: number;
  matchProfilePhoto: string;
  matchName: string;
  povDetails: {
    postId: number;
    contentUrl: string;
    prompt: string;
  }[];
};
