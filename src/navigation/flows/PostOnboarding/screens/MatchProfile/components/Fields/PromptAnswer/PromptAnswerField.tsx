import { View } from 'react-native';

import { Image } from 'expo-image';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const PromptAnswerField = ({ answer, prompt, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'blue' ? colors.paleBlue : colors.darkGreen,
  };
  const source =
    variant === 'blue'
      ? require('@images/common/quoteBlue.webp')
      : require('@images/common/quoteGreen.webp');
  return (
    <View style={[styles.innerWrapper, backgroundStyles]}>
      <Image
        // resizeMethod="scale"
        resizeMode="contain"
        source={source}
        style={styles.quoteImage}
      />

      <StyledText style={styles.prompt} variant="b2-m">
        {prompt}
      </StyledText>
      <StyledText style={styles.answer} variant="h4">
        {answer}
      </StyledText>
    </View>
  );
};

export default PromptAnswerField;
