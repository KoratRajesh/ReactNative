import { textVariants } from '@foundation';

export interface Props {
  onSelect: (prompt: BioPromtType) => void;
  showAddBio: boolean;
  showAiMode: boolean;
}

export enum BioPromtType {
  AddBio = 'Add a bio',
  PickPrompt = 'Pick a prompt randomly',
  CreatePrompt = 'Create your own prompt',
  ExplorePrompts = 'Explore all prompts',
  AddPromtAnswer = '',
}

export interface PromptTileProps {
  heading: string;
  icon: React.ReactElement;
  description?: string;
  onPressOption: (option: BioPromtType) => void;
  promptType: BioPromtType;
  headingTextVariant?: keyof typeof textVariants;
  infoTextVariant?: keyof typeof textVariants;
  hideBorder?: boolean;
  variant?: 'green' | 'gray';
}
