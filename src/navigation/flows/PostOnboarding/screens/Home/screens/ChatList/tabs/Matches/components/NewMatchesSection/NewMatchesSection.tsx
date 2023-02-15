import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

const NewMatchesSection = () => {
  return (
    <Stack gap={dimensions[1]}>
      <StyledText style={styles.heading} variant="h3">
        New Matches
      </StyledText>
      <StyledText style={styles.subHeading} variant="b2-m">
        Make your move before time runs out
      </StyledText>
    </Stack>
  );
};

export default NewMatchesSection;
