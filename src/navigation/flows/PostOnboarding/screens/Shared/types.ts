export const SharedScreenRoutes = ['SingleMeme'] as const;

export type SharedScreenRoute = typeof SharedScreenRoutes[number];

type ShareableItem = {
  bookmark: boolean;
  id: number;
  shareUrl: string;
  type: 'image' | 'video';
  ugcMemeId?: number;
  url: string;
  bookmarkId?: number;
  isFromFeed?: boolean;
  screen: string;
};
export type SharedScreenStackParamList = {
  SingleMeme: { meme: ShareableItem; onNavigateBack?: (number) => void };
};
