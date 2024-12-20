import { ProgressBar } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const ProfileProgressBar = ({ progress: profileProgress }: Props) => {
  return (
    <ProgressBar
      backgroundColor={colors.divider.dividerBlueDiv}
      borderColor={colors.common.transparent}
      color={colors.primary.yaleBlue}
      progress={(profileProgress * 100) / 13}
      variant="sm"
    />
  );
};

export default ProfileProgressBar;
