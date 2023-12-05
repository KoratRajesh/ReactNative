import { useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import {
  BackWithShaftIcon,
  BaseButton,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import TextArea from '../../../../TextArea';

import styles from './styles';

import type { AnswerFormProps, Props } from './types';
import { dimensions } from '@foundation';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AnswerSheetContent = (props: Props) => {
  const { selectedPrompt, onBackPress } = props;
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          onPress={onBackPress}
        />
        <StyledText
          ellipsizeMode="tail"
          numberOfLines={1}
          style={styles.headerSubtitle}
          variant="h3"
        >
          {selectedPrompt}
        </StyledText>
      </View>

      <AnswerForm {...props} />
    </View>
  );
};

const AnswerForm = ({
  onSubmit,
  initialAnswer = '',
  isLoading,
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
  const isEmpty = answer.trim().length === 0;
  const saveAnswer = () => {
    onSubmit(answer);
  };

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  const handleTextChange = (text: string) => {
    setAnswer(text);
  };

  return (
    <View style={styles.answerForm}>
      <View style={styles.answerBoxWrapper}>
        <TextArea
          autoFocus
          multiline
          blurOnSubmit={false}
          defaultValue={initialAnswer}
          maxLength={ANSWER_MAX_LENGTH}
          numberOfLines={3}
          placeholder={`Type your answer...`}
          onBlur={blurHandler}
          onChangeText={handleTextChange}
          onFocus={focusHandler}
        />
      </View>

      <View style={styles.footer}>
        <Show fallback={<View />} when={isRemainingCharNotMoreThan50}>
          <StyledText style={styles.remainingCharacters} variant="b1-m">
            {remainingCharacters == 0
              ? 'Great! Looks good'
              : `${remainingCharacters} characters left`}
          </StyledText>
        </Show>

        <BaseButton
          isDisabled={isEmpty || isLoading}
          isLoading={isLoading}
          label="Save"
          size="sm"
          variant="white"
          onPress={saveAnswer}
        />
      </View>
    </View>
  );
};

export default AnswerSheetContent;
