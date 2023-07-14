export const SharedScreenRoutes = ['SingleMeme'] as const;

export type SharedScreenRoute = typeof SharedScreenRoutes[number];

type ShareableItem = {
  id: number;
  type: 'image' | 'video';
  shareUrl: string;
  url: string;
};
export type SharedScreenStackParamList = {
  SingleMeme: { meme: ShareableItem };
};
