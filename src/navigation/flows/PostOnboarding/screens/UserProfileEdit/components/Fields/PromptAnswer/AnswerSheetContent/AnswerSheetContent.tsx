import { useState } from 'react';
import { Image, View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import { Button, OutlinedText, Show, Stack, StyledText } from '@components';
import TextArea from '../../../TextArea';

import styles from './styles';
import { dimensions } from '@foundation';

import { AnswerFormProps, Props } from './types';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AnswerSheetContent = (props: Props) => {
  return (
    <Stack gap={dimensions[7]} style={styles.wrapper}>
      <Stack gap={dimensions[2]} style={styles.header}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Answer
        </OutlinedText>
        <StyledText style={styles.headerSubtitle} variant="b2-m">
          Add answer to the prompt
        </StyledText>
      </Stack>

      <AnswerForm {...props} />
    </Stack>
  );
};

const AnswerForm = ({
  selectedPrompt,
  onBackPress,
  onSubmit,
  initialAnswer = '',
}: AnswerFormProps) => {
  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const [answer, setAnswer] = useState(initialAnswer);
  const isEmpty = answer.length === 0;
  const saveAnswer = () => {
    onSubmit(answer);
  };

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  return (
    <Stack gap={dimensions[7]}>
      <View style={styles.answerBoxWrapper}>
        <TextArea
          blurOnSubmit
          defaultValue={initialAnswer}
          label={selectedPrompt}
          maxLength={ANSWER_MAX_LENGTH}
          onBlur={blurHandler}
          onChangeText={setAnswer}
          onFocus={focusHandler}
          onSubmitEditing={saveAnswer}
        />
        <Image
          resizeMethod="scale"
          resizeMode="contain"
          source={require('@images/user-profile-edit-screen/prompt-answer.webp')}
          style={styles.quoteImage}
        />
      </View>

      <View style={styles.footer}>
        <Button
          colorScheme="white"
          label="Back"
          size="sm"
          variant="secondary"
          onPress={onBackPress}
        />

        <Show when={isRemainingCharNotMoreThan50}>
          <StyledText style={styles.remainingCharacters} variant="b1-m">
            {remainingCharacters}
          </StyledText>
        </Show>

        <Button
          colorScheme="purple"
          isDisabled={isEmpty}
          label="Save"
          size="sm"
          variant="primary"
          onPress={saveAnswer}
        />
      </View>
    </Stack>
  );
};

export default AnswerSheetContent;
