import { memo, useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Keyboard,
  FlatList,
  TextInput,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';

import {
  Chip,
  CrossIcon,
  Show,
  StyledText,
  IconButton,
  PrimaryButton,
  HighlightedText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useLanguageSearchQuery,
} from '@hooks';
import type { NavigationProp } from '../../types';

interface ProfileNudgeBottomSheetProps {
  type: 'verification' | 'lifestyle' | 'language';
  nudgeName: string;
  nudgeGender: string;
  nudgePhotoUrl: string;
  isNudgeVerified: boolean;
  onClose: () => void;
}

const MAX_LANGUAGES = 5;
const ProfileNudgeBottomSheet = ({
  type,
  nudgeName = 'Aditi',
  nudgeGender = 'Female',
  nudgePhotoUrl,
  isNudgeVerified = true,
  onClose,
}: ProfileNudgeBottomSheetProps) => {
  const navigation = useNavigation<NavigationProp>();
  const [localDrink, setLocalDrink] = useState('');
  const [localSmoke, setLocalSmoke] = useState('');
  const [localLanguages, setLocalLanguages] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: config } = useFetchInitData();
  const drinkingChoices = config?.drinkingHabitChoices || [
    'Drink often',
    'Drink socially',
    'Rarely drink',
    "Don't drink",
  ];
  const smokingChoices = config?.smokingHabitChoices || [
    'Smoke often',
    'Smoke socially',
    'Rarely smoke',
    "Don't smoke",
  ];
  const frequentlySelectedLanguages = config?.frequentlySelectedLanguages || [];

  const { data: languagesList = [] } = useLanguageSearchQuery({ searchTerm });

  const { mutateAsync: saveUserDetails, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      // queryClient.invalidateQueries(QueryKeyGenerator.UserDetails());
      Toast.show({
        type: 'successToast',
        text1: 'Successfully updated your profile!',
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

  // Pronouns logic based on the nudge user gender
  const pronouns = useMemo(() => {
    const isFemale = nudgeGender?.toLowerCase() === 'female';
    const isMale = nudgeGender?.toLowerCase() === 'male';
    return {
      preferText: isFemale
        ? 'prefers verified profiles'
        : isMale
        ? 'prefers verified profiles'
        : 'prefers verified profiles',
      lifestyleText: isFemale
        ? 'lifestyle preferences'
        : isMale
        ? 'lifestyle preferences'
        : 'lifestyle preferences',
      languageText: isFemale
        ? 'languages she speaks'
        : isMale
        ? 'languages he speaks'
        : 'languages they speak',
    };
  }, [nudgeGender]);

  const handlePressDrink = (item: string) => {
    setLocalDrink(item);
  };

  const handlePressSmoke = (item: string) => {
    setLocalSmoke(item);
  };

  const handlePressLang = (item: string) => {
    if (localLanguages.includes(item)) return;
    if (localLanguages.length >= MAX_LANGUAGES) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    setLocalLanguages((prev) => [...prev, item]);
  };

  const handleRemoveLang = (item: string) => {
    setLocalLanguages((prev) => prev.filter((lang) => lang !== item));
  };

  const handleSaveLifestyle = () => {
    if (localDrink || localSmoke) {
      const payload: Record<string, string> = {};
      if (localDrink) payload.drinkingHabit = localDrink;
      if (localSmoke) payload.smokingHabit = localSmoke;
      saveUserDetails(payload);
    }
  };

  const handleSaveLanguages = () => {
    if (localLanguages.length > 0) {
      saveUserDetails({ languages: localLanguages });
    }
  };

  const handleVerify = () => {
    onClose();
    setTimeout(() => {
      navigation.navigate('ProfileVerification', {
        screen: 'PoseVerificationInstructions',
      });
    }, 100);
  };

  const renderLanguageTile = ({ item }: { item: string }) => (
    <Chip
      key={item}
      isSelected
      label={item}
      icon={
        <CrossIcon
          color={colors.typography.vampireBlack}
          size={dimensions[4]}
        />
      }
      onIconPress={() => handleRemoveLang(item)}
    />
    // <Pressable
    //   style={styles.languageTile}
    //   onPress={() => {
    //     handlePressLang(item);
    //     setSearchTerm('');
    //   }}
    // >
    //   <StyledText style={{ color: colors.typography.onyx }} variant="b1-m">
    //     {item}
    //   </StyledText>
    //   <IconButton
    //     icon={<PlusIcon color={colors.primary.yaleBlue} size={dimensions[3]} />}
    //     size="sm"
    //   />
    // </Pressable>
  );

  return (
    <Pressable style={styles.container} onPress={Keyboard.dismiss}>
      {/* Top Gradient Option */}
      {/* <LinearGradient
        colors={['rgba(215, 238, 203, 0.95)', 'rgba(255, 255, 255, 0)']}
        style={styles.gradient}
      /> */}

      {/* Profile Photo Circular Avatar */}
      <View style={styles.avatarContainer}>
        {nudgePhotoUrl ? (
          <FastImage
            resizeMode="cover"
            source={{ uri: nudgePhotoUrl }}
            style={styles.avatar}
          />
        ) : (
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/user-profile/religious-beliefs.webp')}
            style={styles.avatar}
          />
        )}
        <Show when={isNudgeVerified}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/user-profile/religious-beliefs.webp')}
            style={styles.verifiedBadge}
          />
        </Show>
      </View>

      {/* Main Headlines */}
      <View style={styles.headerContainer}>
        {type === 'verification' && (
          <HighlightedText
            color={colors.primary.yaleBlue}
            colorVariant="h3"
            coloredWords={[`${nudgeName}`, `${pronouns.preferText}`]}
            normalColor={colors.typography.vampireBlack}
            style={{ textAlign: 'center' }}
            text={`${nudgeName} is verified and ${pronouns.preferText}. Get verified now?`}
            variant="h3"
          />
        )}
        {type === 'lifestyle' && (
          <StyledText style={styles.headline} variant="h3">
            <StyledText style={styles.boldText} variant="h3">
              {nudgeName}
            </StyledText>{' '}
            added their {pronouns.lifestyleText}. What about you?
          </StyledText>
        )}
        {type === 'language' && (
          <StyledText style={styles.headline} variant="h3">
            <StyledText style={styles.boldText} variant="h3">
              {nudgeName}
            </StyledText>{' '}
            added the {pronouns.languageText}. What about you?
          </StyledText>
        )}
      </View>
      {/* Dynamic Body Content */}
      <View style={styles.bodyWrapper}>
        {type === 'verification' && (
          <View style={styles.verificationContainer}>
            <View style={styles.buttonWrapper}>
              <PrimaryButton label="Verify my profile" onPress={handleVerify} />
            </View>
          </View>
        )}
        {type === 'lifestyle' && (
          <View style={styles.lifestyleContainer}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-swipe-screen/drinking-icon.webp')}
                  style={styles.sectionIcon}
                />
                <StyledText style={styles.sectionTitle} variant="h4">
                  Do you drink?
                </StyledText>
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

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-swipe-screen/smoking-icon.webp')}
                  style={styles.sectionIcon}
                />
                <StyledText style={styles.sectionTitle} variant="h4">
                  Do you smoke?
                </StyledText>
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

            <View style={styles.buttonWrapper}>
              <PrimaryButton
                isDisabled={isLoading || (!localDrink && !localSmoke)}
                isLoading={isLoading}
                label="Save"
                onPress={handleSaveLifestyle}
              />
            </View>
          </View>
        )}

        {type === 'language' && (
          <View style={styles.languageContainer}>
            <View style={styles.languageSelectionHeader}>
              <FastImage
                resizeMode="contain"
                source={require('@images/meme-swipe-screen/language-icon.webp')}
                style={styles.sectionIcon}
              />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <StyledText style={styles.sectionTitle} variant="h4">
                  Languages you know
                </StyledText>
                <StyledText style={styles.languageCounter} variant="b2-m">
                  {localLanguages.length} of {MAX_LANGUAGES} selected
                </StyledText>
              </View>
            </View>
            {/* Custom Search bar */}
            <View style={styles.searchBarContainer}>
              <TextInput
                placeholder="Search for a language"
                placeholderTextColor={colors.typography.tDisabled}
                style={styles.searchInput}
                value={searchTerm}
                onChangeText={setSearchTerm}
              />
              {searchTerm.length > 0 && (
                <IconButton
                  icon={
                    <CrossIcon color={colors.typography.tDisabled} size={16} />
                  }
                  onPress={() => setSearchTerm('')}
                />
              )}
            </View>
            {/* Search list display */}
            <Show when={searchTerm.length > 0 && languagesList.length > 0}>
              <View style={styles.searchResultsContainer}>
                <FlatList
                  data={languagesList}
                  // data={languagesList.filter(
                  //   (lang) => !localLanguages.includes(lang)
                  // )}
                  keyExtractor={(item) => item}
                  keyboardShouldPersistTaps="handled"
                  renderItem={renderLanguageTile}
                  style={styles.searchList}
                />
              </View>
            </Show>
            {/* Selected Chips */}
            {/* <View style={styles.selectedLanguagesWrapper}>
              {localLanguages.map((lang) => (
                <Chip
                  key={lang}
                  isSelected
                  label={lang}
                  icon={
                    <CrossIcon
                      color={colors.typography.vampireBlack}
                      size={dimensions[4]}
                    />
                  }
                  onIconPress={() => handleRemoveLang(lang)}
                />
              ))}
            </View> */}
            {/* Frequently used */}
            <Show
              when={
                localLanguages.length < MAX_LANGUAGES && searchTerm.length === 0
              }
            >
              <View style={styles.frequentContainer}>
                <StyledText style={styles.frequentTitle} variant="b2-m">
                  Frequently used
                </StyledText>
                <View style={styles.chipsRow}>
                  {frequentlySelectedLanguages
                    .filter((lang) => !localLanguages.includes(lang))
                    .slice(0, 8)
                    .map((item) => (
                      <Chip
                        key={item}
                        isSelected={false}
                        label={item}
                        onPress={() => handlePressLang(item)}
                      />
                    ))}
                </View>
              </View>
            </Show>
            <View style={styles.buttonWrapper}>
              <PrimaryButton
                isDisabled={isLoading || localLanguages.length === 0}
                isLoading={isLoading}
                label="Save"
                onPress={handleSaveLanguages}
              />
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderColor: colors.common.white,
    borderRadius: 55,
    borderWidth: 4,
    height: 110,
    width: 110,
  },
  avatarContainer: {
    alignItems: 'center',
    height: 110,
    justifyContent: 'center',
    marginBottom: dimensions[4],
    position: 'relative',
    width: 110,
  },
  bodyWrapper: {
    width: '100%',
  },
  boldText: {
    color: colors.primary.yaleBlue,
    fontWeight: '700',
  },
  buttonWrapper: {
    marginTop: dimensions[5],
    width: '100%',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[2.5],
    width: '100%',
  },
  container: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    width: '100%',
  },
  frequentContainer: {
    marginBottom: dimensions[4],
  },
  frequentTitle: {
    color: colors.typography.onyx,
    marginBottom: dimensions[2.5],
  },
  headerContainer: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  headline: {
    color: colors.typography.vampireBlack,
    lineHeight: 28,
    textAlign: 'center',
  },
  languageContainer: {
    width: '100%',
  },
  languageCounter: {
    color: colors.typography.onyx,
    marginTop: 2,
  },
  languageSelectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2.5],
    marginBottom: dimensions[3.5],
  },
  lifestyleContainer: {
    gap: dimensions[4],
    width: '100%',
  },
  searchBarContainer: {
    alignItems: 'center',
    backgroundColor: colors.red,
    borderColor: colors.red,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    height: 48,
    marginBottom: dimensions[3],
    paddingHorizontal: 12,
  },
  searchInput: {
    color: colors.typography.vampireBlack,
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  searchList: {
    paddingHorizontal: 8,
  },
  searchResultsContainer: {
    backgroundColor: colors.common.white,
    borderColor: colors.red,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: dimensions[4],
    maxHeight: 180,
  },
  section: {
    width: '100%',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[2.5],
  },
  sectionIcon: {
    height: 24,
    width: 24,
  },
  sectionTitle: {
    color: colors.primary.yaleBlue,
  },
  verificationContainer: {
    alignItems: 'center',
    width: '100%',
  },
  verifiedBadge: {
    bottom: 0,
    height: 32,
    position: 'absolute',
    right: 0,
    width: 32,
  },
});

export default memo(ProfileNudgeBottomSheet);
