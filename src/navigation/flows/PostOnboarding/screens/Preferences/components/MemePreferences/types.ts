export interface Props {
  vibeSeed?: string;
  removedSeed?: () => void;
  vibeSeedsSectionRef: React.RefObject<SeedRef>;
  openPrefModal: boolean;
  setSwipeEnabled: React.Dispatch<React.SetStateAction<boolean>>;
}

export type SeedRef = {
  getSelectedSeeds: () => number[];
  getSelectedTopics: () => number[];
  isSuptopicChange?: () => boolean;
};
