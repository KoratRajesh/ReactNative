import { textVariants } from '@foundation';

export interface Props {
  onSubmit: (feedback: string) => void;
  isLoading: boolean;
  title?: string;
  showSubtitle?: boolean;
  titleVariant?: keyof typeof textVariants;
  placeholder?: string;
  baseButtonLabel?: string;
  onBackPress?: () => void;
}
