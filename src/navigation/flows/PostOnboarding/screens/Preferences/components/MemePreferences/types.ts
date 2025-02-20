export interface Props {
  goToMatchPreferences: () => void;
  vibeSeed?: string;
  removedSeed?: () => void;
  vibeSeedsSectionRef: React.RefObject<SeedRef>;
}

export type SeedRef = {
  getSelectedSeeds: () => number[];
  getSelectedTopics: () => number[];
  isSuptopicChange?: () => boolean;
};
