import AiFeedbackContainer, {
  AiFeedbackContainerRef,
} from '../AiFeedbackContainer';
import { AnalyticsManager, EventEnum } from '@managers';
import { TextInput, View } from 'react-native';
import { useCallback, useRef, useState } from 'react';

import { AnswerFormProps } from '../../types';
import Constants from 'expo-constants';
import SavePromtFooter from '../SavePromtFooter';
import { StyledText } from '@components';
import TextArea from '../TextArea';
import { colors } from '@foundation';
import { debounce } from '@utils';
import styles from './styles';
import { useAIPromptFeedback } from '@hooks';

const ANSWER_MAX_LENGTH =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AddPromtAnswer = ({
  selectedPrompt,
  onSubmit,
  isLoading,
  initialAnswer,
  showFeedbackButton = false,
}: AnswerFormProps) => {
  const [answer, setAnswer] = useState(initialAnswer);
  const [aiFeedback, setAiFeedback] = useState('');
  const isTypingFirstTime = useRef(!showFeedbackButton);
  const aiFeedbackContainerRef = useRef<AiFeedbackContainerRef>(null);
  const textInputRef = useRef<TextInput>(null);
  const [uiState, setUiState] = useState({
    isButtonVisible: showFeedbackButton,
    isAiPromptVisible: false,
    isWaitingForUserInput: false,
  });

  const { mutate: getUserPromptFeedback, isLoading: isFeedbackLoading } =
    useAIPromptFeedback({
      onSuccess: (data) => {
        setAiFeedback(data.feedback);
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfilePrompt,
          eventName: 'AI feedback generated',
          properties: { prompt: selectedPrompt, response: answer, aiFeedback },
        });
        setUiState((prev) => ({ ...prev, isAiPromptVisible: true }));
      },
    });

  const saveAnswer = () => {
    onSubmit && onSubmit({ answer, isExternal: false });
  };

  const answerSetter = (text: string) => {
    setAnswer(text);
    if (isTypingFirstTime.current && text.trim().length > 2) {
      setUiState((prev) => ({ ...prev, isButtonVisible: true }));
      aiFeedbackContainerRef.current?.triggerButtonAnimation();
      isTypingFirstTime.current = false;
    } else if (text.trim().length >= 3) {
      setUiState((prev) => ({ ...prev, isWaitingForUserInput: false }));
      aiFeedbackContainerRef.current?.triggerButtonAnimation();
    } else if (text.trim().length < 3) {
      aiFeedbackContainerRef.current?.triggerTopAnimation();
    }
  };

  const debouncedAnswerSetter = debounce('prompt-answer', answerSetter, 800);

  const handleTextChange = (text: string) => {
    if (!isTypingFirstTime.current) {
      setUiState((prev) => ({
        ...prev,
        isWaitingForUserInput: true,
        isAiPromptVisible: false,
        isButtonVisible: true,
      }));
    }
    debouncedAnswerSetter(text);
  };

  const getFeedback = useCallback(async () => {
    if (!answer || !selectedPrompt) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Get ai feedback',
      properties: { prompt: selectedPrompt, response: answer },
    });
    await getUserPromptFeedback({
      prompt: selectedPrompt,
      response: answer,
    });
  }, [answer, getUserPromptFeedback, selectedPrompt]);

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isBelowTen = answer.trim().length < 10;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  const onPressUseThis = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIPromptFeedback,
      eventName: 'Use this',
      properties: { prompt: selectedPrompt, response: aiFeedback },
    });
    textInputRef.current?.setNativeProps({ text: aiFeedback });
    setAnswer(aiFeedback);
    isTypingFirstTime.current = true;
    setUiState((prev) => ({
      ...prev,
      isAiPromptVisible: false,
      isButtonVisible: false,
    }));
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="h3">{selectedPrompt}</StyledText>
      </View>

      <View style={styles.textAreaWrap}>
        <View style={styles.textAreaContainer}>
          <TextArea
            ref={textInputRef}
            autoFocus
            multiline
            blurOnSubmit={false}
            defaultValue={initialAnswer}
            maxLength={ANSWER_MAX_LENGTH}
            numberOfLines={6}
            placeholder="Type your answer"
            placeholderTextColor={colors.typography.blueDisabled}
            onChangeText={handleTextChange}
          />
        </View>

        <View>
          <AiFeedbackContainer
            ref={aiFeedbackContainerRef}
            aiFeedback={aiFeedback}
            getFeedback={getFeedback}
            isFeedbackLoading={isFeedbackLoading}
            prompt={selectedPrompt}
            response={answer}
            showFeedbackButton={showFeedbackButton}
            uiState={uiState}
            onPressUseThis={onPressUseThis}
          />
        </View>
      </View>

      <SavePromtFooter
        isDisabled={isBelowTen}
        isLoading={isLoading}
        infoText={
          isRemainingCharNotMoreThan50 || isBelowTen
            ? remainingCharacters === 0
              ? 'Great! Looks good'
              : isBelowTen
              ? 'Minimum 10 characters'
              : `${remainingCharacters} characters left`
            : ''
        }
        onSavePress={saveAnswer}
      />
    </View>
  );
};

export default AddPromtAnswer;
