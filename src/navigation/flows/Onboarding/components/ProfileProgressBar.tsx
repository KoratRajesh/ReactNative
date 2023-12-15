import { ProgressBar } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const ProfileProgressBar = ({ progress: profileProgress }: Props) => {
  return (
    <ProgressBar
      borderColor={colors.fernGreen}
      color={colors.tidalGreen}
      progress={(profileProgress * 100) / 11}
    />
  );
};

export default ProfileProgressBar;
