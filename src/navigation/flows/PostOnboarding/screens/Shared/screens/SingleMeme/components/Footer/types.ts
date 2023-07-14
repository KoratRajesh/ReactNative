export type Props = {
  meme: {
    id: number;
    shareUrl: string;
    type: 'image' | 'video';
    bookmark: boolean;
  };
  deleteMeme: () => void;
};
