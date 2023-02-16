import type { BaseButtonProps } from '../BaseButton';

import type variants from './variants';

type Variants = keyof typeof variants;
type BaseProps = Omit<
  BaseButtonProps,
  | 'backgroundColor'
  | 'disabledBackgroundColor'
  | 'pressedBackgroundColor'
  | 'contentColor'
>;

interface VariantButtonProps<V extends Variants> extends BaseProps {
  variant: V;
  colorScheme: keyof typeof variants[V];
}

interface NoVariantButtonProps extends BaseProps {
  variant?: null;
  colorScheme?: null;
}

export type Props =
  | VariantButtonProps<'primary'>
  | VariantButtonProps<'secondary'>
  | NoVariantButtonProps;

export type VariantColors = {
  backgroundColor: string;
  contentColor: string;
  disabledBackgroundColor: string;
  pressedBackgroundColor: string;
};
