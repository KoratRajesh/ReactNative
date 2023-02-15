import { Image, View } from 'react-native';
import { Divider, Show, StyledText } from '@schmoozedating/oasis';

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
        <Divider />

        <View style={styles.innerWrapper}>
          <Image
            resizeMethod="scale"
            resizeMode="contain"
            source={require('@images/common/prompt-answer.webp')}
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
