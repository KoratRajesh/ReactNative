import { useRef, useState } from 'react';
import { View } from 'react-native';
import {
  BottomSheetModal,
  useBottomSheetInternal,
  useBottomSheetModal,
} from '@gorhom/bottom-sheet';

import { Button, OutlinedText, Stack } from '@components';
import BottomSheet from '../../BottomSheet';
import EditableLabelText from '../../EditableLabelText';
import TextArea from '../../TextArea';

import styles from './styles';
import { dimensions } from '@foundation';

import { BottomSheetContentProps } from './types';

const WorkField = () => {
  /**
   * TODO: Evaluate whether this state is needed since data when saved (mutated) will be
   * saved in the query cache at the same instance of time.
   */
  const [workplace, setWorkplace] = useState('Schmooze');
  const updateSchool = (school: string) => {
    setWorkplace(school);

    // TODO: Add logic for updating gender data on backend.
  };

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openSchoolBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <EditableLabelText
        label="I work at"
        value={workplace}
        onEdit={openSchoolBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="workSheet">
        <BottomSheetContent initialValue={workplace} onSave={updateSchool} />
      </BottomSheet>
    </>
  );
};

const BottomSheetContent = ({
  initialValue,
  onSave,
}: BottomSheetContentProps) => {
  const { dismiss } = useBottomSheetModal();

  const [workplace, setWorkplace] = useState<string>('');
  const isWorkplaceEmpty = workplace.length === 0;
  const saveWorkplaceAndCloseSheet = () => {
    dismiss('workSheet');
    onSave(workplace);
  };

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  return (
    <Stack gap={dimensions[7]} style={styles.bottomSheet}>
      <Stack gap={dimensions[6]} style={styles.bottomSheetContent}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Add Work
        </OutlinedText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            defaultValue={initialValue}
            label="I work at"
            onBlur={blurHandler}
            onChangeText={setWorkplace}
            onFocus={focusHandler}
          />
        </View>
      </Stack>

      <View style={styles.bottomSheetFooter}>
        <Button
          colorScheme="purple"
          isDisabled={isWorkplaceEmpty}
          label="Save"
          size="sm"
          variant="primary"
          onPress={saveWorkplaceAndCloseSheet}
        />
      </View>
    </Stack>
  );
};

export default WorkField;
