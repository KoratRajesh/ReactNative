import { useRef, useState } from 'react';
import {
  Pressable,
  View,
  TextInput as RNTextinput,
  ActivityIndicator,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import { Chip, Show, StyledText, TextField } from '@components';
import {
  useHandleNameSuggestionsQuery,
  useCheckHandleAvailability,
  useSubmitHandleNameMutation,
} from 'hooks';

import styles from './styles';
import { Props } from './types';
import { debounce } from '@utils';
import { colors } from '@foundation';

const UserEditHandleSheet = ({ closeSheet, handle }: Props) => {
  const [name, setName] = useState('');
  const [localState, setLocalState] = useState('');
  const [selectedChip, setSelectedChip] = useState('');

  const debouncedSetter = debounce('community-handle', setName, 500);

  const { data: suggestionData } = useHandleNameSuggestionsQuery({});
  const { data: availabilityData } = useCheckHandleAvailability({
    query: name,
  });
  const { mutate, isLoading } = useSubmitHandleNameMutation({
    onSuccess: () => closeSheet(),
  });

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
    setLocalState(item);
    debouncedSetter(item);
  };
  const onChangeText = (item: string) => {
    setLocalState(item);
    debouncedSetter(item);
  };
  const onPressSave = () => {
    if (availabilityData?.isValid) {
      mutate({ handleName: name });
    }
  };

  const renderedChips = suggestionData?.suggestions.map((item) => (
    <Chip
      key={item}
      isSelected={item === selectedChip}
      label={item}
      onPress={() => onPressChip(item)}
    />
  ));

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
          autoFocus
          autoCapitalize="none"
          defaultValue={handle}
          icon={<SaveButton isLoading={isLoading} onSuccess={onPressSave} />}
          iconPosition="right"
          invalidFeedbackText={availabilityData?.reason ?? ''}
          isInvalid={!(availabilityData?.isValid ?? true)}
          maxLength={20}
          placeholder="Your handle"
          value={localState}
          variant="experimental"
          onBlur={blurHandler}
          onChangeText={onChangeText}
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

const SaveButton = ({
  onSuccess,
  isLoading,
}: {
  onSuccess: () => void;
  isLoading: boolean;
}) => {
  return (
    <Pressable style={styles.saveButton} onPress={onSuccess}>
      <View style={styles.verticalDivider} />
      <Show
        when={!isLoading}
        fallback={
          <ActivityIndicator color={colors.primary.yaleBlue} size={'small'} />
        }
      >
        <StyledText style={styles.saveText}>Save</StyledText>
      </Show>
    </Pressable>
  );
};
