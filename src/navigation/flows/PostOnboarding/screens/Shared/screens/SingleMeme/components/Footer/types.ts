export type Props = {
  meme: {
    id: number;
    shareUrl: string;
    type: 'image' | 'video';
    bookmark: boolean;
    ugcMemeId?: number;
  };
  deleteMeme: () => void;
};
