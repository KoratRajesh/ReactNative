import { ProgressBar } from '@schmoozedating/oasis';

import { useProfileProgress } from '../hooks';

const ProfileProgressBar = () => {
  const progress = useProfileProgress(
    (state) => (100 * state.currentStep) / state.totalSteps
  );

  return <ProgressBar progress={progress} />;
};

export default ProfileProgressBar;
