import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import { useState } from 'react';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import { Chip } from '@components';
import FieldHeader from './FieldHeader';

// type Props = {
// onTapClose: () => void;
// };

const PronounField = () => {
  const { data: allPronouns } = useFetchInitData({
    select: (data) => data.pronouns,
  });
  const { data: pronouns = new Set<string>() } = useUserDetailsQuery({
    select: (userData) => new Set<string>(userData.pronouns ?? []),
    notifyOnChangeProps: ['data'],
  });

  const [selectedData, setSelectedData] = useState(() => {
    const selectedPronounsSet = new Set(pronouns);
    return { pronouns: selectedPronounsSet };
  });

  const renderedOptions = allPronouns?.map((pronoun) => {
    const isSelected = selectedData.pronouns.has(pronoun);
    const togglePronoun = (isCurrentPronounSelected: boolean) => {
      setSelectedData((data) => {
        if (isCurrentPronounSelected) {
          if (data.pronouns.size < 2) data.pronouns.add(pronoun);
          else {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Toast.show({
              type: 'warningToast',
              text1: 'You can add only 2 pronouns',
            });
          }
        } else {
          data.pronouns.delete(pronoun);
        }
        return { pronouns: data.pronouns };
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
      <FieldHeader field="Pronoun" title="Select your pronouns" />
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
