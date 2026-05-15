import { Pressable, TouchableOpacity, View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import React, { useEffect, useState } from 'react';
import { colors, dimensions } from '@foundation';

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
  blurTarget?: RefObject<View | null>;
};

const LanguageSelectorModal = React.memo(
  ({
    onLanguageChange,
    selectedLanguage,
    onLanguageSave,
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
            blurMethod="dimezisBlurView"
            blurTarget={blurTarget}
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
              <FastImage
                source={require('@assets/images/user-profile-edit-screen/language.webp')}
                style={styles.languageIcon}
              />
              <StyledText style={styles.title}>
                Which language are you most comfortable with?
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

                          height: 0.3,
                          width: '100%',
                          backgroundColor: colors.divider.dividerBlueDiv,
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
                        style={styles.languageLabelSelected}
                        variant="b1-m"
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
