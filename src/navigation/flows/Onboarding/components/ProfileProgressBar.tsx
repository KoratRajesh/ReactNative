import { ProgressBar } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const ProfileProgressBar = ({ progress: profileProgress }: Props) => {
  return (
    <ProgressBar
      backgroundColor={colors._newColors.divider.dividerBlueDiv}
      borderColor={colors._newColors.common.transparent}
      color={colors._newColors.primary.yaleBlue}
      progress={(profileProgress * 100) / 11}
      variant="sm"
    />
  );
};

export default ProfileProgressBar;
