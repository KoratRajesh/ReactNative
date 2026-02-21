import { BackWithShaftIcon, ScreenFrame, TopNavIconButton } from '@components';
import { KeyboardAvoidingView, Platform, View, ViewStyle } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';
import { BioPromtType, Props } from './types';
import styles from './styles';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { Prompt } from '@types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AddBio,
  AddPromtAnswer,
  AllPrompts,
} from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/AddPrompts/components';
import { AnalyticsManager, EventEnum } from '@managers';

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const { promt, response, source } = route.params;

  const onboardingEventType = useMemo(() => {
    return source === 'Onboarding'
      ? EventEnum.OnboardingBio
      : EventEnum.OnboardingPrompts;
  }, [source]);

  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[14]) };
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

  const { data: bioPromptResponses = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      isPromtSave.current = true;
      onPressBack();
    },
  });

  const onTipsClick = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: onboardingEventType,
      eventName: 'Prompt Type',
      properties: {
        action: 'info_icon',
      },
    });
  }, [onboardingEventType]);

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onSelectPromt = useCallback(
    (prompt: string, type: BioPromtType) => {
      AnalyticsManager.logEvent({
        eventType: onboardingEventType,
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
    },
    [onboardingEventType]
  );

  const onSelectCategory = useCallback(
    (name: string) => {
      AnalyticsManager.logEvent({
        eventType: onboardingEventType,
        eventName: 'Prompt List',
        properties: {
          action: 'category_selected',
          category_name: name,
        },
      });
    },
    [onboardingEventType]
  );

  const saveAnswerAndCloseSheet = useCallback(
    ({ answer, prompt }) => {
      AnalyticsManager.logEvent({
        eventType: onboardingEventType,
        eventName: 'Prompt Type',
        properties: {
          action: 'save',
          type: prompt,
          prompt_text: answer,
        },
      });
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[route.params.index] = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
      };
      mutateAsync({ bioPromptResponses: newPrompts, isOnboarding: true });
    },
    [
      bioPromptResponses,
      route.params,
      localPrompt,
      mutateAsync,
      onboardingEventType,
    ]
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
    onSelectPromt,
    currentPromtType,
    isLoading,
    localPrompt,
    saveAnswerAndCloseSheet,
    onSelectCategory,
    onTipsClick,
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
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoidingView}
    >
      <ScreenFrame shouldCloseKeyboard colors={gradients.primaryBlue}>
        <View style={styles.wrapper}>
          {renderComponent}
          <View style={[styles.headerWrap, wrapperStyle]}>
            <TopNavIconButton
              icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
              onPress={onPressBack}
            />
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAvoidingView>
  );
};

export default AddPromptsScreen;
