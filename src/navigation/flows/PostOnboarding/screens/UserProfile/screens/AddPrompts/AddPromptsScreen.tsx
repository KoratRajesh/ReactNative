import {
  BottomSheet,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { gradients } from '@foundation';
import {
  useFetchAvailableItems,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Prompt, PurchasableGroupTypes } from '@types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, View } from 'react-native';
import Toast from 'react-native-toast-message';
import AddPromptSheetContent from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { BioPromtType } from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';
import {
  AddBio,
  AddPromptsHeader,
  AllPrompts,
  CreateOwnPrompt,
  PickPromptRandomly,
} from './components';
import AddPromtAnswer from './components/AddPromtAnswer';
import styles from './styles';
import { Props } from './types';
import { PaymentSuccessInfoModal } from '../../../Monetization/screens/Pricing/components';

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
  } = route.params;
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const isPromtSave = useRef(false);
  const promtTypeRef = useRef<BioPromtType | null>(null);
  const [currentPromtType, setCurrentPromtType] = useState(type ?? '');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const [localPrompt, setLocalPrompt] = useState<Prompt>({
    prompt: promt,
    response: response,
  });

  const { data: bioPromptResponses = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const showBackToMatch = useMemo(() => {
    return (
      matchUserPic &&
      (currentPromtType === BioPromtType.PickPrompt ||
        currentPromtType === BioPromtType.ExplorePrompts)
    );
  }, [matchUserPic, currentPromtType]);

  const isBioAdded = useMemo(() => {
    const promptsMap = bioPromptResponses?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [bioPromptResponses]);

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      isPromtSave.current = true;
      if (showToast) {
        Toast.show({
          type: 'successToast',
          text1: `The prompt has been added successfully.`,
        });
      }
      onPressBack();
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
    }),
  });
  const { data: availableItems } = useFetchAvailableItems({});
  const isAiProfileLifetime = useMemo(() => {
    const aiProfileAssistantCombo = availableItems?.combos?.find(
      (combo) => combo.groupType === 'AI_PROFILE_ASSISTANT'
    );
    return aiProfileAssistantCombo?.validityType === 'LIFETIME';
  }, [availableItems?.combos]);

  const selectPromptAndCloseSheet = (type: BioPromtType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option selected',
      properties: {
        option: type,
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
        flow:
          promtTypeRef.current === null
            ? BioPromtType.AddBio
            : promtTypeRef.current,
        ...(showToast && { from: 'u1_match_rec' }),
      },
    });
  }, [showToast]);

  const onTipsClick = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Bio Hint Clicked',
    });
  };

  const saveAnswerAndCloseSheet = useCallback(
    ({ answer, prompt, isExternal }) => {
      handleEvent();
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[index] = {
        prompt: prompt ?? localPrompt.prompt,
        response: answer,
        ...(!!isExternal && { is_external: isExternal }),
      };
      mutateAsync({ bioPromptResponses: newPrompts });
    },
    [handleEvent, bioPromptResponses, index, localPrompt.prompt, mutateAsync]
  );

  const [
    isPaymentSuccessInfoModalVisible,
    setIsPaymentSuccessInfoModalVisible,
  ] = useState(false);
  const [groupType, setGroupType] = useState<PurchasableGroupTypes | ''>('');

  const onTapClosePaymentSuccessInfoModal = () => {
    setIsPaymentSuccessInfoModalVisible(false);
  };

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
        setGroupType('AI_PROFILE_ASSISTANT');
        setIsPaymentSuccessInfoModalVisible(true);
      }
    },
    []
  );

  const openAiPurchase = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'AIPlansScreen',
      params: {
        groupType: 'AI_PROFILE_ASSISTANT',
        isSwipeable: false,
        source: 'Add Prompts',
        onSuccess: onSuccessAIPlans,
      },
    });
  }, [navigation, onSuccessAIPlans]);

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

  // Keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (event) => {
        setKeyboardHeight(event.endCoordinates.height);
        setIsKeyboardVisible(true);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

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
    <View
      style={[
        styles.keyboardAvoidingView,
        isKeyboardVisible && { paddingBottom: keyboardHeight },
      ]}
    >
      <ScreenFrame shouldCloseKeyboard colors={gradients.primaryWhite}>
        <View style={styles.wrapper}>
          {renderComponent}
          <AddPromptsHeader
            onPressBack={onPressBack}
            onPressHeader={onPressHeader}
          />
          <Show when={!!showBackToMatch}>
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
            showAiMode
            showAddBio={isBioAdded}
            onSelect={selectPromptAndCloseSheet}
          />
        </BottomSheet>
      </ScreenFrame>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isPaymentSuccessInfoModalVisible}
      >
        <PaymentSuccessInfoModal
          groupType={groupType}
          onClose={onTapClosePaymentSuccessInfoModal}
        />
      </Modal>
    </View>
  );
};

export default AddPromptsScreen;
