import { Pressable } from 'react-native';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';

const MatchGuideTip = () => {
  const navigateToMatchGuide = () => {
    console.log('navigateToMatchGuide');
  };
  return (
    <Pressable style={styles.wrapper} onPress={navigateToMatchGuide}>
      <StyledText>❤️</StyledText>
      <StyledText variant="b2-m">How do you match on Schmooze?</StyledText>
      <ArrowIcon color={colors.blueTypo} />
    </Pressable>
  );
};

export default MatchGuideTip;
