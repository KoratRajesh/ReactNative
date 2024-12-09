export interface Props {
  onSelect: (prompt: BioPromtType) => void;
  isForEdit: boolean;
}

export enum BioPromtType {
  AddBio,
  PickPrompt,
  CreatePrompt,
  ExplorePrompts,
  AddPromtAnswer,
}
