import { Chip, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const PromptSuggestionBox = () => {
  const topics = [
    'Health and Wellness',
    'Dating trends',
    'Online Dating Etiquette',
    'Travel plans',
    'Monetising hobbies',
  ];

  const renderedOptions = topics?.map((pronoun) => {
    return (
      <Chip
        key={pronoun}
        isSelected={false}
        label={pronoun}
        onChange={() => {}}
      />
    );
  });
  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        borderRadius: 12,
        gap: 12,
        padding: 24,
        alignItems: 'center',
      }}
    >
      <FastImage />
      <StyledText variant="h1">{`Hi Ayush!`}</StyledText>
      <StyledText variant="b2-m">How can I make your day better?</StyledText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: dimensions[3],
        }}
      >
        {renderedOptions}
      </View>
    </View>
  );
};

export default PromptSuggestionBox;
