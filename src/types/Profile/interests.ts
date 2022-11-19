interface InterestBaseAttributes {
  externalId: number;
  externalSource: string;
  id: number;
  name: string;
  thumbnailUrl: string;
  title: string;
}

export type Artist = InterestBaseAttributes;
export type Movie = InterestBaseAttributes;
export type TvShow = InterestBaseAttributes;
export type Watchlist = InterestBaseAttributes & { type: string };
