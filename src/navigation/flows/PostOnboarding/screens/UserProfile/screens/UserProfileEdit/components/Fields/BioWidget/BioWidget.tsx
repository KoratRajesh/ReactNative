import {
  BottomModal,
  BottomModalRef,
  BotIcon,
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
import { styles } from './styles';
import { NavigationProp as OnboardingNavigationProp } from '@navigation/flows/Onboarding/types';
const BioWidget = ({
  isOnboarding = false,
  isHideTitle = false,
  isOpenProfileCompletion = false,
}: {
  isOnboarding?: boolean;
  isHideTitle?: boolean;
  isOpenProfileCompletion?: boolean;
}) => {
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
      progress: data.profileCompletionPercentage,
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
    if (!isOnboarding) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileBio,
        eventName: 'Add Bio',
        properties: {
          profile_completion_percentage: userData?.progress,
          onboarding_mode: userData?.onboardingMode,
        },
      });
    }
    AnalyticsManager.logEvent({
      eventType: isOnboarding
        ? EventEnum.OnboardingBio
        : EventEnum.EditProfileBio,
      eventName: 'Option selected',
      properties: {
        option: 'Add a bio',
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
      },
    });
    setTimeout(() => {
      if (isOnboarding) {
        (navigation as unknown as OnboardingNavigationProp).navigate(
          'AddPrompts',
          {
            promt: 'Bio',
            index: 0,
            response: '',
            bioOnly: true,
            isOnboarding: true,
          }
        );
      } else {
        navigation.navigate('UserProfile', {
          screen: 'AddPrompts',
          params: {
            type: 'Add a bio' as BioPromtType,
            promt: 'Bio',
            index: 0,
            response: '',
            onPromtSave: () => {},
            bioOnly: true,
            isOnboarding: isOnboarding,
            openProfileCompletion: isOpenProfileCompletion,
          },
        });
      }
    }, 250);
  }, [
    isAiProfileLifetime,
    isBioAdded,
    isOnboarding,
    navigation,
    onPressEdit,
    userData?.onboardingMode,
    userData?.progress,
    userData?.verificationState,
    isOpenProfileCompletion,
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
        Toast.show({
          text1: 'Failed to save prompt and answer. Please try again later.',
          type: 'warningToast',
        });
        return;
      }
      setTimeout(() => {
        if (isOnboarding) {
          (navigation as unknown as OnboardingNavigationProp).navigate(
            'AddPrompts',
            {
              promt: 'Bio',
              index: bioIndex,
              response: (allPrompts ?? [])[bioIndex]?.response ?? '',
              bioOnly: true,
              isOnboarding: true,
            }
          );
          return;
        }
        navigation.navigate('UserProfile', {
          screen: 'AddPrompts',
          params: {
            type: BioPromtType.AddBio,
            promt: (allPrompts ?? [])[bioIndex]?.prompt,
            index: bioIndex,
            response: (allPrompts ?? [])[bioIndex]?.response,
            onPromtSave: () => {},
            showFeedbackButton: calledFromAi,
            isOnboarding: isOnboarding,
            bioOnly: true,
            openProfileCompletion: isOpenProfileCompletion,
          },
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
      isOpenProfileCompletion,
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
      {!isHideTitle && !isOnboarding && (
        <StyledText variant="h3">Add a bio to introduce yourself</StyledText>
      )}
      <Pressable
        disabled={isBioAdded}
        style={styles.container}
        onPress={onBioWidgetPress}
      >
        <View
          style={[styles.cardBackground1, { bottom: isOnboarding ? 0 : 100 }]}
        />

        <View
          style={[styles.cardBackground2, { bottom: isOnboarding ? 0 : 100 }]}
        />

        <View style={styles.cardMain}>
          <View style={styles.cardMainContent}>
            <View style={styles.dotsContainer}>
              {[...Array(dotCount)].map((_, index) => (
                <LinearGradient
                  key={index.toString()}
                  colors={['#BED7E7', '#DEEDF7']}
                  end={{ x: 0, y: 0 }}
                  start={{ x: 1, y: 0 }}
                  style={[
                    styles.dot,
                    {
                      height: DOT_HEIGHT,
                      marginTop: index === 0 ? 0 : DOT_MARGIN_TOP,
                    },
                  ]}
                />
              ))}
            </View>
            <View style={styles.textContent} onLayout={onTextContentLayout}>
              {!isBioAdded ? (
                <View style={styles.noBioWrapper}>
                  <View style={styles.noBioHeader}>
                    <IconButton
                      size={isOnboarding ? 'xs' : 'md'}
                      icon={
                        <PlusIcon
                          color={colors.common.white}
                          size={dimensions[3]}
                        />
                      }
                      onPress={onBioWidgetPress}
                    />
                    <StyledText style={styles.bioTitle} variant="b-ultra">
                      Bio
                    </StyledText>
                  </View>
                  <StyledText style={styles.noBioSubtitle} variant="b2-i">
                    Say something that feels like you. Keep it real.
                  </StyledText>
                </View>
              ) : (
                <View style={styles.bioWrapper}>
                  <StyledText style={styles.bioTitleNoMargin} variant="b-ultra">
                    Bio
                  </StyledText>
                  <StyledText variant="b1-m">{userBio?.response}</StyledText>
                </View>
              )}
            </View>
          </View>
          {!!isBioAdded && (
            <Pressable
              style={styles.editButtonWrapper}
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
              <View style={styles.divider} />
              <View style={styles.editActionWrapper}>
                <EditIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
                <StyledText style={styles.editText} variant="b1-m">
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

        {!isOnboarding && isAiProfileLifetime ? (
          <Pressable
            style={styles.aiButtonWrapper}
            onPress={onPressWriteWithAi}
          >
            <LinearGradient
              colors={['#03253A', '#093B5D']}
              style={styles.aiButtonGradient}
            />
            <BotIcon color={colors.background.tidalGreen} size={12} />
            <StyledText style={styles.aiButtonText} variant="c1">
              {isBioAdded ? 'MAKE IT BETTER WITH AI' : 'WRITE WITH AI'}
            </StyledText>
          </Pressable>
        ) : null}
      </Pressable>
    </View>
  );
};

export default React.memo(BioWidget);
