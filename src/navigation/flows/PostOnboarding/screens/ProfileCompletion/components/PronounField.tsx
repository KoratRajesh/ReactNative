import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import { useEffect, useState } from 'react';
import { useFetchInitData } from '@hooks';
import Toast from 'react-native-toast-message';
import { Chip } from '@components';
import FieldHeader from './FieldHeader';
import { RenderedComponentProps } from '../types';

const PronounField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const { data: allPronouns } = useFetchInitData({
    select: (data) => data.pronouns,
  });

  const [selectedData, setSelectedData] = useState(() => {
    const pronounsFromProps = userData?.pronouns;
    return { pronouns: Array.from(new Set(pronounsFromProps)) };
  });

  useEffect(() => {
    const pronounsFromProps = userData?.pronouns ?? [];
    if (pronounsFromProps.length > 0) {
      setSelectedData({ pronouns: Array.from(new Set(pronounsFromProps)) });
    }
  }, [userData?.pronouns]);

  useEffect(() => {
    const initialPronouns = userData?.pronouns ?? [];
    const isChanged =
      selectedData.pronouns.length !== initialPronouns.length ||
      selectedData.pronouns.some((p) => !initialPronouns.includes(p));
    onValueChange(selectedData.pronouns.length > 0 || isChanged, {
      pronouns: selectedData.pronouns,
    });
  }, [selectedData.pronouns, onValueChange, userData?.pronouns]);

  const renderedOptions = allPronouns?.map((pronoun) => {
    const isSelected = selectedData.pronouns.includes(pronoun);
    const togglePronoun = (isCurrentPronounSelected: boolean) => {
      setSelectedData((data) => {
        const nextPronouns = [...data.pronouns];
        if (isCurrentPronounSelected) {
          if (nextPronouns.length < 2) {
            nextPronouns.push(pronoun);
          } else {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Toast.show({
              type: 'warningToast',
              text1: 'You can add only 2 pronouns',
            });
          }
        } else {
          const index = nextPronouns.indexOf(pronoun);
          if (index > -1) {
            nextPronouns.splice(index, 1);
          }
        }
        return { pronouns: nextPronouns };
      });
    };

    return (
      <Chip
        key={pronoun}
        isSelected={isSelected}
        label={pronoun}
        onChange={togglePronoun}
      />
    );
  });

  return (
    <View style={styles.wrap}>
      <FieldHeader field="pronoun" />
      <View style={styles.menuWrapper}>{renderedOptions}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  menuWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default PronounField;
