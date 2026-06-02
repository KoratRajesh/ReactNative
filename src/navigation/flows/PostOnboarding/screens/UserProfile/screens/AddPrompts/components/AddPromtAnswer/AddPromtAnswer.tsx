import {
  AIPromptCacheData,
  useAIPromptFeedback,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useUserDetailsQuery,
} from '@hooks';
import AiFeedbackContainer, {
  AiFeedbackContainerRef,
} from '../AiFeedbackContainer';
import { AnalyticsManager, EventEnum } from '@managers';
import { InfoIcon, Show, StyledText } from '@components';
import { Keyboard, Platform, TextInput, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, debounce } from '@utils';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AnswerFormProps } from '../../types';
import Constants from 'expo-constants';
import SavePromtFooter from '../SavePromtFooter';
import TextArea from '../TextArea';
import { colors } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const ANSWER_MAX_LENGTH =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AddPromtAnswer = ({
  selectedPrompt,
  onSubmit,
  isLoading,
  initialAnswer,
  showFeedbackButton = false,
  openAiPurchase,
  isOnboarding = false,
}: AnswerFormProps) => {
  const [answer, setAnswer] = useState(initialAnswer || '');
  const [aiFeedback, setAiFeedback] = useState('');
  const [answerType, setAnswerType] = useState<
    'feedback' | 'answer_suggestion' | undefined
  >(undefined);
  const isTypingFirstTime = useRef(!showFeedbackButton);
  const aiFeedbackContainerRef = useRef<AiFeedbackContainerRef>(null);
  const textInputRef = useRef<TextInput>(null);
  const [uiState, setUiState] = useState({
    isButtonVisible: showFeedbackButton,
    isAiPromptVisible: false,
    isWaitingForUserInput: false,
  });

  const usedAI = useRef(false);

  const queryClient = useQueryClient();

  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showKeyboard = () => {
      setIsKeyboardVisible(true);
    };
    const hideKeyboard = () => {
      setIsKeyboardVisible(false);
    };

    let showListener, hideListener;

    if (Platform.OS === 'ios') {
      showListener = Keyboard.addListener('keyboardWillShow', showKeyboard);
      hideListener = Keyboard.addListener('keyboardWillHide', hideKeyboard);
    } else if (Platform.OS === 'android') {
      showListener = Keyboard.addListener('keyboardDidShow', showKeyboard);
      hideListener = Keyboard.addListener('keyboardDidHide', hideKeyboard);
    }

    return () => {
      if (showListener) showListener.remove();
      if (hideListener) hideListener.remove();
    };
  }, []);

  const { mutate: getUserPromptFeedback, isLoading: isFeedbackLoading } =
    useAIPromptFeedback({
      onSuccess: (data) => {
        setAiFeedback(data.feedback);
        setAnswerType(data.answer_type);
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfilePrompt,
          eventName: 'AI feedback generated',
          properties: {
            prompt: selectedPrompt,
            response: answer,
            aiFeedback,
            is_ai_for_profile_visible: isAiForProfileVisible,
            is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
            is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          },
        });
        setUiState((prev) => ({ ...prev, isAiPromptVisible: true }));
      },
    });

  const saveAnswer = () => {
    usedAI.current = true;
    onSubmit && onSubmit({ answer, isExternal: false });
  };

  const answerSetter = (text: string) => {
    if (!usedAI.current) {
      queryClient.setQueryData<AIPromptCacheData>(
        QueryKeyGenerator.AIPromptCache(),
        (oldData: AIPromptCacheData) => {
          if (!oldData) return oldData;
          const cacheClone = [...oldData.cache];
          const promptCacheIndex = cacheClone.findIndex(
            (item) => item.prompt === selectedPrompt
          );
          if (promptCacheIndex !== -1) {
            // Remove the item at promptCacheIndex
            cacheClone.splice(promptCacheIndex, 1);
          }
          return { cache: cacheClone }; // Return the modified cache
        }
      );
    }
    // setAnswer(text);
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
    setAnswer(text);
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
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });

  const getFeedback = useCallback(async () => {
    if (!answer || !selectedPrompt) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Get ai feedback',
      properties: {
        prompt: selectedPrompt,
        response: answer,
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
    if (isAiProfileLifetime || !aiProfileAssistantAvailable) {
      if (!isOnboarding) {
        primitiveStorage.set(MetaInfoStorageKeys.UsedMakeItBetterPrompt, true);
      }
      await getUserPromptFeedback({
        prompt: selectedPrompt,
        response: answer,
      });
    } else {
      if (openAiPurchase) openAiPurchase();
    }
  }, [
    aiProfileAssistantAvailable,
    answer,
    getUserPromptFeedback,
    isAiForProfileVisible,
    isAiProfileLifetime,
    isAiTagOnPhotosVisible,
    isAiTagOnPromptVisible,
    isOnboarding,
    openAiPurchase,
    selectedPrompt,
    userData?.verificationState,
  ]);

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isBelowTen = answer.trim().length < 10;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  const onPressUseThis = () => {
    usedAI.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIPromptFeedback,
      eventName: 'Use this',
      properties: {
        prompt: selectedPrompt,
        response: aiFeedback,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
    textInputRef.current?.setNativeProps({ text: aiFeedback });
    textInputRef.current?.focus();
    setAnswer(aiFeedback);
    isTypingFirstTime.current = true;
    setTimeout(() => {
      setUiState((prev) => ({
        ...prev,
        isAiPromptVisible: false,
        isButtonVisible: false,
      }));
    }, 1000);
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
        <Show when={!isOnboarding && isAiProfileLifetime}>
          <View>
            <AiFeedbackContainer
              ref={aiFeedbackContainerRef}
              aiFeedback={aiFeedback}
              answerType={answerType}
              getFeedback={getFeedback}
              isFeedbackLoading={isFeedbackLoading}
              prompt={selectedPrompt}
              response={answer}
              showFeedbackButton={showFeedbackButton}
              uiState={uiState}
              onPressUseThis={onPressUseThis}
            />
          </View>
        </Show>
      </View>
      {!isKeyboardVisible && uiState.isAiPromptVisible ? (
        <View style={styles.aiInfoText}>
          <InfoIcon color={colors.typography.tDisabled} size={12} />
          <StyledText
            variant="c1-m"
            style={{
              flex: 1,
              color: colors.typography.tDisabled,
            }}
          >
            AI feedback is still learning and may make mistakes.
          </StyledText>
        </View>
      ) : null}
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
