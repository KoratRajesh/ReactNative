import { ProgressBar, Stack, StyledText } from '@components';

import { useUserDetailsPercentComplete } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

const ProfileProgressBar = () => {
  const { percentComplete } = useUserDetailsPercentComplete();

  return (
    <Stack direction="row" gap={dimensions[2]} style={styles.wrapper}>
      <ProgressBar color={colors.comicYellow} progress={percentComplete} />
      <StyledText style={styles.text} variant="b2-m">
        {percentComplete}%
      </StyledText>
    </Stack>
  );
};

export default ProfileProgressBar;
