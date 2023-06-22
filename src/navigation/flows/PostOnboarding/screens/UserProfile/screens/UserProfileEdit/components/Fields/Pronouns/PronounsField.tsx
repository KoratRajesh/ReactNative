import { ReactNode, useRef, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';

import {
  BottomSheet,
  BottomSheetRef,
  Chip,
  Experimental_Button,
  InteractiveTag,
  StyledText,
} from '@components';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { BottomSheetContentProps } from './types';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { AnalyticsManager, EventEnum } from '@managers';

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePronouns,
      eventName: 'Save Button',
      properties: { pronouns: Array.from(newPronouns).join(', ') },
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheetContent = () => {
    bottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Pronoun Button',
    });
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
  const array = Array.from(pronouns);
  const joinedString = array.join(', ');
  return (
    <>
      {/* <Pressable style={styles.wrapper} onPress={openBottomSheetContent}>
        <View style={styles.selectedPronounsWrapper}>
          {renderedPronouns}
          <InteractiveTag
            label={renderedPronouns.length > 0 ? undefined : 'Add Pronoun'}
            variant="add"
            onPress={openBottomSheetContent}
          />
        </View>
      </Pressable> */}
      <BasicDetailsTile
        field="Pronouns"
        value={joinedString}
        onPress={openBottomSheetContent}
      />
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
          if (data.pronouns.size < 2) data.pronouns.add(pronoun);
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
      <StyledText variant="h4">Select your pronouns</StyledText>
      <View style={styles.menuWrapper}>
        {renderedOptions}

        {/* TODO: Attach actions/press handlers to these options. */}
        <Chip isSelected={false} label="Prefer Not to Say" />
        <Chip isSelected={false} label="Not Listed" />
      </View>
      <Experimental_Button
        //colorScheme="purple"
        label="Save"
        // variant="primary"
        onPress={savePronounsAndCloseSheet}
      />
    </View>
  );
};

export default PronounsField;
