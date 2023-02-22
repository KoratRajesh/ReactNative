import { View } from 'react-native';

import { Divider, StyledText } from '@components';

import styles from './styles';

const NewMatchesSection = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.heading} variant="h3">
          New Matches
        </StyledText>
        <StyledText style={styles.subHeading} variant="b2-m">
          Make your move before time runs out
        </StyledText>
      </View>
      <Divider />
    </View>
  );
};

export default NewMatchesSection;
