import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import { Keyboard, KeyboardAvoidingView, Platform, View } from 'react-native';
import { gradients } from '@foundation';
import { BioPromtType, Props } from './types';
import styles from './styles';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { Prompt } from '@types';
import {
  AddBio,
  AddPromptsHeader,
  AddPromtAnswer,
  AllPrompts,
} from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/AddPrompts/components';
import { AnalyticsManager, EventEnum } from '@managers';
import AddPromptSheetContent from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const { promt, response, bioOnly = false, isOnboarding } = route.params;

  const isPromtSave = useRef(false);
  const promtTypeRef = useRef<BioPromtType | null>(null);
  const [currentPromtType, setCurrentPromtType] = useState(
    promt === 'Bio'
      ? BioPromtType.AddBio
      : response !== ''
      ? BioPromtType.AddPromtAnswer
      : BioPromtType.ExplorePrompts
  );

  const [localPrompt, setLocalPrompt] = useState<Prompt>({
    prompt: promt,
    response: response,
  });
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();

  const { data: userData } = useUserDetailsQuery();
  const bioPromptResponses = useMemo(
    () => userData?.bioPromptResponses ?? [],
    [userData?.bioPromptResponses]
  );
  const allPrompts = useMemo(
    () => userData?.allPrompts ?? [],
    [userData?.allPrompts]
  );

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      isPromtSave.current = true;
      onPressBack();
    },
  });

  const onTipsClick = useCallback(() => {
    if (localPrompt.prompt === 'Bio') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingBio,
        eventName: 'Bio Hint Clicked',
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPrompts,
        eventName: 'Prompt Type',
        properties: {
          action: 'info_icon',
        },
      });
    }
  }, [localPrompt.prompt]);

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onSelectPromt = useCallback((prompt: string, type: BioPromtType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPrompts,
      eventName: 'Prompt List',
      properties: {
        action: 'prompt_selected',
        type: prompt,
      },
    });
    promtTypeRef.current = type;
    setLocalPrompt({ prompt: prompt, response: '' });
    if (prompt === 'Bio') {
      setCurrentPromtType(BioPromtType.AddBio);
    } else {
      setCurrentPromtType(BioPromtType.AddPromtAnswer);
    }
  }, []);

  const onSelectCategory = (name: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPrompts,
      eventName: 'Prompt List',
      properties: {
        action: 'category_selected',
        category_name: name,
      },
    });
  };

  const saveAnswerAndCloseSheet = useCallback(
    ({ answer, prompt }: { answer: string; prompt: string }) => {
      if (prompt !== 'Bio') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPrompts,
          eventName: 'Prompt Type',
          properties: {
            action: 'save',
            type: prompt,
            prompt_text: answer,
          },
        });
      }
      const formattedText = answer.replace(/\s/g, '') || '';
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[route.params.index] = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
      };
      mutateAsync({ bioPromptResponses: newPrompts, isOnboarding: true });
    },
    [bioPromptResponses, route.params, localPrompt, mutateAsync]
  );

  const renderComponent = useMemo(() => {
    switch (currentPromtType) {
      case BioPromtType.AddBio:
        return (
          <AddBio
            isOnboarding
            initialAnswer={localPrompt.response}
            isLoading={isLoading}
            selectedPrompt={localPrompt.prompt}
            onSubmit={saveAnswerAndCloseSheet}
            onTipsClick={onTipsClick}
          />
        );
      case BioPromtType.ExplorePrompts:
        return (
          <AllPrompts
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            theme="blue"
            onSelectCategory={onSelectCategory}
            onSelectPrompt={(prompt) =>
              onSelectPromt(prompt, BioPromtType.ExplorePrompts)
            }
          />
        );
      case BioPromtType.AddPromtAnswer:
        return (
          <AddPromtAnswer
            isOnboarding
            initialAnswer={localPrompt.response}
            isLoading={isLoading}
            selectedPrompt={localPrompt.prompt}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      default:
        return <View />;
    }
  }, [
    currentPromtType,
    localPrompt.response,
    localPrompt.prompt,
    isLoading,
    saveAnswerAndCloseSheet,
    onTipsClick,
    onSelectPromt,
  ]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!isPromtSave.current && promtTypeRef.current !== null) {
        e.preventDefault();
        setCurrentPromtType(promtTypeRef.current);
        promtTypeRef.current = null;
      }
    });
    return () => {
      listener();
    };
  }, [navigation]);

  const addPromptSheetRef = useRef<BottomSheetRef>(null);

  const onPressHeader = () => {
    Keyboard.dismiss();
    addPromptSheetRef.current?.present();
  };

  const isBioAdded = useMemo(() => {
    const promptsMap = allPrompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [allPrompts]);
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
        is_ai_for_profile_purchased: false,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
    addPromptSheetRef.current?.dismiss();
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoidingView}
    >
      <ScreenFrame shouldCloseKeyboard colors={gradients.primaryBlue}>
        <View style={styles.wrapper}>
          {renderComponent}
          <AddPromptsHeader
            bioOnly={bioOnly}
            isOnboarding={isOnboarding}
            onPressBack={onPressBack}
            onPressHeader={onPressHeader}
            onTipsIconLayout={() => {}}
          />
        </View>
        <BottomSheet ref={addPromptSheetRef}>
          <AddPromptSheetContent
            showAddBio={isBioAdded}
            showAiMode={isAiProfileLifetime}
            onSelect={selectPromptAndCloseSheet}
          />
        </BottomSheet>
      </ScreenFrame>
    </KeyboardAvoidingView>
  );
};

export default AddPromptsScreen;
