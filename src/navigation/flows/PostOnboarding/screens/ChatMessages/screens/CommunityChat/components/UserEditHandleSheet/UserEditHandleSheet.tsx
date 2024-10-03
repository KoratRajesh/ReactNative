import {
  ActivityIndicator,
  Pressable,
  TextInput as RNTextinput,
  View,
} from 'react-native';
import { Show, StyledText, TextField } from '@components';
import {
  useCheckHandleAvailability,
  useSubmitHandleNameMutation,
  useUserDetailsQuery,
} from 'hooks';
import { useEffect, useRef, useState } from 'react';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { colors } from '@foundation';
import { debounce } from '@utils';
import styles from './styles';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

const UserEditHandleSheet = ({ closeSheet }: Props) => {
  const [name, setName] = useState('');
  const [localState, setLocalState] = useState('');

  const { data: handleName } = useUserDetailsQuery({
    select: (data) => data.communityHandleName,
  });

  useEffect(() => {
    setName(handleName ?? '');
    setLocalState(handleName ?? '');
  }, [handleName]);
  const debouncedSetter = debounce('community-handle', setName, 500);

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

  const onChangeText = (item: string) => {
    setLocalState(item);
    debouncedSetter(item);
  };
  const onPressSave = () => {
    if (availabilityData?.isValid) {
      mutate({ handleName: name });
    }
  };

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
          defaultValue={handleName}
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
