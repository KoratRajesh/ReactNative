import * as Haptics from 'expo-haptics';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import { useState } from 'react';
import {
  useFetchInitData,
  // useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
// import Toast from 'react-native-toast-message';
import { Chip, Show } from '@components';
import FieldHeader from './FieldHeader';
import SearchLanguages from '../../UserProfileEdit/components/Fields/Languages/components/SearchLanguages';
import { PortalHost } from '@gorhom/portal';

// type Props = {
// onTapClose: () => void;
// };
const MAX_LANGUAGES = 5;

const LanguagesField = () => {
  const { data } = useUserDetailsQuery();
  const languages = data?.languages ?? [];
  // const { mutateAsync } = useUserDetailsMutation({
  //   onSuccess: () => {},
  //   onError: () => {
  //     Toast.show({
  //       text1: 'Failed to save languages. Please try again later.',
  //       type: 'warningToast',
  //     });
  //   },
  // });
  const [localLanguages, setLocalLanguages] = useState(languages ?? []);
  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });

  // const onSave = (languages: string[]) => {
  //   // saveButtonAnalyticsFn('Languages', languages.join(', '), flowName ?? '');
  //   mutateAsync({ languages });
  // };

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
        <PortalHost name="searchLang" />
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
