import { ReactNode, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import {
  BottomSheet,
  BottomSheetRef,
  Button,
  Chip,
  InteractiveTag,
} from '@schmoozedating/oasis';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import { BottomSheetContentProps } from './types';

const PRONOUNS: string[] = Constants.expoConfig?.extra?.userPronouns;

const PronounsField = () => {
  const { data: pronouns = new Set<string>() } = useUserDetailsQuery({
    select: (userData) => new Set<string>(userData.pronouns ?? []),
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save pronouns. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updatePronouns = (newPronouns: Set<string>) => {
    mutate({ pronouns: [...newPronouns] });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheetContent = () => {
    bottomSheetRef.current?.present();
  };

  const renderedPronouns: ReactNode[] = [];
  pronouns.forEach((pronoun) => {
    const removePronoun = () => {
      pronouns.delete(pronoun);
      updatePronouns(pronouns);
    };

    renderedPronouns.push(
      <InteractiveTag
        key={pronoun}
        label={pronoun}
        variant="edit"
        onPress={removePronoun}
      />
    );
  });

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openBottomSheetContent}>
        <View style={styles.selectedPronounsWrapper}>
          {renderedPronouns}
          <InteractiveTag
            label={renderedPronouns.length > 0 ? undefined : 'Add Pronoun'}
            variant="add"
            onPress={openBottomSheetContent}
          />
        </View>
      </Pressable>
      <BottomSheet ref={bottomSheetRef} name="pronounsSheet">
        <BottomSheetContent selectedValues={pronouns} onSave={updatePronouns} />
      </BottomSheet>
    </>
  );
};

const BottomSheetContent = ({
  selectedValues,
  onSave,
}: BottomSheetContentProps) => {
  const [selectedData, setSelectedData] = useState(() => {
    const selectedPronounsSet = new Set(selectedValues);
    return { pronouns: selectedPronounsSet };
  });

  const { dismiss } = useBottomSheetModal();
  const savePronounsAndCloseSheet = () => {
    dismiss('pronounsSheet');
    onSave(selectedData.pronouns);
  };

  const renderedOptions = PRONOUNS.map((pronoun) => {
    const isSelected = selectedData.pronouns.has(pronoun);
    const togglePronoun = (isCurrentPronounSelected: boolean) => {
      setSelectedData((data) => {
        if (isCurrentPronounSelected) {
          data.pronouns.add(pronoun);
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
    <View style={styles.optionsWrapper}>
      <View style={styles.menuWrapper}>
        {renderedOptions}

        {/* TODO: Attach actions/press handlers to these options. */}
        <Chip isSelected={false} label="Prefer Not to Say" />
        <Chip isSelected={false} label="Not Listed" />
      </View>
      <Button
        colorScheme="purple"
        label="Save"
        variant="primary"
        onPress={savePronounsAndCloseSheet}
      />
    </View>
  );
};

export default PronounsField;
