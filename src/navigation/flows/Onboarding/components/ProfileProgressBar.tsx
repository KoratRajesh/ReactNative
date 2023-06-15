import { ProgressBar } from '@components';

import { useProfileProgress } from '../hooks';

import { colors } from '@foundation';

const PROGRESS_BAR_STROKE = '#82A90C';

const ProfileProgressBar = () => {
  const progress = useProfileProgress(
    (state) => (100 * state.currentStep) / state.totalSteps
  );

  return (
    <ProgressBar
      borderColor={PROGRESS_BAR_STROKE}
      color={colors.tidalGreen}
      progress={progress}
    />
  );
};

export default ProfileProgressBar;
