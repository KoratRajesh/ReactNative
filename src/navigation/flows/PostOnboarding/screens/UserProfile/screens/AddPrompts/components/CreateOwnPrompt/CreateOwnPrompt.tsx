import { StyledText, TextField } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useState } from 'react';
import Constants from 'expo-constants';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';
import * as Haptics from 'expo-haptics';
import SavePromtFooter from '../SavePromtFooter';
const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;
const PROMT_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptMaxLength;

const CreateOwnPrompt = ({
  onSubmit,
  selectedPrompt,
  isLoading,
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
    onSubmit && onSubmit({ answer: answer, prompt: prompt, isExternal: true });
  };

  const onPromtTextChange = (input: string) => {
    const regex = /^[a-zA-Z0-9 ]*$/;
    if (regex.test(input)) {
      setPrompt(input);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  const footerInfoText = (): string => {
    if (selectedInput === 'answer') {
      if (isRemainingCharNotMoreThan50 || isAnswerBelowTen) {
        return remainingCharacters === 0
          ? 'Great! Looks good'
          : isAnswerBelowTen
          ? 'Minimum 10 characters'
          : `${remainingCharacters} characters left`;
      }
    } else if (selectedInput === 'prompt') {
      if (isPromtBelowFive) {
        return 'Minimum 5 characters';
      }
    }
    return '';
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="h3">Create your own prompt</StyledText>
      </View>
      <View style={styles.textAreaWrap}>
        <TextField
          autoFocus
          blurOnSubmit={false}
          defaultValue={prompt}
          maxLength={PROMT_MAX_LENGTH}
          numberOfLines={1}
          placeholder={`Type your prompt`}
          value={prompt}
          onBlur={() => setSelectedInput('')}
          onChangeText={onPromtTextChange}
          onFocus={() => setSelectedInput('prompt')}
        />
        <TextArea
          multiline
          blurOnSubmit={false}
          defaultValue={answer}
          maxLength={ANSWER_MAX_LENGTH}
          numberOfLines={6}
          placeholder={`Add your answer`}
          onBlur={() => setSelectedInput('')}
          onChangeText={setAnswer}
          onFocus={() => setSelectedInput('answer')}
        />
      </View>
      <SavePromtFooter
        infoText={footerInfoText()}
        isDisabled={isAnswerBelowTen || isPromtBelowFive}
        isLoading={isLoading}
        onSavePress={saveBio}
      />
    </View>
  );
};

export default CreateOwnPrompt;
