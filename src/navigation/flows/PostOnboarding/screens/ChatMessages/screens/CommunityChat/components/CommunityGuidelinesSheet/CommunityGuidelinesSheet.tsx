import { View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

const options = [
  `This group is anonymous. You will be using a unique handle to maintain anonymity.`,
  `This is a safe space for the women of Schmooze. Be nice and be respectful to all, good vibes only!`,
  `Don't spam or send any promotional content.`,
];
const CommunityGuidelinesSheet = () => {
  const renderedOptions = options.map((option) => {
    return (
      <View key={option} style={styles.option}>
        <StyledText variant="b2-m">{`\u2022`}</StyledText>
        <StyledText variant="b2-m">{option}</StyledText>
      </View>
    );
  });
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Little things you should know</StyledText>
      {renderedOptions}
    </View>
  );
};

export default CommunityGuidelinesSheet;
