import { Image, View } from 'react-native';

import { IconButton, StyledText, ThunderBoltIcon } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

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

      <View style={styles.iceBreakerWrapper}>
        <IconButton
          colorScheme="yellow"
          icon={<ThunderBoltIcon size={dimensions[3.5]} />}
          size="sm"
        />
      </View>
    </View>
  );
};

export default PromptAnswerField;
