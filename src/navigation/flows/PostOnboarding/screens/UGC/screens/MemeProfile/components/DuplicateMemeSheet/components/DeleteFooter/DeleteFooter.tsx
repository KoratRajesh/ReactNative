import DeleteButton from '../DeleteButton';
import { Props } from './types';

const DeleteFooter = ({ onPressDelete }: Props) => {
  return <DeleteButton onPressDelete={onPressDelete} />;
};

export default DeleteFooter;
