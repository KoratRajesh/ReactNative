import { Chip, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { RefObject, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { BlurView } from 'expo-blur';

const gradientColors = [
  '#07273F3D',
  '#07273F66',
  '#07273F99',
  '#051928D9',
  '#041420',
] as const;

type Props = {
  onLanguageListChage?: (languages: string[]) => void;
  selectedLanguages?: string[];
  languages: string[];
  onLangugageSave?: () => void;
  isSettingLanguage?: boolean;
  onClose: () => void;
  blurTarget?: RefObject<View | null>;
};

const LanguageSelectorModal = React.memo(
  ({
    onLanguageListChage,
    selectedLanguages,
    onLangugageSave,
    languages,
    isSettingLanguage,
    onClose,
    blurTarget,
  }: Props) => {
    const [showList, setShowList] = useState(false);
    useEffect(() => {
      const timeout = setTimeout(() => {
        setShowList(true);
      }, 50);
      return () => clearTimeout(timeout);
    }, []);

    const onPressChip = (language: string) => {
      if (
        language?.toLowerCase() === 'english' &&
        selectedLanguages?.findIndex(
          (lang) => lang?.toLowerCase() === 'english'
        ) !== -1
      ) {
        return;
      }
      if (
        selectedLanguages &&
        selectedLanguages?.length >= 2 &&
        selectedLanguages?.findIndex(
          (lang) => lang?.toLowerCase() === language?.toLowerCase()
        ) === -1
      ) {
        return;
      }
      const newSelectedLanguages = selectedLanguages?.includes(language)
        ? selectedLanguages.filter((lang) => lang != language)
        : [...(selectedLanguages || []), language];
      onLanguageListChage?.(newSelectedLanguages);
    };

    return (
      <View style={styles.wrapper}>
        <Pressable style={styles.bgWrap} onPress={onClose}>
          <LinearGradient colors={gradientColors} style={styles.bgWrap} />
          <BlurView
            blurMethod="dimezisBlurView"
            blurTarget={blurTarget}
            intensity={16}
            style={styles.bgWrap}
            tint="dark"
          />
        </Pressable>
        <View style={styles.contentWrap}>
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.datingCoach}
          />
          <View>
            <View style={styles.header}>
              <FastImage
                source={require('@assets/images/user-profile-edit-screen/language.webp')}
                style={styles.languageIcon}
              />
              <StyledText style={styles.title}>
                Which languages do you talk in?
              </StyledText>
            </View>
            <View style={[styles.languageList, { opacity: showList ? 1 : 0 }]}>
              {languages.map((language) => {
                const isSelected = selectedLanguages?.includes(language);
                const onPress = () => onPressChip(language);
                return (
                  <Chip
                    key={language}
                    isSelected={isSelected || false}
                    label={language}
                    onPress={onPress}
                  />
                );
              })}
            </View>
          </View>
          <PrimaryButton
            iconPosition="right"
            isDisabled={isSettingLanguage || false}
            isLoading={isSettingLanguage || false}
            label="Save language"
            onPress={onLangugageSave}
          />
        </View>
      </View>
    );
  }
);

export default LanguageSelectorModal;
