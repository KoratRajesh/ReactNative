import { BaseButton, Show, StyledText } from '@components';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import styles from './styles';
import { useState } from 'react';
import Constants from 'expo-constants';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';

const CreateOwnPrompt = ({
  onSubmit,
  selectedPrompt,
  initialAnswer,
}: AnswerFormProps) => {
  const [prompt, setPrompt] = useState(selectedPrompt);
  const [answer, setAnswer] = useState(initialAnswer);
  const [selectedInput, setSelectedInput] = useState<
    'prompt' | 'answer' | ''
  >();
  const isAnswerBelowTen = answer.trim().length < 10;
  const isPromtBelowFive = prompt.trim().length < 5;

  const saveBio = () => {
    onSubmit && onSubmit(answer, prompt, true);
  };

  const onPromtTextChange = (text: string) => {
    const filteredText = text.replace(/[^a-zA-Z0-9\s]/g, '');
    setPrompt(filteredText);
  };
  const PROMT_MAX_LENGTH: number = 50;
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
            multiline
            blurOnSubmit={false}
            defaultValue={selectedPrompt}
            maxLength={PROMT_MAX_LENGTH}
            numberOfLines={1}
            placeholder={`Type your prompt`}
            onBlur={() => setSelectedInput('')}
            onChangeText={onPromtTextChange}
            onFocus={() => setSelectedInput('prompt')}
          />
          <TextArea
            multiline
            blurOnSubmit={false}
            defaultValue={initialAnswer}
            maxLength={ANSWER_MAX_LENGTH}
            numberOfLines={6}
            placeholder={`Add your answer`}
            onBlur={() => setSelectedInput('')}
            onChangeText={setAnswer}
            onFocus={() => setSelectedInput('answer')}
          />
        </View>
        <View style={styles.footer}>
          <Show
            when={selectedInput === 'answer'}
            fallback={
              selectedInput === 'prompt' ? (
                <Show
                  fallback={<View style={{ flex: 1 }} />}
                  when={isPromtBelowFive}
                >
                  <StyledText style={styles.remainingCharacters} variant="b2">
                    Minimum 5 characters
                  </StyledText>
                </Show>
              ) : (
                <View style={{ flex: 1 }} />
              )
            }
          >
            <Show
              fallback={<View />}
              when={isRemainingCharNotMoreThan50 || isAnswerBelowTen}
            >
              <StyledText style={styles.remainingCharacters} variant="b2">
                {remainingCharacters == 0
                  ? 'Great! Looks good'
                  : isAnswerBelowTen
                  ? `Minimum 10 characters`
                  : `${remainingCharacters} characters left`}
              </StyledText>
            </Show>
          </Show>
          <BaseButton
            isDisabled={isAnswerBelowTen || isPromtBelowFive}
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
