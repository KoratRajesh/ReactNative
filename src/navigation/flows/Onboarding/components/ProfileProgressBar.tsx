import { ProgressBar } from '@components';

import { useProfileProgress } from '../hooks';

import { colors } from '@foundation';

const ProfileProgressBar = () => {
  const progress = useProfileProgress(
    (state) => (100 * state.currentStep) / state.totalSteps
  );
  console.log(progress);

  return (
    <ProgressBar
      borderColor={colors.fernGreen}
      color={colors.tidalGreen}
      progress={progress}
    />
  );
};

export default ProfileProgressBar;
