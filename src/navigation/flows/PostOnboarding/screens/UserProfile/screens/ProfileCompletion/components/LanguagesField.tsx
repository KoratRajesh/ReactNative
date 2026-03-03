import * as Haptics from 'expo-haptics';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import { useEffect, useMemo, useState } from 'react';
import { useFetchInitData } from '@hooks';
import { Chip, Show } from '@components';
import FieldHeader from './FieldHeader';
import SearchLanguages from '../../UserProfileEdit/components/Fields/Languages/components/SearchLanguages';
import { PortalHost } from '@gorhom/portal';
import { RenderedComponentProps } from '../types';

const MAX_LANGUAGES = 5;

const LanguagesField = ({
  onValueChange,
  userData,
}: RenderedComponentProps) => {
  const languages = useMemo(
    () => userData?.languages ?? [],
    [userData?.languages]
  );
  const [localLanguages, setLocalLanguages] = useState(languages);

  useEffect(() => {
    if (languages.length > 0) {
      setLocalLanguages(languages);
    }
  }, [languages]);

  useEffect(() => {
    onValueChange(localLanguages.length > 0, { languages: localLanguages });
  }, [localLanguages, onValueChange]);

  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });

  const onPressLang = (item: string) => {
    if (localLanguages.includes(item)) {
      setLocalLanguages((prev) => prev.filter((lang) => lang !== item));
      return;
    }
    if (localLanguages.length >= MAX_LANGUAGES) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    setLocalLanguages((prev) => [...prev, item]);
  };
  const dismissKeyboard = () => Keyboard.dismiss();

  return (
    <View style={styles.wrap}>
      <PortalHost name="searchLang" />
      <FieldHeader
        field="languages"
        subTitle={`${localLanguages.length} of ${MAX_LANGUAGES} selected`}
      />
      <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
        <Show when={localLanguages.length < MAX_LANGUAGES}>
          <SearchLanguages onAdd={onPressLang} />
        </Show>
        <View style={styles.languages}>
          {Array.from(
            new Set([...frequentlySelectedLanguages, ...localLanguages])
          ).map((lang) => {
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
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  languages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
  wrapper: { flex: 1, gap: dimensions[5] },
});

export default LanguagesField;
