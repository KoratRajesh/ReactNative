interface InterestBaseAttributes {
  externalSource: string;
  id: number;
  name: string;
  thumbnailUrl: string;
  title: string;
}

type RegisteredArtist = InterestBaseAttributes & {
  externalId: string;
};
type RegisteredWatchlistItem = InterestBaseAttributes & {
  externalId: number;
  type: 'movies' | 'tv_shows';
  subtype: string;
  regions: number[];
};

type UnregisteredArtist = Omit<RegisteredArtist, 'id'>;
type UnregisteredWatchlistItem = Omit<RegisteredWatchlistItem, 'id'>;

type Artist = RegisteredArtist | UnregisteredArtist;
type WatchlistItem = RegisteredWatchlistItem | UnregisteredWatchlistItem;

type Interest = Artist | WatchlistItem;

export type {
  Artist,
  Interest,
  RegisteredArtist,
  RegisteredWatchlistItem,
  UnregisteredArtist,
  UnregisteredWatchlistItem,
  WatchlistItem,
};
