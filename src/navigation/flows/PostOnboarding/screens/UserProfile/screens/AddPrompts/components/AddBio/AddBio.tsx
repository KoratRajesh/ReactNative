import {
  AIPromptCacheData,
  useAIPromptFeedback,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import AiFeedbackContainer, {
  AiFeedbackContainerRef,
} from '../AiFeedbackContainer';
import { AnalyticsManager, EventEnum } from '@managers';
import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';
import { Keyboard, Platform, TextInput, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, debounce } from '@utils';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AnswerFormProps } from '../../types';
import Constants from 'expo-constants';
import SavePromtFooter from '../SavePromtFooter';
import TextArea from '../TextArea';
import WritingBioTipsSheet from '../WritingBioTipsSheet';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const placeholder = `Tell others what makes you you — your personal life, passions, quirks, hidden talents, life at work or college, or just dreams!`;

const AddBio = ({
  onSubmit,
  isLoading,
  initialAnswer,
  showFeedbackButton = false,
  isOnboarding = false,
  openAiPurchase,
}: AnswerFormProps) => {
  const selectedPrompt = 'Bio';
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const [bioText, setBioText] = useState(initialAnswer);
  const isBelowTen = bioText.trim().length < 10;
  const textInputRef = useRef<TextInput>(null);
  const [aiFeedback, setAiFeedback] = useState('');
  const [answerType, setAnswerType] = useState<
    'feedback' | 'answer_suggestion' | undefined
  >(undefined);
  const isTypingFirstTime = useRef(!showFeedbackButton);
  const aiFeedbackContainerRef = useRef<AiFeedbackContainerRef>(null);
  const queryClient = useQueryClient();
  const usedAI = useRef(false);

  const [uiState, setUiState] = useState({
    isButtonVisible: showFeedbackButton,
    isAiPromptVisible: false,
    isWaitingForUserInput: false,
  });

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
        const source =
          welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic';
        AnalyticsManager.logEvent({
          eventType: isOnboarding
            ? EventEnum.OnboardingBio
            : EventEnum.EditProfileBio,
          eventName: 'AI feedback generated',
          properties: {
            prompt: selectedPrompt,
            response: bioText,
            aiFeedback,
            source,
            onboarding_mode: userData?.flowName,
            is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
            is_profile_verified:
              userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
            is_ai_for_profile_used: usedAI.current ? 'yes' : 'no',
            is_ai_for_profile_visible: isAiForProfileVisible,
            is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
            is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          },
        });
        setUiState((prev) => ({ ...prev, isAiPromptVisible: true }));
      },
    });

  const { data: welcomeData } = useWelcomeApiQuery();

  const saveBio = async () => {
    usedAI.current = true;
    Keyboard.dismiss();
    textInputRef.current?.blur();

    if (isOnboarding) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingBio,
        eventName: 'Save button',
        properties: {
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileBio,
        eventName: 'Save Button',
        properties: {
          is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
          is_profile_verified:
            userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
          is_ai_for_profile_used: usedAI.current ? 'yes' : 'no',
        },
      });
    }

    onSubmit && onSubmit({ answer: bioText, isExternal: false });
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
    // setBioText(text);
    if (isTypingFirstTime.current && text.trim().length > 2) {
      setUiState((prev) => ({ ...prev, isButtonVisible: true }));
      aiFeedbackContainerRef.current?.triggerButtonAnimation();
      isTypingFirstTime.current = false;
    } else if (text.trim().length >= 3) {
      aiFeedbackContainerRef.current?.triggerButtonAnimation();
      setUiState((prev) => ({ ...prev, isWaitingForUserInput: false }));
    } else if (text.trim().length < 3) {
      aiFeedbackContainerRef.current?.triggerTopAnimation();
    }
  };

  const debouncedAnswerSetter = debounce('bio-answer', answerSetter, 800);

  const handleTextChange = (text: string) => {
    setBioText(text);
    if (!isTypingFirstTime.current) {
      setUiState((prev) => ({
        ...prev,
        isWaitingForUserInput: true,
        isAiPromptVisible: false,
      }));
    }
    debouncedAnswerSetter(text);
  };

  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
    }),
  });
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const getFeedback = useCallback(() => {
    if (!bioText || !selectedPrompt) return;
    const source = welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic';
    AnalyticsManager.logEvent({
      eventType: isOnboarding
        ? EventEnum.OnboardingBio
        : EventEnum.EditProfileBio,
      eventName: 'Get ai feedback',
      properties: {
        prompt: selectedPrompt,
        response: bioText,
        source,
        onboarding_mode: userData?.flowName,
        is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
        is_profile_verified:
          userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
        is_ai_for_profile_used: usedAI.current ? 'yes' : 'no',
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
    if (isAiProfileLifetime || !aiProfileAssistantAvailable) {
      if (!isOnboarding) {
        primitiveStorage.set(MetaInfoStorageKeys.UsedMakeItBetterPrompt, true);
      }
      getUserPromptFeedback({
        prompt: selectedPrompt,
        response: bioText,
      });
    } else {
      if (openAiPurchase) openAiPurchase();
    }
  }, [
    bioText,
    welcomeData?.onboardingFlowInit,
    isOnboarding,
    userData?.flowName,
    userData?.verificationState,
    isAiProfileLifetime,
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
    aiProfileAssistantAvailable,
    getUserPromptFeedback,
    openAiPurchase,
  ]);

  const remainingCharacters = ANSWER_MAX_LENGTH - bioText.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  const onPressUseThis = () => {
    usedAI.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIPromptFeedback,
      eventName: 'Use this',
      properties: { prompt: selectedPrompt, response: aiFeedback },
    });
    textInputRef.current?.setNativeProps({ text: aiFeedback });
    textInputRef.current?.focus();
    setBioText(aiFeedback);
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
    <>
      <View style={styles.wrapper}>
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
              placeholder={placeholder}
              placeholderTextColor={colors.typography.blueDisabled}
              onChangeText={handleTextChange}
            />
          </View>
          <View>
            {!isOnboarding && isAiProfileLifetime ? (
              <AiFeedbackContainer
                ref={aiFeedbackContainerRef}
                aiFeedback={aiFeedback}
                answerType={answerType}
                getFeedback={getFeedback}
                isFeedbackLoading={isFeedbackLoading}
                isOnboarding={isOnboarding}
                prompt={selectedPrompt}
                response={bioText}
                showFeedbackButton={showFeedbackButton}
                uiState={uiState}
                onPressUseThis={onPressUseThis}
              />
            ) : null}
            {isOnboarding ? (
              <StyledText
                variant="c1-i"
                style={{
                  color: colors.typography.onyx,
                  marginTop: dimensions[1] * -1,
                }}
              >
                ✦ Profiles with a good Bio are 60% more likely to get matches.
              </StyledText>
            ) : (
              !uiState.isButtonVisible &&
              !uiState.isAiPromptVisible && (
                <StyledText
                  variant="c1-i"
                  style={{
                    color: colors.typography.onyx,
                    // marginHorizontal: dimensions[4],
                  }}
                >
                  ✦ Profiles with a good Bio are 60% more likely to get matches.
                </StyledText>
              )
            )}
          </View>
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
              ? remainingCharacters == 0
                ? 'Great! Looks good'
                : isBelowTen
                ? `Minimum 10 characters`
                : `${remainingCharacters} characters left`
              : ''
          }
          onSavePress={saveBio}
        />
      </View>
      <BottomSheet ref={bioTipsSheetRef}>
        <WritingBioTipsSheet />
      </BottomSheet>
    </>
  );
};

export default AddBio;
