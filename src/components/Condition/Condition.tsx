import { Props } from './types';

const Condition = ({ children, isTrue, fallback }: Props) => {
  return isTrue ? children : fallback;
};

export { Condition };
