export interface Props {
  onSelect: (prompt: BioPromtType) => void;
  isForEdit: boolean;
  showAddBio: boolean;
}

export enum BioPromtType {
  AddBio = 'Add a bio',
  PickPrompt = 'Pick a prompt randomly',
  CreatePrompt = 'Create your own prompt',
  ExplorePrompts = 'Explore all prompts',
  AddPromtAnswer = '',
}
