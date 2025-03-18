import EmptyFieldCard from '../EmptyFieldCard';
import { Props } from './types';

const EmptyHometown = ({ onTapAddNow }: Props) => {
  return <EmptyFieldCard field="hometown" onTapAddNow={onTapAddNow} />;
};

export default EmptyHometown;
