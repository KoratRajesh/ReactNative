import { View } from 'react-native';
import { StyledText } from '@schmoozedating/oasis';

import styles from './styles';

const NewMatchesSection = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="h3">
        New Matches
      </StyledText>
      <StyledText style={styles.subHeading} variant="b2-m">
        Make your move before time runs out
      </StyledText>
    </View>
  );
};

export default NewMatchesSection;
