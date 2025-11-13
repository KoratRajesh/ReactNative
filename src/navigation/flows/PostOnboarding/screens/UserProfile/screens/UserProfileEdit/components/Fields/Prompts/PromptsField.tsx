import { LinearGradient } from 'expo-linear-gradient';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View, Pressable } from 'react-native';
import {
  BotIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  Show,
  StyledText,
  Tooltip,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { SinglePrompt } from './components';
import { Prompt } from '@types';
import { FieldRef } from '../types';
import AddPromptSheetContent from './components/AddPromptSheetContent';
import MenuSheetContent from './components/MenuSheetContent/MenuSheetContent';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';
import { BioPromtType } from './components/AddPromptSheetContent/types';
import { AnalyticsManager, EventEnum } from '@managers';
import Toast from 'react-native-toast-message';
import { styles } from './styles';
import { BasicEmptyDataTile } from '../../BasicEmptyDataTile';

const MAX_PROMPTS = 2;
const title = 'Written prompts';
const subTitle =
  "Drop truth bombs, get faster matches. Write something they'd swipe right for ;)";

const PromptsField = (props, ref) => {
  const showAiMode = true;
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const navigation = useNavigation<EditProfileNavigationProp>();
  const [localPrompt, setLocalPrompt] = useState<Prompt>();
  const [index, setIndex] = useState(0);

  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate } = useInitDataMutation();
  const [showTooltip, setShowTooltip] = useState(
    (userConfig?.showPromptsTooltip ?? 0) < 2
  );

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {},
    onError: () => {
      Toast.show({
        text1: 'Failed to save prompt and answer. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const onPressPickPrompt = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Add Prompt',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        is_ai_tag_visible: showAiMode,
      },
    });
    setLocalPrompt({ prompt: '', response: '' });
    setIndex(totalPrompts);
    addPromptSheetRef.current?.present();
  };

  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const isBioAdded = useMemo(() => {
    const promptsMap = prompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [prompts]);

  const totalPrompts = prompts.length;
  const onPressEdit = (item: Prompt, index: number) => {
    setIndex(index);
    setLocalPrompt(item);
    menuSheetRef.current?.present();
  };
  const onPressAi = (item: Prompt, index: number) => {
    let type = BioPromtType.AddPromtAnswer;
    if (item.prompt === 'Bio') {
      type = BioPromtType.AddBio;
    } else if (localPrompt?.is_external) {
      type = BioPromtType.CreatePrompt;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: "See what's missing",
      properties: { ...item },
    });
    navigation.navigate('AddPrompts', {
      type: type,
      promt: item.prompt,
      index: index,
      response: item.response,
      showFeedbackButton: true,
    });
  };
  const renderPrompts = prompts.map((prompt, index) => {
    return (
      <SinglePrompt
        key={prompt.prompt}
        prompt={prompt}
        onPressAi={() => onPressAi(prompt, index)}
        onPressEdit={() => onPressEdit(prompt, index)}
      />
    );
  });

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

  const selectPromtTypeCloseSheet = (type: BioPromtType) => {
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
    addPromptSheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('AddPrompts', {
        type: type,
        promt: type === BioPromtType.AddBio ? 'Bio' : '',
        index: index,
        response: '',
        onPromtSave: onPromtSave,
      });
    }, 250);
  };

  const closeMenuAndDeleteResponses = () => {
    menuSheetRef.current?.dismiss();
    const newPrompts = [...prompts];
    newPrompts.splice(index, 1);
    mutateAsync({ bioPromptResponses: newPrompts });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Remove this section',
      },
    });
  };

  const closeTooltip = () => {
    setShowTooltip(false);
    mutate({ showPromptsTooltip: 2 });
  };

  const closeMenuAndOpenPromptTypeSheet = () => {
    menuSheetRef.current?.dismiss();
    setTimeout(() => {
      addPromptSheetRef.current?.present();
    }, 250);
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Change prompt',
      },
    });
  };

  const closeMenuAndOpenAnswerScreen = (calledFromAi: boolean) => {
    let type = BioPromtType.AddPromtAnswer;
    const prompt = localPrompt?.prompt ?? '';
    if (prompt === 'Bio') {
      type = BioPromtType.AddBio;
    } else if (localPrompt?.is_external) {
      type = BioPromtType.CreatePrompt;
    }
    menuSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Edit answer',
      },
    });
    setTimeout(() => {
      navigation.navigate('AddPrompts', {
        type: type,
        promt: prompt,
        index: index,
        response: localPrompt?.response ?? '',
        onPromtSave: onPromtSave,
        showFeedbackButton: calledFromAi,
      });
    }, 500);
  };

  const onPromtSave = (isDataSave: boolean) => {
    if (isDataSave) {
      if ((userConfig?.showPromptsTooltip ?? 0) < 2) {
        closeTooltip();
      }
    } else {
      if (!localPrompt?.prompt) {
        addPromptSheetRef.current?.present();
      }
    }
  };

  useEffect(() => {
    if ((userConfig?.showPromptsTooltip ?? 0) < 2) {
      mutate({ showPromptsTooltip: (userConfig?.showPromptsTooltip ?? 0) + 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({ onAddField: onPressPickPrompt }));

  return (
    <>
      <View style={styles.wrapper}>
        <View>
          <Show when={showTooltip}>
            <Tooltip
              headingWrapExtraStyle={styles.toolTipHeadingWrap}
              innerWrapExtraStyle={styles.toolTipInnerWrap}
              label={'New selection of prompts just dropped!'}
              size="sm"
              textVariant="b2-m"
              tipSize={8}
              trailingIcon={
                <Pressable onPress={closeTooltip}>
                  <CrossIcon
                    color={colors.typography.tDisabled}
                    size={dimensions[4]}
                  />
                </Pressable>
              }
            />
          </Show>
          <View style={styles.headerWrapper}>
            <StyledText style={styles.titleText} variant="h3">
              {title}
            </StyledText>
            <StyledText style={styles.subTitleText} variant="b2-m">
              {subTitle}
            </StyledText>
          </View>
        </View>
        {renderPrompts}
        <Show when={totalPrompts < MAX_PROMPTS}>
          <View>
            <Show when={showAiMode}>
              <Pressable
                style={styles.aiPickerWrap}
                onPress={onPressPickPrompt}
              >
                <LinearGradient
                  colors={['#03253A', '#093B5D']}
                  style={styles.gradientBg}
                />
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  <BotIcon color={colors.background.tidalGreen} size={12} />
                  <StyledText style={styles.aiPickerTetx}>
                    WRITE WITH AI
                  </StyledText>
                </View>
              </Pressable>
            </Show>
            <View style={{ marginBottom: 22 }}>
              <BasicEmptyDataTile
                imageSource={require('@assets/images/common/moreAboutMe.webp')}
                title={'Pick a prompt & answer'}
                style={{
                  borderWidth: 1.2,
                  borderColor: colors.divider.dividerWhiteDiv,
                }}
                onPress={onPressPickPrompt}
              />
            </View>
          </View>
        </Show>
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          showAiMode
          showAddBio={isBioAdded}
          onSelect={selectPromtTypeCloseSheet}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <MenuSheetContent
          onChangePromptPress={closeMenuAndOpenPromptTypeSheet}
          onRemovePress={closeMenuAndDeleteResponses}
          onUpdateAnswerPress={() => closeMenuAndOpenAnswerScreen(false)}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef>(PromptsField);
