import { Image, View } from 'react-native';

import { Divider, Show, Stack, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const PromptAnswerField = () => {
  const { data } = useUserDetailsPartialQuery({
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
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <View style={styles.innerWrapper}>
          <Image
            resizeMethod="scale"
            resizeMode="contain"
            source={require('@images/common/prompt-answer.webp')}
            style={styles.quoteImage}
          />

          <Stack gap={dimensions[2]}>
            <StyledText style={styles.prompt} variant="b2-m">
              {data?.prompt}
            </StyledText>
            <StyledText style={styles.answer} variant="h4">
              {data?.answer}
            </StyledText>
          </Stack>
        </View>
      </Stack>
    </Show>
  );
};

export default PromptAnswerField;
