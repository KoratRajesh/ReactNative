import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import FieldHeader from './FieldHeader';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  BotIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { SinglePrompt } from '../../UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components';
import { Prompt } from '@types';
import { BasicEmptyDataTile } from '../../UserProfile/screens/UserProfileEdit/components/BasicEmptyDataTile';
import AddPromptSheetContent from '../../UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { BioPromtType } from '../../UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';
import MenuSheetContent from '../../UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components/MenuSheetContent/MenuSheetContent';
import { useNavigation } from '@react-navigation/native';
import { ProfileCompletionNavigationProp } from '../types';
import { useEffect } from 'react';
import { RenderedComponentProps } from '../types';
import { useAiProfileFeatureStatus } from '@hooks';

const MAX_PROMPTS = 2;

const PromptsField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const showAiMode = isAiProfileLifetime;
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);

  const navigation = useNavigation<ProfileCompletionNavigationProp>();

  const [localPrompt, setLocalPrompt] = useState<Prompt>();
  const [index, setIndex] = useState(0);

  const prompts = useMemo(
    () => userData?.bioPromptResponses ?? [],
    [userData?.bioPromptResponses]
  );

  const totalPrompts = prompts.length;

  useEffect(() => {
    onValueChange(totalPrompts > 0);
  }, [prompts, onValueChange, totalPrompts]);

  const onPressPickPrompt = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: 'Add Prompt',
    //   properties: {
    //     is_ai_for_profile_purchased: isAiProfileLifetime,
    //     is_profile_verified: userData?.verificationState === 'VERIFIED',
    //     is_ai_tag_visible: showAiMode,
    //     onboarding_mode: userData?.onboardingMode,
    //   },
    // });
    setLocalPrompt({ prompt: '', response: '' });
    setIndex(totalPrompts);
    addPromptSheetRef.current?.present();
  }, [totalPrompts]);

  const renderAddCards = useMemo(() => {
    return (
      <Show when={totalPrompts < MAX_PROMPTS}>
        <View>
          <Show when={showAiMode}>
            <Pressable style={styles.aiPickerWrap} onPress={onPressPickPrompt}>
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
        <Show when={totalPrompts < MAX_PROMPTS - 1}>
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
      </Show>
    );
  }, [onPressPickPrompt, showAiMode, totalPrompts]);

  const onPressAi = (item: Prompt, index: number) => {
    let type = BioPromtType.AddPromtAnswer;
    if (item.prompt === 'Bio') {
      type = BioPromtType.AddBio;
    } else if (localPrompt?.is_external) {
      type = BioPromtType.CreatePrompt;
    }
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: "See what's missing",
    //   properties: { ...item, onboarding_mode: userData?.onboardingMode },
    // });
    navigation.navigate('UserProfile', {
      screen: 'AddPrompts',
      params: {
        type: type,
        promt: item.prompt,
        index: index,
        response: item.response,
        showFeedbackButton: true,
      },
    });
  };

  const onPressEdit = (item: Prompt, index: number) => {
    setIndex(index);
    setLocalPrompt(item);
    menuSheetRef.current?.present();
  };

  console.log('prompts', prompts);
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

  const onPromtSave = (isDataSave: boolean) => {
    if (isDataSave) {
      // if ((userConfig?.showPromptsTooltip ?? 0) < 2) {
      // closeTooltip();
      // }
    } else {
      if (!localPrompt?.prompt) {
        addPromptSheetRef.current?.present();
      }
    }
  };

  const isBioAdded = useMemo(() => {
    const promptsMap = prompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [prompts]);

  const selectPromtTypeCloseSheet = (type: BioPromtType) => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.PromptBottomSheet,
    //   eventName: 'Option selected',
    //   properties: {
    //     option: type,
    //     is_ai_for_profile_purchased: isAiProfileLifetime,
    //     is_profile_verified: userData?.verificationState === 'VERIFIED',
    //     onboarding_mode: userData?.onboardingMode,
    //     //"option : Write with AI
    //   },
    // });
    addPromptSheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('UserProfile', {
        screen: 'AddPrompts',
        params: {
          type: type,
          promt: type === BioPromtType.AddBio ? 'Bio' : '',
          index: index,
          response: '',
          onPromtSave: onPromtSave,
        },
      });
    }, 250);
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
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: 'Option Selected',
    //   properties: {
    //     option: 'Edit answer',
    //     onboarding_mode: userData?.onboardingMode,
    //   },
    // });
    setTimeout(() => {
      navigation.navigate('UserProfile', {
        screen: 'AddPrompts',
        params: {
          type: type,
          promt: prompt,
          index: index,
          response: localPrompt?.response ?? '',
          onPromtSave: onPromtSave,
          showFeedbackButton: calledFromAi,
        },
      });
    }, 500);
  };

  const closeMenuAndDeleteResponses = () => {
    menuSheetRef.current?.dismiss();
    // const newPrompts = [...prompts];
    // newPrompts.splice(index, 1);
    // if (userBio) {
    //   newPrompts.push(userBio);
    // }
    // mutateAsync({ bioPromptResponses: newPrompts });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: 'Option Selected',
    //   properties: {
    //     option: 'Remove this section',
    //     onboarding_mode: userData?.onboardingMode,
    //   },
    // });
  };

  const closeMenuAndOpenPromptTypeSheet = () => {
    menuSheetRef.current?.dismiss();
    setTimeout(() => {
      addPromptSheetRef.current?.present();
    }, 250);
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: 'Option Selected',
    //   properties: {
    //     option: 'Change prompt',
    //     onboarding_mode: userData?.onboardingMode,
    //   },
    // });
  };

  return (
    <>
      <View style={styles.wrap}>
        <FieldHeader field="prompts" />
        {renderPrompts}
        {renderAddCards}
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          showAddBio={isBioAdded}
          showAiMode={showAiMode}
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

const styles = StyleSheet.create({
  aiPickerTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  aiPickerWrap: {
    alignItems: 'center',
    borderBottomLeftRadius: borderRadii.sm,
    borderBottomRightRadius: borderRadii.sm,
    bottom: 0,
    height: dimensions[9],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[4.5],
    position: 'absolute',
    right: 0,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default PromptsField;
