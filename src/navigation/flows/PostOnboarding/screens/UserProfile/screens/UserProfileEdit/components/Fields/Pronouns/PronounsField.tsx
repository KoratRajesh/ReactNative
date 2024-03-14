import { ReactNode, useRef, useState } from 'react';
import { View } from 'react-native';

import * as Haptics from 'expo-haptics';
import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Chip,
  InteractiveTag,
  StyledText,
} from '@components';

import { useToast } from '@providers';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type { BottomSheetContentProps } from './types';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { AnalyticsManager, EventEnum } from '@managers';
import Toast from 'react-native-toast-message';

const PronounsField = () => {
  const { data: pronouns = new Set<string>() } = useUserDetailsQuery({
    select: (userData) => new Set<string>(userData.pronouns ?? []),
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save pronouns. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updatePronouns = async (newPronouns: Set<string>) => {
    await mutateAsync({ pronouns: [...newPronouns] });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePronouns,
      eventName: 'Save Button',
      properties: { pronouns: Array.from(newPronouns).join(', ') },
    });
    onClose();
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
  const onClose = () => {
    setTimeout(() => {
      bottomSheetRef.current?.dismiss();
    }, 200);
  };
  return (
    <>
      <BasicDetailsTile
        field="Pronouns"
        value={joinedString}
        onPress={openBottomSheetContent}
      />
      <BottomSheet ref={bottomSheetRef} name="pronounsSheet">
        <BottomSheetContent
          isLoading={isLoading}
          selectedValues={pronouns}
          onClose={onClose}
          onSave={updatePronouns}
        />
      </BottomSheet>
    </>
  );
};

const BottomSheetContent = ({
  selectedValues,
  onSave,
  // onClose,
  isLoading,
}: BottomSheetContentProps) => {
  const { data: allPronouns } = useFetchInitData({
    select: (data) => data.pronouns,
  });

  const [selectedData, setSelectedData] = useState(() => {
    const selectedPronounsSet = new Set(selectedValues);
    return { pronouns: selectedPronounsSet };
  });

  const savePronounsAndCloseSheet = () => {
    // onClose();
    onSave(selectedData.pronouns);
  };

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
    <View style={styles.optionsWrapper}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Select your pronouns
      </StyledText>
      <View style={styles.menuWrapper}>{renderedOptions}</View>
      <BaseButton
        isDisabled={isLoading}
        isLoading={isLoading}
        label="Save"
        variant="white"
        onPress={savePronounsAndCloseSheet}
      />
    </View>
  );
};

export default PronounsField;
