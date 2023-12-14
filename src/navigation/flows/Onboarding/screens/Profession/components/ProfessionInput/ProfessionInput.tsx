import { TextInput, View } from 'react-native';

import {
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TextField,
} from '@components';

import { styles } from './styles';

import type { Props } from './types';
import { useEffect, useRef } from 'react';

const ProfessionInput = ({ name, selectedProfession, setName }: Props) => {
  const inputRef = useRef<TextInput>(null);
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const textTitle =
    selectedProfession === 'Studying' ? 'Add your college' : 'Add your work';
  const inputLabel =
    selectedProfession === 'Studying'
      ? 'Enter your college'
      : 'Data science at Microsoft';
  useEffect(() => {
    if (selectedProfession === 'Studying') {
      inputRef.current?.blur();
    } else {
      inputRef.current?.focus();
    }
  }, [selectedProfession]);

  const onFocus = () => {
    if (selectedProfession === 'Studying') {
      inputRef.current?.blur();
      bottomSheetRef.current?.present();
    } else {
      inputRef.current?.focus();
    }
  };

  return (
    <>
      <Show when={!!selectedProfession}>
        <View style={styles.inputWrapper}>
          <StyledText>{textTitle}</StyledText>
          <TextField
            ref={inputRef}
            maxLength={60}
            numberOfLines={2}
            placeholder={inputLabel}
            value={name}
            variant="experimental"
            onChangeText={setName}
            onFocus={onFocus}
          />
        </View>
      </Show>
      <BottomSheet ref={bottomSheetRef}>
        <View />
      </BottomSheet>
    </>
  );
};

export default ProfessionInput;
