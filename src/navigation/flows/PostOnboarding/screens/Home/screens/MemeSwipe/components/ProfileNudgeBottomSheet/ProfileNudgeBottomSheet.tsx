import { memo, useState, useEffect, useCallback, useMemo } from 'react';
import { View, Pressable, Keyboard, Platform } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  useAnimatedStyle,
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';
import { Chip, StyledText, PrimaryButton, HighlightedText } from '@components';
import { colors } from '@foundation';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useKeyboardInsets,
} from '@hooks';
import type { NavigationProp } from '../../types';
import SearchLanguages from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Languages/components/SearchLanguages';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import styles from './styles';

interface ProfileNudgeBottomSheetProps {
  type: 'verification' | 'lifestyle' | 'language';
  nudgeName: string;
  nudgeGender: string;
  nudgePhotoUrl: string;
  onClose: () => void;
}

const disablePressStates = new Set([
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'VERIFIED',
]);
const MAX_LANGUAGES = 5;

const PRONOUNS_MAP: Record<string, { object: string; subject: string }> = {
  'Non-Binary': { object: 'them', subject: 'they' },
  Female: { object: 'her', subject: 'she' },
  Male: { object: 'him', subject: 'he' },
};

const ProfileNudgeBottomSheet = ({
  type,
  nudgeName,
  nudgeGender,
  nudgePhotoUrl,
  onClose,
}: ProfileNudgeBottomSheetProps) => {
  const navigation = useNavigation<NavigationProp>();
  const [localDrink, setLocalDrink] = useState('');
  const [localSmoke, setLocalSmoke] = useState('');
  const [localLanguages, setLocalLanguages] = useState<string[]>([]);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setIsKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setIsKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const { height } = useKeyboardInsets();
  const animatedPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, height.value),
  }));

  const { data: config } = useFetchInitData();
  const { data: userDetails } = useUserDetailsQuery({});
  const showDrink = !userDetails?.drinkingHabit;
  const showSmoke = !userDetails?.smokingHabit;
  const drinkingChoices = config?.drinkingHabitChoices ?? [];
  const smokingChoices = config?.smokingHabitChoices || [];
  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });

  const { mutateAsync: saveUserDetails, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      // queryClient.invalidateQueries(QueryKeyGenerator.UserDetails());
      Toast.show({
        type: 'successToast',
        text1: 'Your profile is updated.',
      });
      onClose();
    },
    onError: () => {
      Toast.show({
        type: 'warningToast',
        text1: 'Failed to save changes. Please try again.',
      });
    },
  });

  const handlePressDrink = useCallback((item: string) => {
    setLocalDrink(item);
  }, []);

  const handlePressSmoke = useCallback((item: string) => {
    setLocalSmoke(item);
  }, []);

  const handleSaveLifestyle = useCallback(() => {
    if (localDrink || localSmoke) {
      const payload: Record<string, string> = {};
      if (localDrink) payload.drinkingHabit = localDrink;
      if (localSmoke) payload.smokingHabit = localSmoke;
      saveUserDetails(payload);
    }
  }, [localDrink, localSmoke, saveUserDetails]);

  const handleSaveLanguages = useCallback(() => {
    if (localLanguages.length > 0) {
      saveUserDetails({ languages: localLanguages });
    }
  }, [localLanguages, saveUserDetails]);
  const handleVerify = useCallback(() => {
    onClose();
    setTimeout(() => {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.VerifyProfileNudge,
      //   eventName: 'Clicked',
      //   properties: { flow: 'lgbt_verification_flow' },
      // });
      const verificationState = userDetails?.verificationState ?? 'NA';
      const hasVerified = userDetails?.hasAnySuccessfulProfileVerification;
      const retryVerificationAfterTs =
        userDetails?.retryVerificationAfterTs ?? 0;

      const shouldBlockVerification =
        (retryVerificationAfterTs > Date.now() &&
          ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
        hasVerified ||
        ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
          verificationState
        );
      if (
        shouldBlockVerification ||
        disablePressStates.has(verificationState)
      ) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { scrollToSection: 'verify' },
        });
      } else {
        navigation.navigate('ProfileVerification', {
          screen: 'VerificationTodos',
        });
      }
    }, 100);
  }, [
    navigation,
    onClose,
    userDetails?.hasAnySuccessfulProfileVerification,
    userDetails?.retryVerificationAfterTs,
    userDetails?.verificationState,
  ]);

  const { object: pronouns, subject: pronoun } = PRONOUNS_MAP[nudgeGender] ?? {
    object: 'them',
    subject: 'they',
  };

  const dismissKeyboard = useCallback(() => Keyboard.dismiss(), []);

  const onPressLang = useCallback((item: string) => {
    setLocalLanguages((prev) => {
      if (prev.includes(item)) {
        return prev.filter((lang) => lang !== item);
      }
      if (prev.length >= MAX_LANGUAGES) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return prev;
      }
      return [...prev, item];
    });
  }, []);

  const displayedLanguages = useMemo(() => {
    return Array.from(
      new Set([...frequentlySelectedLanguages, ...localLanguages])
    );
  }, [frequentlySelectedLanguages, localLanguages]);

  const isIos18Above =
    Platform.OS === 'ios' && parseInt(Platform.Version as string, 10) > 18;

  const content = (
    // <Pressable style={styles.wrapper} onPress={Keyboard.dismiss}>
    <Animated.View
      layout={LinearTransition.duration(300)}
      style={[styles.wrapper, animatedPaddingStyle]}
    >
      {!isKeyboardVisible && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={styles.headerViewWrapper}
        >
          <View style={styles.avatarContainer}>
            <FastImage
              resizeMode="cover"
              source={{ uri: nudgePhotoUrl }}
              style={styles.avatar}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/schmooze-seal.webp')}
              style={styles.schmoozeSeal}
            />
          </View>

          {/* Main Headlines */}
          <View style={styles.headerContainer}>
            {type === 'verification' && (
              <HighlightedText
                exactMatch
                color={colors.primary.yaleBlue}
                colorVariant="h3"
                coloredWords={[`${nudgeName}`, `prefers verified profiles`]}
                normalColor={colors.typography.vampireBlack}
                style={styles.centerText}
                text={`${nudgeName} is verified and prefers verified profiles. Get verified now?`}
                variant="h3"
              />
            )}
            {type === 'lifestyle' && (
              <HighlightedText
                exactMatch
                color={colors.primary.yaleBlue}
                colorVariant="h4"
                coloredWords={[`${nudgeName}`]}
                normalColor={colors.typography.vampireBlack}
                style={styles.centerText}
                text={`${nudgeName} added ${pronouns} lifestyle preferences. What about you?`}
                variant="h4"
              />
            )}
            {type === 'language' && (
              <HighlightedText
                exactMatch
                color={colors.primary.yaleBlue}
                colorVariant="h4"
                coloredWords={[`${nudgeName}`, `${pronouns}`]}
                normalColor={colors.typography.vampireBlack}
                style={styles.centerText}
                text={`${nudgeName} added the languages ${pronoun} speaks. What about you?`}
                variant="h4"
              />
            )}
          </View>
        </Animated.View>
      )}

      {/* Dynamic Body Content */}
      <Animated.View
        layout={LinearTransition.duration(300)}
        style={styles.bodyWrapper}
      >
        {type === 'verification' && (
          <PrimaryButton
            label="Verify my profile"
            size="lg"
            onPress={handleVerify}
          />
        )}
        {type === 'lifestyle' && (
          <View style={styles.lifestyleContainer}>
            {showDrink ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrap}>
                    <FastImage
                      source={require('@images/user-profile-edit-screen/drinking.webp')}
                      style={styles.sectionIcon}
                    />
                  </View>
                  <StyledText>Do you drink?</StyledText>
                </View>
                <View style={styles.chipsRow}>
                  {drinkingChoices.map((choice) => (
                    <Chip
                      key={choice}
                      isSelected={localDrink === choice}
                      label={choice}
                      onPress={() => handlePressDrink(choice)}
                    />
                  ))}
                </View>
              </View>
            ) : null}
            {showDrink && showSmoke ? <View style={styles.divider} /> : null}
            {showSmoke ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrap}>
                    <FastImage
                      source={require('@images/user-profile-edit-screen/smoking.webp')}
                      style={styles.sectionIcon}
                    />
                  </View>
                  <StyledText>Do you smoke?</StyledText>
                </View>
                <View style={styles.chipsRow}>
                  {smokingChoices.map((choice) => (
                    <Chip
                      key={choice}
                      isSelected={localSmoke === choice}
                      label={choice}
                      onPress={() => handlePressSmoke(choice)}
                    />
                  ))}
                </View>
              </View>
            ) : null}
            <View style={styles.saveBtnPadding}>
              <PrimaryButton
                isDisabled={isLoading || (!localDrink && !localSmoke)}
                isLoading={isLoading}
                label="Save"
                size="lg"
                onPress={handleSaveLifestyle}
              />
            </View>
          </View>
        )}

        {type === 'language' && (
          <View style={styles.languageContainer}>
            {!isKeyboardVisible && (
              <Animated.View
                entering={FadeIn.duration(200)}
                exiting={FadeOut.duration(200)}
                layout={LinearTransition.duration(300)}
                style={styles.languageSelectionHeader}
              >
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-swipe-screen/language-icon.webp')}
                  style={styles.sectionIcon}
                />
                <View style={styles.flexCenter}>
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="h4"
                  >
                    Languages you know
                  </StyledText>
                  <StyledText style={styles.languageCounter} variant="b2-m">
                    {localLanguages.length} of {MAX_LANGUAGES} selected
                  </StyledText>
                </View>
              </Animated.View>
            )}
            <Pressable onPress={dismissKeyboard}>
              {localLanguages.length < MAX_LANGUAGES && (
                <Animated.View
                  entering={FadeIn.duration(200)}
                  exiting={FadeOut.duration(200)}
                  layout={LinearTransition.duration(300)}
                  style={styles.searchLanguagesWrapper}
                >
                  <SearchLanguages
                    useAbsoluteDropdown
                    maxHeight={212}
                    onAdd={onPressLang}
                  />
                </Animated.View>
              )}
              <Animated.View
                layout={LinearTransition.duration(300)}
                style={[styles.languages, styles.languagesZIndex]}
              >
                {displayedLanguages.map((lang) => {
                  const isSelected = localLanguages.includes(lang);
                  return (
                    <Chip
                      key={lang}
                      isSelected={isSelected}
                      label={lang}
                      onPress={() => onPressLang(lang)}
                    />
                  );
                })}
              </Animated.View>
            </Pressable>
            <View style={styles.saveBtnPaddingLanguage}>
              <PrimaryButton
                isDisabled={isLoading || localLanguages.length === 0}
                isLoading={isLoading}
                label="Save"
                size="lg"
                onPress={handleSaveLanguages}
              />
            </View>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );

  return isIos18Above ? (
    <KeyboardAdjustableFrame keyboardGap={8}>{content}</KeyboardAdjustableFrame>
  ) : (
    content
  );
};

export default memo(ProfileNudgeBottomSheet);
