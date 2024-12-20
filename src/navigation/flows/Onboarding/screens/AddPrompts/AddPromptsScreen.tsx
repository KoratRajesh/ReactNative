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

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const { promt, response } = route.params;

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

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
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

  const handleEvent = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: 'Save Button',
    //   properties: {
    //     flow:
    //       promtTypeRef.current === null
    //         ? BioPromtType.AddBio
    //         : promtTypeRef.current,
    //   },
    // });
  };

  const saveAnswerAndCloseSheet = useCallback(
    ({ answer, prompt }) => {
      handleEvent();
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[route.params.index] = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
      };
      mutateAsync({ bioPromptResponses: newPrompts });
    },
    [bioPromptResponses, route.params, localPrompt, mutateAsync]
  );

  const renderComponent = useMemo(() => {
    switch (currentPromtType) {
      case BioPromtType.AddBio:
        return (
          <AddBio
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
            theme="blue"
            onSelectPrompt={(prompt) =>
              onSelectPromt(prompt, BioPromtType.ExplorePrompts)
            }
          />
        );
      case BioPromtType.AddPromtAnswer:
        return (
          <AddPromtAnswer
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
