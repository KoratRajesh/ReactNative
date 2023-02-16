import { dimensions, textVariants } from '@foundation';

const sizes = {
  lg: {
    buttonHeight: dimensions[7],
    fontVariant: 'b1-m',
  },
  md: {
    buttonHeight: dimensions[6],
    fontVariant: 'b2-m',
  },
  sm: {
    buttonHeight: dimensions[5.5],
    fontVariant: 'c1-m',
  },
} satisfies Record<
  string,
  {
    buttonHeight: number;
    fontVariant: keyof typeof textVariants;
  }
>;

export default sizes;
