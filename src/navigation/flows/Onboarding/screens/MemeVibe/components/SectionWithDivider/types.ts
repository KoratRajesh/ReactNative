type SeedItem = {
  id: number;
  isFollowed: boolean;
  name: string;
};

export interface Props {
  title: string;
  seedList: SeedItem[];
  selectedSeedList: Map<number, SeedItem>;
  onToggle: (seed: SeedItem) => void;
}
