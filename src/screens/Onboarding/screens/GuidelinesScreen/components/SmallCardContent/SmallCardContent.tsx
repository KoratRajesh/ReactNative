import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const SmallCardContent = ({ description, icon, title }: Props) => {
  return (
    <Stack direction="row" gap={dimensions[3]} style={styles.wrapper}>
      <Stack gap={dimensions[3]} style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h3">
          {title}
        </StyledText>
        <StyledText style={styles.description} variant="b2-m">
          {description}
        </StyledText>
      </Stack>
      {icon}
    </Stack>
  );
};

export { SmallCardContent };
