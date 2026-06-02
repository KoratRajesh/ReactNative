import {
  BottomSheet,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useKeyboardInsets,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { IconRect } from './components/AddPromptsHeader/types';
import {
  AddBio,
  AddPromptsHeader,
  AllPrompts,
  CreateOwnPrompt,
  PickPromptRandomly,
} from './components';

import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions, gradients } from '@foundation';
import { Prompt } from '@types';
import Toast from 'react-native-toast-message';
import AddPromptSheetContent from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { BioPromtType } from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';
import AddPromtAnswer from './components/AddPromtAnswer';
import Tip from '@components/oasis/Tooltip/Tip';
import styles from './styles';
import { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const {
    onPromtSave,
    promt,
    response,
    type,
    matchUserPic,
    showToast,
    index,
    showFeedbackButton = false,
    bioOnly = false,
    openProfileCompletion = false,
  } = route.params;
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const isPromtSave = useRef(false);
  const promtTypeRef = useRef<BioPromtType | null>(null);
  const [currentPromtType, setCurrentPromtType] = useState(type ?? '');
  const [tipsIconRect, setTipsIconRect] = useState<IconRect | null>(null);
  const [tipsShown, setTipsShown] = useState(true);
  const { height } = useKeyboardInsets();
  const animatedPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, height.value),
  }));

  const [localPrompt, setLocalPrompt] = useState<Prompt>({
    prompt: promt,
    response: response,
  });

  const { data: bioPromptResponses = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const { data: allPrompts = [] } = useUserDetailsQuery({
    select: (data) => data.allPrompts || [],
  });
  const { data: userBio } = useUserDetailsQuery({
    select: (data) => data.userBio,
  });

  const showBackToMatch = useMemo(() => {
    return (
      matchUserPic &&
      (currentPromtType === BioPromtType.PickPrompt ||
        currentPromtType === BioPromtType.ExplorePrompts)
    );
  }, [matchUserPic, currentPromtType]);

  const isBioAdded = useMemo(() => {
    const promptsMap = allPrompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [allPrompts]);

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      isPromtSave.current = true;
      if (showToast) {
        Toast.show({
          type: 'successToast',
          text1: `The prompt has been added successfully.`,
        });
      }
      if (openProfileCompletion) {
        navigation.goBack();
        navigation.navigate('ProfileCompletion', {
          field: localPrompt.prompt === 'Bio' ? 'bio' : 'prompts',
        });
      } else {
        onPressBack();
      }
    },
  });

  const onPressBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
    }),
  });
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const selectPromptAndCloseSheet = (type: BioPromtType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option selected',
      properties: {
        option: type,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        //"option : Write with AI
      },
    });
    if (type === BioPromtType.CreatePrompt) {
      setLocalPrompt({ prompt: '', response: '' });
    }
    if (type === BioPromtType.AddBio) {
      setLocalPrompt({ prompt: 'Bio', response: '' });
    }
    addPromptSheetRef.current?.dismiss();
    setCurrentPromtType(type);
  };

  const onSelectPromt = useCallback((prompt: string, type: BioPromtType) => {
    promtTypeRef.current = type;
    setLocalPrompt({ prompt: prompt, response: '' });
    if (prompt === 'Bio') {
      setCurrentPromtType(BioPromtType.AddBio);
    } else {
      setCurrentPromtType(BioPromtType.AddPromtAnswer);
    }
  }, []);

  const onPressHeader = () => {
    Keyboard.dismiss();
    addPromptSheetRef.current?.present();
  };

  const handleEvent = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Save Button',
      properties: {
        onboarding_mode: userData?.flowName,
        flow:
          promtTypeRef.current === null
            ? BioPromtType.AddBio
            : promtTypeRef.current,
        ...(showToast && { from: 'u1_match_rec' }),
      },
    });
  }, [showToast, userData?.flowName]);

  const onTipsClick = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileBio,
      eventName: 'Bio Hint Clicked',
    });
  };

  const onTipsIconLayout = useCallback((rect: IconRect) => {
    setTipsIconRect(rect);
  }, []);

  useEffect(() => {
    if (!bioOnly) return;
    const bioTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.BioTipsShown) ?? false;
    const timeout1 = setTimeout(() => {
      setTipsShown(bioTipsShown);
    }, 1500);
    const timeout2 = !bioTipsShown
      ? setTimeout(() => {
          primitiveStorage.set(MetaInfoStorageKeys.BioTipsShown, true);
          setTipsShown(true);
        }, 4000)
      : undefined;
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [bioOnly]);

  const saveAnswerAndCloseSheet = useCallback(
    ({ answer, prompt, isExternal }) => {
      if (prompt !== 'Bio') {
        handleEvent();
      }
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;
      if (bioOnly) {
        const newPrompts = [...bioPromptResponses];
        newPrompts.push({
          prompt: prompt ?? localPrompt.prompt,
          response: answer,
        });
        mutateAsync({ bioPromptResponses: newPrompts });
        return;
      }
      const newPrompts = [...bioPromptResponses];
      const newObj = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
        ...(!!isExternal && { is_external: isExternal }),
      };
      newPrompts[index] = newObj;
      if (userBio) {
        newPrompts.push(userBio);
      }
      mutateAsync({ bioPromptResponses: newPrompts });
    },
    [
      handleEvent,
      bioOnly,
      bioPromptResponses,
      userBio,
      index,
      localPrompt.prompt,
      mutateAsync,
    ]
  );

  const openAiPurchase = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'AIPlansScreen',
      params: {
        groupType: 'AI_PROFILE_ASSISTANT',
        isSwipeable: false,
        source: 'Add Prompts',
      },
    });
  }, [navigation]);

  const renderComponent = useMemo(() => {
    switch (currentPromtType) {
      case BioPromtType.AddBio:
        return (
          <AddBio
            initialAnswer={localPrompt.response}
            isLoading={isLoading}
            openAiPurchase={openAiPurchase}
            selectedPrompt={localPrompt.prompt}
            showFeedbackButton={showFeedbackButton}
            onSubmit={saveAnswerAndCloseSheet}
            onTipsClick={onTipsClick}
          />
        );
      case BioPromtType.CreatePrompt:
        return (
          <CreateOwnPrompt
            initialAnswer={localPrompt.response}
            isLoading={isLoading}
            selectedPrompt={localPrompt.prompt}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      case BioPromtType.ExplorePrompts:
        return (
          <AllPrompts
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onSelectPrompt={(prompt) =>
              onSelectPromt(prompt, BioPromtType.ExplorePrompts)
            }
          />
        );
      case BioPromtType.PickPrompt:
        return (
          <PickPromptRandomly
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onSelectPrompt={(prompt) =>
              onSelectPromt(prompt, BioPromtType.PickPrompt)
            }
          />
        );
      case BioPromtType.AddPromtAnswer:
        return (
          <AddPromtAnswer
            initialAnswer={localPrompt.response}
            isLoading={isLoading}
            openAiPurchase={openAiPurchase}
            selectedPrompt={localPrompt.prompt}
            showFeedbackButton={showFeedbackButton}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      default:
        return null;
    }
  }, [
    currentPromtType,
    localPrompt.response,
    localPrompt.prompt,
    isLoading,
    showFeedbackButton,
    saveAnswerAndCloseSheet,
    openAiPurchase,
    onSelectPromt,
  ]);

  // Keyboard listeners replaced by useKeyboardInsets hook

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!isPromtSave.current && promtTypeRef.current !== null) {
        e.preventDefault();
        setCurrentPromtType(promtTypeRef.current);
        promtTypeRef.current = null;
      }
      if (onPromtSave) onPromtSave(isPromtSave.current);
    });
    return () => {
      listener();
    };
  }, [navigation, onPromtSave]);
  return (
    <Animated.View style={[styles.keyboardAvoidingView, animatedPaddingStyle]}>
      <ScreenFrame shouldCloseKeyboard colors={gradients.primaryWhite}>
        <View style={styles.wrapper}>
          {renderComponent}
          <AddPromptsHeader
            bioOnly={bioOnly}
            onPressBack={onPressBack}
            onPressHeader={onPressHeader}
            onTipsIconLayout={onTipsIconLayout}
          />
          <Show when={!!showBackToMatch && !bioOnly}>
            <Pressable style={styles.backToMatchWrap} onPress={onPressBack}>
              <FastImage
                resizeMode="cover"
                source={{ uri: matchUserPic ?? '' }}
                style={styles.profilePicWrap}
              />
              <StyledText style={styles.backToMatchText} variant="b2-m">
                Back to match
              </StyledText>
            </Pressable>
          </Show>
        </View>
        <BottomSheet ref={addPromptSheetRef}>
          <AddPromptSheetContent
            showAddBio={isBioAdded}
            showAiMode={isAiProfileLifetime}
            onSelect={selectPromptAndCloseSheet}
          />
        </BottomSheet>
      </ScreenFrame>
      {tipsIconRect && !tipsShown ? (
        <Animated.View
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(150)}
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: tipsIconRect.y + tipsIconRect.height + dimensions[3],
            right: 8,
            zIndex: 100,
          }}
        >
          <View style={styles.tipIconContainer}>
            <Tip color={colors.common.black} size={dimensions[1]} />
          </View>
          <View style={styles.tipTextContainer}>
            <StyledText
              style={{ color: colors.primary.blueShadesBlue_8 }}
              variant="b2-m"
            >
              What should I write in Bio?
            </StyledText>
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
};

export default AddPromptsScreen;
