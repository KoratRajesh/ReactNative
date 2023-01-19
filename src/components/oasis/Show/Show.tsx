import { Props } from './types';

const Show = ({ children, when, fallback }: Props) => {
  return when ? children : fallback;
};

export { Show };
