import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const LabelValueField = ({ label, value }: Props) => {
  return (
    <Stack gap={dimensions[2]}>
      <StyledText style={styles.label} variant="b1-m">
        {label}
      </StyledText>
      <StyledText style={styles.value} variant="h4">
        {value}
      </StyledText>
    </Stack>
  );
};

export default LabelValueField;
