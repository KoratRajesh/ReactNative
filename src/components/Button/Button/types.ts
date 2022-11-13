import { BaseButtonProps } from '@components/Button';

import { variants } from './variants';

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

type Props =
  | VariantButtonProps<'primary'>
  | VariantButtonProps<'secondary'>
  | NoVariantButtonProps;

export type { Props };
