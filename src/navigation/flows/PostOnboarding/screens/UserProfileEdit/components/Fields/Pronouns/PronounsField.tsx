import { ReactNode, useRef, useState } from 'react';
import { Pressable } from 'react-native';
import Constants from 'expo-constants';
import { BottomSheetModal, useBottomSheetModal } from '@gorhom/bottom-sheet';

import {
  BidirectionalGapContainer,
  Button,
  Chip,
  InteractiveTag,
  Stack,
} from '@components';
import BottomSheet from '../../BottomSheet';

import styles from './styles';
import { dimensions } from '@foundation';

import { BottomSheetContentProps } from './types';

const PRONOUNS: string[] = Constants.expoConfig?.extra?.userPronouns;

const PronounsField = () => {
  // TODO: Integrate with backend
  const [selectedData, setSelectedData] = useState(() => {
    const selectedPronounsSet = new Set<string>([]);
    return { pronouns: selectedPronounsSet };
  });

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openBottomSheetContent = () => {
    bottomSheetRef.current?.present();
  };

  const updatePronouns = (pronouns: Set<string>) => {
    setSelectedData({ pronouns });

    // TODO: Add logic for updating gender data on backend.
  };

  const renderedPronouns: ReactNode[] = [];
  selectedData.pronouns.forEach((pronoun) => {
    const togglePronoun = () => {
      setSelectedData((data) => {
        if (selectedData.pronouns.has(pronoun)) {
          data.pronouns.delete(pronoun);
        } else {
          data.pronouns.add(pronoun);
        }

        return { pronouns: data.pronouns };
      });
    };

    renderedPronouns.push(
      <InteractiveTag
        key={pronoun}
        label={pronoun}
        variant="edit"
        onPress={togglePronoun}
      />
    );
  });

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openBottomSheetContent}>
        <BidirectionalGapContainer gap={dimensions[3]}>
          {renderedPronouns}
          <InteractiveTag
            label={renderedPronouns.length > 0 ? undefined : 'Add Pronoun'}
            variant="add"
            onPress={openBottomSheetContent}
          />
        </BidirectionalGapContainer>
      </Pressable>
      <BottomSheet ref={bottomSheetRef} name="pronounsSheet">
        <BottomSheetContent
          selectedValues={selectedData.pronouns}
          onSave={updatePronouns}
        />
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
    <Stack gap={dimensions[3]} style={styles.optionsWrapper}>
      <BidirectionalGapContainer gap={dimensions[4]} style={styles.menuWrapper}>
        {renderedOptions}

        {/* TODO: Attach actions/press handlers to these options. */}
        <Chip isSelected={false} label="Prefer Not to Say" />
        <Chip isSelected={false} label="Not Listed" />
      </BidirectionalGapContainer>
      <Button
        colorScheme="purple"
        label="Save"
        variant="primary"
        onPress={savePronounsAndCloseSheet}
      />
    </Stack>
  );
};

export default PronounsField;
