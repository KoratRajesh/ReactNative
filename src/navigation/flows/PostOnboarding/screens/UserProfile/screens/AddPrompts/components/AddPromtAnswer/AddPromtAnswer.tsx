import { StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useState } from 'react';
import Constants from 'expo-constants';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';
import SavePromtFooter from '../SavePromtFooter';
const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AddPromtAnswer = ({
  selectedPrompt,
  onSubmit,
  isLoading,
  initialAnswer,
}: AnswerFormProps) => {
  const [answer, setAnswer] = useState(initialAnswer);
  const isBelowTen = answer.trim().length < 10;

  const saveAnswer = () => {
    onSubmit && onSubmit({ answer: answer, isExternal: false });
  };

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  return (
    <View style={styles.wrapper}>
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
      <SavePromtFooter
        isDisabled={isBelowTen}
        isLoading={isLoading}
        infoText={
          isRemainingCharNotMoreThan50 || isBelowTen
            ? remainingCharacters == 0
              ? 'Great! Looks good'
              : isBelowTen
              ? `Minimum 10 characters`
              : `${remainingCharacters} characters left`
            : ''
        }
        onSavePress={saveAnswer}
      />
    </View>
  );
};

export default AddPromtAnswer;
