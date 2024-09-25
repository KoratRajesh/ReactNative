import { useEffect, useRef, useState } from 'react';
import { Pressable, View, TextInput as RNTextinput } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import { Chip, StyledText, TextField } from '@components';

import styles from './styles';
import { Props } from './types';

const suggestions = [
  'Voldemort',
  'Bellatrix Lestrange',
  'Lucius Malfoy',
  'Dolores Umbridge',
  'Peter Pettigrew',
];

const UserEditHandleSheet = ({ onSuccess, handle }: Props) => {
  const [name, setName] = useState('');
  const [selectedChip, setSelectedChip] = useState('');

  const inputRef = useRef<RNTextinput>(null);

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const onPressChip = (item: string) => {
    setSelectedChip(item);
    setName(item);
  };
  const renderedChips = suggestions.map((item) => (
    <Chip
      key={item}
      isSelected={item === selectedChip}
      label={item}
      onPress={() => onPressChip(item)}
    />
  ));

  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <FastImage
            source={require('@assets/images/common/pronouns.webp')}
            style={styles.headerIcon}
          />
          <StyledText variant="h4">Edit your handle</StyledText>
        </View>
        <StyledText style={styles.headerDescription} variant="b2-m">
          Choose a unique handle name to start chatting. This will be your
          identity in the group
        </StyledText>
      </View>
      <View style={styles.inputWrapper}>
        <TextField
          ref={inputRef}
          autoCapitalize="none"
          defaultValue={handle}
          icon={<SaveButton onSuccess={onSuccess} />}
          iconPosition="right"
          invalidFeedbackText={''}
          isInvalid={!true}
          maxLength={20}
          placeholder="Your handle"
          value={name}
          variant="experimental"
          onBlur={blurHandler}
          onChangeText={setName}
          onFocus={focusHandler}
        />
        <View style={styles.suggestionContainer}>
          <StyledText variant="b2-m">OR you can select it from here</StyledText>
          <View style={styles.chipsWrapper}>{renderedChips}</View>
        </View>
      </View>
    </View>
  );
};

export default UserEditHandleSheet;

const SaveButton = ({ onSuccess }: { onSuccess: () => void }) => {
  return (
    <Pressable style={styles.saveButton} onPress={onSuccess}>
      <View style={styles.verticalDivider} />
      <StyledText style={styles.saveText}>Save</StyledText>
    </Pressable>
  );
};
