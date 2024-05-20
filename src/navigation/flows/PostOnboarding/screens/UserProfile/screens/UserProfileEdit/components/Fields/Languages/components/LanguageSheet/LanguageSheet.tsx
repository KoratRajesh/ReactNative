import { useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { BaseButton, Chip, CrossIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import SearchLanguages from '../SearchLanguages';
import { PortalHost } from '@gorhom/portal';
const MAX_LANGUAGES = 5;
const LanguageSheet = ({ isLoading, onPress, initialData }: Props) => {
  const [localLanguages, setLocalLanguages] = useState(initialData ?? []);
  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });
  const dismissKeyboard = () => Keyboard.dismiss();

  const onPressLang = (item: string) => {
    if (localLanguages.includes(item)) return;
    if (localLanguages.length >= MAX_LANGUAGES) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    setLocalLanguages((prev) => [...prev, item]);
  };

  const onPressCross = (lang) => {
    setLocalLanguages((prev) => prev.filter((item) => item !== lang));
  };
  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <View style={styles.header}>
        <StyledText variant="h3">Add your languages</StyledText>
        <StyledText style={styles.countText} variant="b2-m">
          {localLanguages.length} of {MAX_LANGUAGES} selected
        </StyledText>
      </View>
      <Show when={localLanguages.length < MAX_LANGUAGES}>
        <SearchLanguages onAdd={onPressLang} />
      </Show>
      <View style={styles.frequentContainer}>
        <StyledText variant="h4">Frequently used</StyledText>
        <View style={styles.languages}>
          {frequentlySelectedLanguages
            .filter((lang) => !localLanguages.includes(lang))
            .map((item) => (
              <Chip
                key={item}
                isSelected={false}
                label={item}
                onPress={() => onPressLang(item)}
              />
            ))}
        </View>
      </View>
      <View style={styles.frequentContainer}>
        <StyledText variant="h4">Languages you know</StyledText>
        <View style={styles.languages}>
          {localLanguages.map((lang) => (
            <Chip
              key={lang}
              isSelected
              label={lang}
              icon={
                <CrossIcon
                  color={colors._newColors.typography.vampireBlack}
                  size={dimensions[5]}
                />
              }
              onIconPress={() => onPressCross(lang)}
            />
          ))}
        </View>
      </View>
      <PortalHost name="searchLang" />
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={isLoading || localLanguages.length === 0}
          isLoading={isLoading}
          label="Save"
          onPress={() => onPress(localLanguages)}
        />
      </View>
    </Pressable>
  );
};

export default LanguageSheet;
