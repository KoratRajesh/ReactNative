import { colors, dimensions } from '@foundation';
import { ReportIcon } from '@components';

import MenuOption from '../MenuOption';
import type { Props } from './types';

const ReportMenuOption = ({ onPressReport, label }: Props) => {
  return (
    <MenuOption
      label={label}
      labelColor={colors.semantics.cinnamonRed}
      icon={
        <ReportIcon color={colors.semantics.cinnamonRed} size={dimensions[4]} />
      }
      onPress={onPressReport}
    />
  );
};

export default ReportMenuOption;
