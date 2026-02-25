import {
  BottomModal,
  BottomModalRef,
  BotIcon,
  EditIcon,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useAiProfileFeatureStatus,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MenuSheetContent from '../PromptAnswer/MenuSheetContent';
import Toast from 'react-native-toast-message';
import { BioPromtType } from '../Prompts/components/AddPromptSheetContent/types';
import { EditProfileNavigationProp } from '../../../types';

const BioWidget = ({ isOnboarding = false }: { isOnboarding?: boolean }) => {
  const navigation = useNavigation<EditProfileNavigationProp>();

  const { data: userBio } = useUserDetailsQuery({
    select: (data) => data.userBio,
  });
  const { data: bioPromptResponses } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });
  const { data: allPrompts } = useUserDetailsQuery({
    select: (data) => data.allPrompts,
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
  const isBioAdded = !!userBio;
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
      onboardingMode: data.flowName,
    }),
  });
  const { data: welcomeData } = useWelcomeApiQuery();
  const source = welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic';

  const DOT_HEIGHT = 11;
  const DOT_MARGIN_TOP = 12;
  const DOT_STRIDE = DOT_HEIGHT + DOT_MARGIN_TOP;
  const MIN_DOTS = 3;

  const [dotCount, setDotCount] = useState(MIN_DOTS);

  const onTextContentLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const height = e.nativeEvent.layout.height;
      const computed = Math.ceil(height / DOT_STRIDE);
      setDotCount(Math.max(MIN_DOTS, computed));
    },
    [DOT_STRIDE]
  );

  // Reset dots to minimum when bio is removed — the layout event won't
  // fire again automatically since the view switches to the empty state.
  useEffect(() => {
    if (!isBioAdded) {
      setDotCount(MIN_DOTS);
    }
  }, [isBioAdded]);
  const onPressEdit = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);
  const onBioWidgetPress = useCallback(() => {
    if (isBioAdded) {
      onPressEdit();
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBio,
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
        type: 'Add a bio' as BioPromtType,
        promt: 'Bio',
        index: 0,
        response: '',
        onPromtSave: () => {},
        bioOnly: true,
        isOnboarding: isOnboarding,
      });
    }, 250);
  }, [
    isAiProfileLifetime,
    isBioAdded,
    isOnboarding,
    navigation,
    onPressEdit,
    userData?.onboardingMode,
    userData?.verificationState,
  ]);
  const closeMenuAndOpenAnswerScreen = useCallback(
    (calledFromAi: boolean) => {
      menuSheetRef.current?.dismiss();
      AnalyticsManager.logEvent({
        eventType: isOnboarding
          ? EventEnum.OnboardingBio
          : EventEnum.EditProfileBio,
        eventName: 'Edit Bio - Edit',
        properties: {
          source,
          onboarding_mode: userData?.onboardingMode,
          is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
          is_profile_verified:
            userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
          is_ai_for_profile_used:
            primitiveStorage.getBoolean(
              MetaInfoStorageKeys.UsedMakeItBetterPrompt
            ) ?? false
              ? 'yes'
              : 'no',
        },
      });
      const bioIndex = (allPrompts ?? []).findIndex(
        (prompt) => prompt.prompt === 'Bio' && !prompt.is_external
      );
      if (bioIndex === -1) {
        console.log('>>allPrompts', allPrompts);
        Toast.show({
          text1: 'Failed to save prompt and answer. Please try again later.',
          type: 'warningToast',
        });
        return;
      }
      setTimeout(() => {
        navigation.navigate('AddPrompts', {
          type: BioPromtType.AddBio,
          promt: (allPrompts ?? [])[bioIndex]?.prompt,
          index: bioIndex,
          response: (allPrompts ?? [])[bioIndex]?.response,
          onPromtSave: () => {},
          showFeedbackButton: calledFromAi,
          isOnboarding: isOnboarding,
          bioOnly: true,
        });
      }, 500);
    },
    [
      isOnboarding,
      userData?.onboardingMode,
      allPrompts,
      navigation,
      isAiProfileLifetime,
      source,
      userData?.verificationState,
    ]
  );
  const closeMenuAndDeleteResponses = useCallback(() => {
    menuSheetRef.current?.dismiss();

    mutateAsync({ bioPromptResponses: bioPromptResponses });
    AnalyticsManager.logEvent({
      eventType: isOnboarding
        ? EventEnum.OnboardingBio
        : EventEnum.EditProfileBio,
      eventName: 'Edit Bio - Remove',
      properties: {
        source,
        onboarding_mode: userData?.onboardingMode,
        is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
        is_profile_verified:
          userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
        is_ai_for_profile_used:
          primitiveStorage.getBoolean(
            MetaInfoStorageKeys.UsedMakeItBetterPrompt
          ) ?? false
            ? 'yes'
            : 'no',
      },
    });
  }, [
    bioPromptResponses,
    mutateAsync,
    userData?.onboardingMode,
    isOnboarding,
    source,
    isAiProfileLifetime,
    userData?.verificationState,
  ]);

  const onPressWriteWithAi = useCallback(() => {
    if (isAiProfileLifetime) {
      closeMenuAndOpenAnswerScreen(true);
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'Add Prompts',
          onSuccess: (
            type: string,
            _label: string,
            didBuyAnything?: boolean
          ) => {
            if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
              setTimeout(() => closeMenuAndOpenAnswerScreen(true), 500);
            }
          },
        },
      });
    }
  }, [closeMenuAndOpenAnswerScreen, isAiProfileLifetime, navigation]);

  return (
    <View>
      {!isOnboarding && (
        <StyledText variant="h3">Add a bio to introduce yourself</StyledText>
      )}
      <Pressable
        disabled={isBioAdded}
        style={{ paddingTop: 12, marginTop: dimensions[4] }}
        onPress={onBioWidgetPress}
      >
        <View
          style={{
            position: 'absolute',
            top: 12,
            left: dimensions[4],
            right: dimensions[4],
            bottom: isOnboarding ? 0 : 100,
            backgroundColor: colors.background.arcticBlue_1,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.background.arcticBlue,
            transform: [{ rotate: '8deg' }],
            zIndex: 1,
          }}
        />

        <View
          style={{
            position: 'absolute',
            top: 12,
            left: dimensions[2],
            right: dimensions[2],
            bottom: isOnboarding ? 0 : 100,
            backgroundColor: colors.background.arcticBlue_1,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.background.arcticBlue,
            transform: [{ rotate: '4deg' }],
            zIndex: 1,
          }}
        />

        <View
          style={{
            width: '100%',
            minHeight: 116,
            backgroundColor: colors.background.white,
            borderRadius: 16,
            borderWidth: 1.4,
            borderColor: colors.divider.dividerBlueDiv,
            paddingHorizontal: dimensions[3],
            paddingVertical: dimensions[4],
            gap: dimensions[3],
            borderStyle: 'dashed',
            zIndex: 5,
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            <View
              style={{
                justifyContent: 'flex-start',
                marginRight: dimensions[3],
                alignItems: 'center',
              }}
            >
              {[...Array(dotCount)].map((_, index) => (
                <LinearGradient
                  key={index.toString()}
                  colors={['#BED7E7', '#DEEDF7']}
                  end={{ x: 0, y: 0 }}
                  start={{ x: 1, y: 0 }}
                  style={{
                    width: 11.06,
                    height: DOT_HEIGHT,
                    borderRadius: 2.21,
                    marginTop: index === 0 ? 0 : DOT_MARGIN_TOP,
                  }}
                />
              ))}
            </View>
            <View
              style={{ flex: 1, flexGrow: 1 }}
              onLayout={onTextContentLayout}
            >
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
                  <StyledText variant="b1-m">{userBio?.response}</StyledText>
                </View>
              )}
            </View>
          </View>
          {!!isBioAdded && (
            <Pressable
              style={{ gap: dimensions[2] }}
              onPress={() => {
                AnalyticsManager.logEvent({
                  eventType: isOnboarding
                    ? EventEnum.OnboardingBio
                    : EventEnum.EditProfileBio,
                  eventName: isOnboarding ? 'Edit button' : 'Edit Bio',
                  properties: {
                    source,
                    onboarding_mode: userData?.onboardingMode,
                    is_ai_for_profile_purchased: isAiProfileLifetime
                      ? 'yes'
                      : 'no',
                    is_profile_verified:
                      userData?.verificationState === 'VERIFIED' ? 'yes' : 'no',
                    is_ai_for_profile_used:
                      primitiveStorage.getBoolean(
                        MetaInfoStorageKeys.UsedMakeItBetterPrompt
                      ) ?? false
                        ? 'yes'
                        : 'no',
                  },
                });
                onBioWidgetPress();
              }}
            >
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
                <EditIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
                <StyledText
                  style={{ color: colors.primary.yaleBlue }}
                  variant="b1-m"
                >
                  Edit
                </StyledText>
              </View>
            </Pressable>
          )}
        </View>
        <BottomModal ref={menuSheetRef}>
          <MenuSheetContent
            options={['Edit answer', 'Remove this section']}
            _colors={[
              colors.typography.vampireBlack,
              colors.semantics.cinnamonRed,
            ]}
            onOptionPress={(index) => {
              if (index == 0) {
                closeMenuAndOpenAnswerScreen(false);
              } else if (index === 1) {
                closeMenuAndDeleteResponses();
              }
            }}
          />
        </BottomModal>

        {!isOnboarding && (
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              borderRadius: borderRadii.md,
              overflow: 'hidden',
              padding: 10,
              paddingTop: 50,
              zIndex: 3,
              marginTop: -40,
              marginRight: 1,
              marginLeft: 1,
            }}
            onPress={onPressWriteWithAi}
          >
            <LinearGradient
              colors={['#03253A', '#093B5D']}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
            <BotIcon color={colors.background.tidalGreen} size={12} />
            <StyledText
              variant="c1"
              style={{
                color: colors.background.tidalGreen,
                letterSpacing: 1,
              }}
            >
              {isBioAdded ? 'MAKE IT BETTER WITH AI' : 'WRITE WITH AI'}
            </StyledText>
          </Pressable>
        )}
      </Pressable>
    </View>
  );
};

export default React.memo(BioWidget);
