import MenuOption from '../MenuOption';
import { CopyIcon } from '@components';

const CopyMenuOption = ({ onPressCopy }) => {
  return <MenuOption icon={<CopyIcon />} label="Copy" onPress={onPressCopy} />;
};

export default CopyMenuOption;
