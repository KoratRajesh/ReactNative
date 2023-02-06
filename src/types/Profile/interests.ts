interface InterestBaseAttributes {
  externalSource: string;
  id: number;
  name: string;
  thumbnailUrl: string;
  title: string;
}

export type RegisteredArtist = InterestBaseAttributes & {
  externalId: string;
};
export type RegisteredWatchlistItem = InterestBaseAttributes & {
  externalId: number;
  type: 'movies' | 'tv_shows';
};

export type UnregisteredArtist = Omit<RegisteredArtist, 'id'>;
export type UnregisteredWatchlistItem = Omit<RegisteredWatchlistItem, 'id'>;

export type Artist = RegisteredArtist | UnregisteredArtist;
export type WatchlistItem = RegisteredWatchlistItem | UnregisteredWatchlistItem;

export type Interest = Artist | WatchlistItem;
