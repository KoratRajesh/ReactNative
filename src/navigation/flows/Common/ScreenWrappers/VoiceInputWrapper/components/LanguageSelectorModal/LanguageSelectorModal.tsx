import { LanguageIcon, PrimaryButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import React, { useEffect, useState } from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

type Props = {
  onLanguageChange?: (language: string) => void;
  selectedLanguage?: string;
  languages: string[];
  onLanguageSave?: () => void;
  isSettingLanguage?: boolean;
  onClose: () => void;
};

const LanguageSelectorModal = React.memo(
  ({
    onLanguageChange,
    selectedLanguage,
    onLanguageSave,
    languages,
    isSettingLanguage,
    onClose,
  }: Props) => {
    const [showList, setShowList] = useState(false);
    useEffect(() => {
      const timeout = setTimeout(() => {
        setShowList(true);
      }, 50);
      return () => clearTimeout(timeout);
    }, []);

    const onPressChip = (language: string) => {
      onLanguageChange?.(selectedLanguage === language ? '' : language);
    };

    return (
      <View style={styles.wrapper}>
        <Pressable style={styles.bgWrap} onPress={onClose}>
          <View
            style={[
              styles.bgWrap,
              {
                backgroundColor: colors.common.black + convertBase100ToHex(60),
              },
            ]}
          />
          {/* <LinearGradient colors={gradientColors} style={styles.bgWrap} />
          <BlurView
            experimentalBlurMethod="dimezisBlurView"
            intensity={16}
            style={styles.bgWrap}
            tint="dark"
          /> */}
        </Pressable>
        <View style={styles.contentWrap}>
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.datingCoach}
          />
          <View>
            <View style={styles.header}>
              <LanguageIcon color={colors.typography.tDisabled} />
              <StyledText style={styles.title}>
                Select your preferred language
              </StyledText>
            </View>
            <View style={[styles.languageList, { opacity: showList ? 1 : 0 }]}>
              {languages.map((language, index) => {
                const isSelected = selectedLanguage === language;
                const onPress = () => onPressChip(language);
                return (
                  <React.Fragment key={language}>
                    {index > 0 ? (
                      <View
                        style={{
                          paddingHorizontal: dimensions[4],
                          height: 1,
                          width: '100%',
                          backgroundColor: colors.primary.blueShadesBlue_1,
                          opacity: 0.3,
                        }}
                      />
                    ) : null}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.languageRow}
                      onPress={onPress}
                    >
                      <View
                        style={[
                          styles.radioOuter,
                          isSelected ? styles.radioOuterSelected : undefined,
                        ]}
                      >
                        {isSelected ? <View style={styles.radioInner} /> : null}
                      </View>
                      <StyledText
                        variant="b1-m"
                        style={{
                          ...styles.languageLabelSelected,
                          color: isSelected
                            ? colors.background.tidalGreen
                            : colors.typography.typoWhite,
                        }}
                      >
                        {language}
                      </StyledText>
                    </TouchableOpacity>
                  </React.Fragment>
                );
              })}
            </View>
          </View>
          {selectedLanguage === 'Others' ? (
            <View style={styles.othersNotice}>
              <StyledText style={styles.othersNoticeText} variant="b2">
                {`Regional languages aren't available yet.\nEnglish will be used by default.`}
              </StyledText>
            </View>
          ) : null}
          <PrimaryButton
            iconPosition="right"
            isDisabled={isSettingLanguage || false}
            isLoading={isSettingLanguage || false}
            label={
              selectedLanguage === 'Others'
                ? 'Continue in English'
                : 'Save language'
            }
            onPress={onLanguageSave}
          />
        </View>
      </View>
    );
  }
);

export default LanguageSelectorModal;
