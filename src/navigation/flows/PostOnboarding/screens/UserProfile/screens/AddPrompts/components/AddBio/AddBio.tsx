import {
  AIPromptCacheData,
  useAiProfileFeatureStatus,
  useAIPromptFeedback,
  useFetchAvailableItems,
  useUserDetailsQuery,
} from '@hooks';
import AiFeedbackContainer, {
  AiFeedbackContainerRef,
} from '../AiFeedbackContainer';
import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import {
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  Show,
  StyledText,
  TipsIcon,
} from '@components';
import { Keyboard, Platform, Pressable, TextInput, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, debounce } from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AnswerFormProps } from '../../types';
import Constants from 'expo-constants';
import SavePromtFooter from '../SavePromtFooter';
import TextArea from '../TextArea';
import Tip from '@components/oasis/Tooltip/Tip';
import WritingBioTipsSheet from '../WritingBioTipsSheet';
import { colors } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const placeholder = `Tell others what makes you you — your personal life, passions, quirks, hidden talents, life at work or college, or just dreams!`;

const AddBio = ({
  onSubmit,
  isLoading,
  initialAnswer,
  onTipsClick,
  showFeedbackButton = false,
  isOnboarding = false,
  openAiPurchase,
}: AnswerFormProps) => {
  const selectedPrompt = 'Bio';
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const [bioText, setBioText] = useState(initialAnswer);
  const isBelowTen = bioText.trim().length < 10;
  const textInputRef = useRef<TextInput>(null);
  const [tipsShown, setTipsShown] = useState(true);
  const [aiFeedback, setAiFeedback] = useState('');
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
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfilePrompt,
          eventName: 'AI feedback generated',
          properties: { prompt: selectedPrompt, response: bioText, aiFeedback },
        });
        setUiState((prev) => ({ ...prev, isAiPromptVisible: true }));
      },
    });

  const saveBio = () => {
    usedAI.current = true;
    Keyboard.dismiss();
    textInputRef.current?.blur();
    onSubmit && onSubmit({ answer: bioText, isExternal: false });
  };

  const onPressTips = () => {
    Keyboard.dismiss();
    if (onTipsClick) {
      onTipsClick();
    }
    setTimeout(() => {
      bioTipsSheetRef.current?.present();
    }, 100);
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
    setBioText(text);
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
    if (!isTypingFirstTime.current) {
      setUiState((prev) => ({
        ...prev,
        isWaitingForUserInput: true,
        isAiPromptVisible: false,
      }));
    }
    debouncedAnswerSetter(text);
  };

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });
  const { data: availableItems } = useFetchAvailableItems({});
  const isAiProfileLifetime = useMemo(() => {
    const aiProfileAssistantCombo = availableItems?.combos?.find(
      (combo) => combo.groupType === 'AI_PROFILE_ASSISTANT'
    );
    return aiProfileAssistantCombo?.validityType === 'LIFETIME';
  }, [availableItems?.combos]);

  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
  const getFeedback = useCallback(() => {
    if (!bioText || !selectedPrompt) return;
    if (!isOnboarding) {
      primitiveStorage.set(MetaInfoStorageKeys.UsedMakeItBetterPrompt, true);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Get ai feedback',
      properties: {
        prompt: selectedPrompt,
        response: bioText,
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
      },
    });
    if (isAiProfileLifetime || !aiProfileAssistantAvailable) {
      getUserPromptFeedback({
        prompt: selectedPrompt,
        response: bioText,
      });
    } else {
      if (openAiPurchase) openAiPurchase();
    }
  }, [
    aiProfileAssistantAvailable,
    bioText,
    getUserPromptFeedback,
    isAiProfileLifetime,
    isOnboarding,
    openAiPurchase,
    userData?.verificationState,
  ]);

  const remainingCharacters = ANSWER_MAX_LENGTH - bioText.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  useEffect(() => {
    let timeout1: NodeJS.Timeout;
    let timeout2: NodeJS.Timeout;
    const bioTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.BioTipsShown) ?? false;
    if (initialAnswer) {
      timeout1 = setTimeout(() => {
        setTipsShown(bioTipsShown);
      }, 1500);
      if (!bioTipsShown) {
        timeout2 = setTimeout(() => {
          primitiveStorage.set(MetaInfoStorageKeys.BioTipsShown, true);
          setTipsShown(true);
        }, 4000);
      }
    }
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [initialAnswer]);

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
        <View style={styles.header}>
          <StyledText variant="h3">Bio</StyledText>
          <Pressable style={styles.tipsIcon} onPress={onPressTips}>
            <TipsIcon />
          </Pressable>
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
              placeholder={placeholder}
              placeholderTextColor={colors.typography.blueDisabled}
              onChangeText={handleTextChange}
            />
          </View>
          <Show when={!isOnboarding}>
            <View>
              <AiFeedbackContainer
                ref={aiFeedbackContainerRef}
                aiFeedback={aiFeedback}
                getFeedback={getFeedback}
                isFeedbackLoading={isFeedbackLoading}
                isOnboarding={isOnboarding}
                prompt={selectedPrompt}
                response={bioText}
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
              ? remainingCharacters == 0
                ? 'Great! Looks good'
                : isBelowTen
                ? `Minimum 10 characters`
                : `${remainingCharacters} characters left`
              : ''
          }
          onSavePress={saveBio}
        />
        <Show when={!tipsShown}>
          <TooltipBioTips />
        </Show>
      </View>
      <BottomSheet ref={bioTipsSheetRef}>
        <WritingBioTipsSheet />
      </BottomSheet>
    </>
  );
};

export default AddBio;

const TooltipBioTips = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.black} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          What should I write in Bio?
        </StyledText>
      </View>
    </Animated.View>
  );
};
