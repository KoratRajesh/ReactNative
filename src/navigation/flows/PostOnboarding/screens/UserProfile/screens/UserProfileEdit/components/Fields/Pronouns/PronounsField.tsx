import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { View } from 'react-native';

import * as Haptics from 'expo-haptics';
import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Chip,
  StyledText,
} from '@components';

import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type { BottomSheetContentProps, Props } from './types';

import { BasicDetailsTile } from '../../BasicDetailsTile';

import Toast from 'react-native-toast-message';
import { FieldRef } from '../types';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';
import { AnalyticsManager, EventEnum } from '@managers';

const PronounsField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { data: pronouns = new Set<string>() } = useUserDetailsQuery({
    select: (userData) => new Set<string>(userData.pronouns ?? []),
    notifyOnChangeProps: ['data'],
  });

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      Toast.show({
        text1: 'Failed to save pronouns. Please try again later.',
        type: 'warningToast',
      });
    },
    onSuccess: () => {
      if (pronouns.size > 0) onSave();
    },
  });

  const updatePronouns = async (newPronouns: Set<string>) => {
    await mutateAsync({ pronouns: [...newPronouns] });

    onClose();
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheetContent }));

  const { data: userData } = useUserDetailsQuery();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheetContent = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'More : Add Pronouns', //More : Add Work
      properties: {
        profile_completion_percentage: userData?.profileCompletionPercentage,
        onboarding_mode: userData?.flowName,
      },
    });
    navigation.navigate('ProfileCompletion', { field: 'pronoun' });
    // bottomSheetRef.current?.present();
  };

  const array = Array.from(pronouns);
  const joinedString = array.join(', ');
  const onClose = () => {
    setTimeout(() => {
      // bottomSheetRef.current?.close();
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
        onPress={savePronounsAndCloseSheet}
      />
    </View>
  );
};

export default forwardRef<FieldRef, Props>(PronounsField);
