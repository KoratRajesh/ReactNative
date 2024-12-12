import { BaseButton, Show, StyledText } from '@components';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useState } from 'react';
import Constants from 'expo-constants';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';

const AddPromtAnswer = ({
  selectedPrompt,
  onSubmit,
  initialAnswer,
}: AnswerFormProps) => {
  const [answer, setAnswer] = useState(initialAnswer);
  const isBelowTen = answer.trim().length < 10;

  const saveAnswer = () => {
    onSubmit && onSubmit(answer);
  };

  const ANSWER_MAX_LENGTH: number =
    Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  return (
    <View style={styles.wrapper}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.header}>
          <StyledText variant="h3">{selectedPrompt}</StyledText>
        </View>
        <View style={styles.textAreaWrap}>
          <TextArea
            autoFocus
            multiline
            blurOnSubmit={false}
            defaultValue={initialAnswer}
            maxLength={ANSWER_MAX_LENGTH}
            numberOfLines={6}
            placeholder={`Type your answer`}
            placeholderTextColor={colors.typography.blueDisabled}
            onChangeText={setAnswer}
          />
        </View>
        <View style={styles.footer}>
          <Show
            fallback={<View />}
            when={isRemainingCharNotMoreThan50 || isBelowTen}
          >
            <StyledText style={styles.remainingCharacters} variant="b2">
              {remainingCharacters == 0
                ? 'Great! Looks good'
                : isBelowTen
                ? `Minimum 10 characters`
                : `${remainingCharacters} characters left`}
            </StyledText>
          </Show>
          <BaseButton
            isDisabled={isBelowTen}
            label="Save"
            size="md"
            onPress={saveAnswer}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AddPromtAnswer;
