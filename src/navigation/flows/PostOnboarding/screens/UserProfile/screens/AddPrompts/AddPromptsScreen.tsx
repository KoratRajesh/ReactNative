import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { Keyboard, Pressable, View, ViewStyle } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AddBio,
  AllPrompts,
  CreateOwnPrompt,
  PickPromptRandomly,
} from './components';
import AddPromptSheetContent from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { BioPromtType } from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import AddPromtAnswer from './components/AddPromtAnswer';
import { Prompt } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const { onPromtSave, promt, response, type } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const isPromtSave = useRef(false);
  const promtTypeRef = useRef<BioPromtType | null>(null);
  const [currentPromtType, setCurrentPromtType] = useState(type ?? '');

  const [localPrompt, setLocalPrompt] = useState<Prompt>({
    prompt: promt,
    response: response,
  });

  const { data: bioPromptResponses = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const isBioAdded = useMemo(() => {
    const promptsMap = bioPromptResponses?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [bioPromptResponses]);

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      isPromtSave.current = true;
      onPressBack();
    },
  });

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.pop();
    }
  };

  const selectPromptAndCloseSheet = (type: BioPromtType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option selected',
      properties: {
        option: type,
      },
    });
    addPromptSheetRef.current?.dismiss();
    setCurrentPromtType(type);
  };

  const onBackPress = () => {};

  const onSelectFromAllPromt = (prompt: string) => {
    onSelectPromt(prompt, BioPromtType.ExplorePrompts);
  };

  const onSelectFromRandom = (prompt: string) => {
    onSelectPromt(prompt, BioPromtType.PickPrompt);
  };

  const onSelectPromt = (prompt: string, type: BioPromtType) => {
    promtTypeRef.current = type;
    setLocalPrompt({ prompt: prompt, response: '' });
    if (prompt === 'Bio') {
      setCurrentPromtType(BioPromtType.AddBio);
    } else {
      setCurrentPromtType(BioPromtType.AddPromtAnswer);
    }
  };

  const onPressHeader = () => {
    Keyboard.dismiss();
    addPromptSheetRef.current?.present();
  };

  const handleEvent = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Save Button',
      properties: {
        flow:
          promtTypeRef.current === null
            ? BioPromtType.AddBio
            : promtTypeRef.current,
      },
    });
  };

  const saveAnswerAndCloseSheet = useCallback(
    (answer: string, prompt?: string, isExternal?: boolean) => {
      handleEvent();
      const isExternalEdit = isExternal ?? route.params.isExternal;
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[route.params.index] = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
        ...(!!isExternalEdit && { is_external: isExternalEdit }),
      };
      console.log(newPrompts);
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
            onBackPress={onBackPress}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      case BioPromtType.CreatePrompt:
        return (
          <CreateOwnPrompt
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onBackPress={onBackPress}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      case BioPromtType.ExplorePrompts:
        return (
          <AllPrompts
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onBackPress={onBackPress}
            onSelectPrompt={onSelectFromAllPromt}
          />
        );
      case BioPromtType.PickPrompt:
        return (
          <PickPromptRandomly
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onBackPress={onBackPress}
            onSelectPrompt={onSelectFromRandom}
          />
        );
      case BioPromtType.AddPromtAnswer:
        return (
          <AddPromtAnswer
            initialAnswer={localPrompt.response}
            selectedPrompt={localPrompt.prompt}
            onBackPress={onBackPress}
            onSubmit={saveAnswerAndCloseSheet}
          />
        );
      default:
        return <View />;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPromtType, isLoading]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!isPromtSave.current && promtTypeRef.current !== null) {
        e.preventDefault();
        setCurrentPromtType(promtTypeRef.current);
        promtTypeRef.current = null;
      }
      onPromtSave(isPromtSave.current);
    });
    return () => {
      listener();
    };
  }, [navigation, onPromtSave]);

  return (
    <ScreenFrame shouldCloseKeyboard colors={gradients.primaryWhite}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrap}>
          <View style={[styles.gradient, wrapperStyle]}>
            <TopNavIconButton
              icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
              onPress={onPressBack}
            />
            <Pressable style={styles.header} onPress={onPressHeader}>
              <OutlinedText>Add prompts</OutlinedText>
              <View style={styles.arrow}>
                <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
              </View>
            </Pressable>
          </View>
        </View>
        {renderComponent}
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          isForEdit={false}
          showAddBio={isBioAdded}
          onSelect={selectPromptAndCloseSheet}
        />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default AddPromptsScreen;
