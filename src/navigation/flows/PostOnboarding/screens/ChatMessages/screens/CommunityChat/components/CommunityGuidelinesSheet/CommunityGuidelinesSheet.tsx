import { HighlightedText, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { colors } from '@foundation';

const options = [
  {
    text: `This group is anonymous. You will be using a unique handle to maintain anonymity.`,
    coloredWords: [`anonymous`],
    color: colors.primary.yaleBlue,
  },
  {
    text: `This is a safe space for the women of Schmooze. Be nice and be respectful to all, good vibes only!`,
    coloredWords: [`safe space`],
    color: colors.primary.yaleBlue,
  },
  {
    text: `Don't spam or send any promotional content.`,
    coloredWords: [`Don't spam`],
    color: colors.primary.yaleBlue,
  },
];

const CommunityGuidelinesSheet = () => {
  const renderedOptions = options.map((option) => {
    return (
      <View key={option.text} style={styles.option}>
        <StyledText
          style={{ color: colors.typography.onyx }}
          variant="b2-m"
        >{`\u2022`}</StyledText>
        <HighlightedText
          colorVariant="b2-b"
          normalColor={colors.typography.onyx}
          style={{ flex: 1 }}
          variant="b2-m"
          {...option}
        />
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
