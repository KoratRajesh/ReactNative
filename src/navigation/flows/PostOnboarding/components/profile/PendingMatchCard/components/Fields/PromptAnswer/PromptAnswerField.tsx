import { Image, View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const PromptAnswerField = ({ answer, prompt }: Props) => {
  return (
    <View style={styles.innerWrapper}>
      <Image
        resizeMethod="scale"
        resizeMode="contain"
        source={require('@images/common/ending-quotes.webp')}
        style={styles.quoteImage}
      />

      <StyledText style={styles.prompt} variant="b2-m">
        {prompt}
      </StyledText>
      <StyledText style={styles.answer} variant="b1-m">
        {answer}
      </StyledText>
    </View>
  );
};

export default PromptAnswerField;
