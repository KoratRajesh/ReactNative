import {
  BottomModal,
  BottomModalRef,
  EditIcon,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAiProfileFeatureStatus,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useRef } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MenuSheetContent from '../PromptAnswer/MenuSheetContent';
import Toast from 'react-native-toast-message';
import { BioPromtType } from '../Prompts/components/AddPromptSheetContent/types';

export const BioWidget = () => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { data: bioPromptResponses = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {},
    onError: () => {
      Toast.show({
        text1: 'Failed to save prompt and answer. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const menuSheetRef = useRef<BottomModalRef>(null);
  const isBioAdded = useMemo(() => {
    const promptsMap = bioPromptResponses?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [bioPromptResponses]);
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
      onboardingMode: data.flowName,
    }),
  });
  const onPressEdit = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);
  const onBioWidgetPress = useCallback(() => {
    if (isBioAdded) {
      onPressEdit();
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option selected',
      properties: {
        option: 'Add a bio',
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
      },
    });
    setTimeout(() => {
      navigation.navigate('AddPrompts', {
        type: 'Add a bio',
        promt: 'Bio',
        index: 0,
        response: '',
        onPromtSave: () => {},
        bioOnly: true,
      });
    }, 250);
  }, [
    isAiProfileLifetime,
    isBioAdded,
    navigation,
    onPressEdit,
    userData?.onboardingMode,
    userData?.verificationState,
  ]);

  const closeMenuAndOpenPromptTypeSheet = useCallback(() => {
    menuSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Change prompt',
        onboarding_mode: userData?.onboardingMode,
      },
    });
  }, [userData?.onboardingMode]);
  const closeMenuAndDeleteResponses = useCallback(() => {
    menuSheetRef.current?.dismiss();
    const newPrompts = [
      ...bioPromptResponses.filter((prompt) => prompt.prompt == 'Bio'),
    ];
    mutateAsync({ bioPromptResponses: newPrompts });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Remove this section',
        onboarding_mode: userData?.onboardingMode,
      },
    });
  }, [bioPromptResponses, mutateAsync, userData?.onboardingMode]);

  const closeMenuAndOpenAnswerScreen = useCallback(
    (calledFromAi: boolean) => {
      menuSheetRef.current?.dismiss();
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Option Selected',
        properties: {
          option: 'Edit answer',
          onboarding_mode: userData?.onboardingMode,
        },
      });
      const bioIndex = bioPromptResponses.findIndex(
        (prompt) => prompt.prompt === 'Bio'
      );
      setTimeout(() => {
        navigation.navigate('AddPrompts', {
          type: BioPromtType.AddBio,
          promt: bioPromptResponses[bioIndex]?.prompt,
          index: bioIndex,
          response: bioPromptResponses[bioIndex]?.response,
          onPromtSave: () => {},
          showFeedbackButton: calledFromAi,
        });
      }, 500);
    },
    [bioPromptResponses, navigation, userData?.onboardingMode]
  );
  return (
    <TouchableOpacity
      style={{ paddingVertical: 12, paddingHorizontal: 8 }}
      onPress={onBioWidgetPress}
    >
      <View
        style={{
          position: 'absolute',
          top: 12,
          left: dimensions[4],
          right: dimensions[4],
          bottom: 12,
          backgroundColor: colors.background.arcticBlue_1,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.background.arcticBlue,
          transform: [{ rotate: '8deg' }],
        }}
      />

      <View
        style={{
          position: 'absolute',
          top: 12,
          left: dimensions[4],
          right: dimensions[4],
          bottom: 12,
          backgroundColor: colors.background.arcticBlue_1,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.background.arcticBlue,
          transform: [{ rotate: '4deg' }],
        }}
      />

      <View
        style={{
          width: '100%',
          minHeight: 116,
          backgroundColor: colors.background.white,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.background.arcticBlue,
          paddingHorizontal: dimensions[3],
          paddingVertical: dimensions[4],
          gap: dimensions[3],
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          <View
            style={{
              justifyContent: 'space-between',
              marginRight: dimensions[3],
              alignItems: 'center',
            }}
          >
            {[...Array(5)].map((_, index) => (
              <LinearGradient
                key={index.toString()}
                colors={['#BED7E7', '#DEEDF7']}
                end={{ x: 0, y: 0 }}
                start={{ x: 1, y: 0 }}
                style={{
                  width: 11.06,
                  height: 10.93,
                  borderRadius: 2.21,
                }}
              />
            ))}
          </View>
          <View style={{ flex: 1, flexGrow: 1 }}>
            {!isBioAdded ? (
              <View style={{ gap: dimensions[2] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <IconButton
                    icon={
                      <PlusIcon
                        color={colors.common.white}
                        size={dimensions[3]}
                      />
                    }
                  />
                  <StyledText
                    variant="b-ultra"
                    style={{
                      color: colors.primary.yaleBlue,
                      marginLeft: dimensions[2],
                    }}
                  >
                    Bio
                  </StyledText>
                </View>
                <StyledText
                  style={{ color: colors.typography.tDisabled }}
                  variant="b2-i"
                >
                  Say something that feels like you. Keep it real.
                </StyledText>
              </View>
            ) : (
              <View style={{ gap: dimensions[2] }}>
                <StyledText
                  variant="b-ultra"
                  style={{
                    color: colors.primary.yaleBlue,
                  }}
                >
                  Bio
                </StyledText>
                <StyledText variant="b1-m">
                  {
                    bioPromptResponses.find((prompt) => prompt.prompt === 'Bio')
                      ?.response
                  }
                </StyledText>
              </View>
            )}
          </View>
        </View>
        {!!isBioAdded && (
          <View style={{ gap: dimensions[2] }}>
            <View
              style={{
                height: 1.2,
                backgroundColor: colors.divider.dividerWhiteDiv,
              }}
            />
            <View
              style={{
                gap: dimensions[2],
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EditIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b1-m"
              >
                Edit
              </StyledText>
            </View>
          </View>
        )}
      </View>
      <BottomModal ref={menuSheetRef}>
        <MenuSheetContent
          onChangePromptPress={closeMenuAndOpenPromptTypeSheet}
          onRemovePress={closeMenuAndDeleteResponses}
          onUpdateAnswerPress={() => closeMenuAndOpenAnswerScreen(false)}
        />
      </BottomModal>
    </TouchableOpacity>
  );
};
