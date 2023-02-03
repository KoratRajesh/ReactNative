import { ProgressBar, Stack, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { Props } from './types';

const ProfileProgressBar = ({ percentComplete }: Props) => {
  return (
    <Stack direction="row" gap={dimensions[2]} style={styles.wrapper}>
      <ProgressBar color={colors.comicYellow} progress={percentComplete} />
      <StyledText variant="b2-m">{percentComplete}%</StyledText>
    </Stack>
  );
};

export default ProfileProgressBar;
