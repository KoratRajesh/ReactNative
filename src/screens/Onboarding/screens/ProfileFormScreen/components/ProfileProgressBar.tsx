import { ProgressBar } from '@components';
import { useProfileProgress } from '../hooks';

const ProfileProgressBar = () => {
  const progress = useProfileProgress((state) => state.progress);

  return <ProgressBar progress={progress} />;
};

export { ProfileProgressBar };
