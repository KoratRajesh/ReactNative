export interface Props {
  onSelect: (prompt: BioPromtType) => void;
  isForEdit: boolean;
  showAddBio: boolean;
}

export enum BioPromtType {
  AddBio,
  PickPrompt,
  CreatePrompt,
  ExplorePrompts,
  AddPromtAnswer,
}
