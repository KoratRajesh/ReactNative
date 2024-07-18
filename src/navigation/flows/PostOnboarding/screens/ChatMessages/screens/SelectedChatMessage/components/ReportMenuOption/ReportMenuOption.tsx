import { colors, dimensions } from '@foundation';
import MenuOption from '../MenuOption';
import { ReportIcon } from '@components';

const ReportMenuOption = ({ onPressReport }) => {
  return (
    <MenuOption
      icon={<ReportIcon color={colors.common.black} size={dimensions[4]} />}
      label={'Report'}
      onPress={onPressReport}
    />
  );
};

export default ReportMenuOption;
