import { BaseButton, Show, StyledText } from '@components';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import styles from './styles';
import { useState } from 'react';
import Constants from 'expo-constants';
import TextArea from '../TextArea';

const CreateOwnPrompt = () => {
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const isBelowTen = answer.length < 10;

  const saveBio = () => {
    console.log(prompt);
    console.log(answer);
    // onSubmit(answer);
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
          <StyledText variant="h3">Create your own prompt</StyledText>
        </View>
        <View style={styles.textAreaWrap}>
          <TextArea
            autoFocus
            isSingleLine
            blurOnSubmit={false}
            // defaultValue={initialAnswer}
            numberOfLines={1}
            placeholder={`Type your prompt`}
            // placeholderTextColor={colors.typography.blueDisabled}
            onChangeText={setPrompt}
          />
        </View>
        <View style={styles.textAreaWrap}>
          <TextArea
            multiline
            blurOnSubmit={false}
            // defaultValue={initialAnswer}
            maxLength={ANSWER_MAX_LENGTH}
            numberOfLines={6}
            placeholder={`And your answer`}
            // placeholderTextColor={colors.typography.blueDisabled}
            onChangeText={setAnswer}
          />
        </View>
        <View style={styles.footer}>
          <Show fallback={<View />} when={isRemainingCharNotMoreThan50}>
            <StyledText style={styles.remainingCharacters} variant="b2">
              {remainingCharacters == 0
                ? 'Great! Looks good'
                : `${remainingCharacters} characters left`}
            </StyledText>
          </Show>
          <BaseButton
            isDisabled={isBelowTen}
            label="Save"
            size="md"
            onPress={saveBio}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateOwnPrompt;
