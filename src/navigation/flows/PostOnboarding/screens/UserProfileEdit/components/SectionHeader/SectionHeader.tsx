import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const SectionHeader = ({ heading, subHeading }: Props) => {
  return (
    <Stack gap={dimensions[1]}>
      <StyledText style={styles.heading} variant="h4">
        {heading}
      </StyledText>
      <StyledText style={styles.subHeading} variant="b2-m">
        {subHeading}
      </StyledText>
    </Stack>
  );
};

export default SectionHeader;
