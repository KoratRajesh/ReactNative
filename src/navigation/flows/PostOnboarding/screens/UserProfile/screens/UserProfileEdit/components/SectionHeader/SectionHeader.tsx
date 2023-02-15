import { View } from 'react-native';
import { StyledText } from '@schmoozedating/oasis';

import styles from './styles';

import { Props } from './types';

const SectionHeader = ({ heading, subHeading }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="h4">
        {heading}
      </StyledText>
      <StyledText style={styles.subHeading} variant="b2-m">
        {subHeading}
      </StyledText>
    </View>
  );
};

export default SectionHeader;
