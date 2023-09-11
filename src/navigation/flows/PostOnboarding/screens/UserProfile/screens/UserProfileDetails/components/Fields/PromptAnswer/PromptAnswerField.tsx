import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Show, StyledText, WavyDivider } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const PromptAnswerField = () => {
  const { data } = useUserDetailsQuery({
    select: (userData) => ({
      prompt: userData.prompt ?? '',
      answer: userData.bio ?? '',
    }),
    notifyOnChangeProps: ['data'],
  });

  const hasData =
    (data?.prompt.length ?? 0) > 0 && (data?.answer.length ?? 0) > 0;

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <WavyDivider />

        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteBlue.webp')}
            style={styles.quoteImage}
          />

          <StyledText style={styles.prompt} variant="b2-m">
            {data?.prompt}
          </StyledText>
          <StyledText style={styles.answer} variant="h4">
            {data?.answer}
          </StyledText>
        </View>
      </View>
    </Show>
  );
};

export default PromptAnswerField;
