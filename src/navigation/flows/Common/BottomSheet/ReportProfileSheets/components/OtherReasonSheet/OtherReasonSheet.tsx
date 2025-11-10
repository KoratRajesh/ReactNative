import { ActivityIndicator, View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import {
  BackWithShaftIcon,
  BaseButton,
  ReportIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import React, { useState } from 'react';
import TextArea from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/TextArea';

const OtherReasonsSheet = ({ onPressBack, onPressSubmit }: Props) => {
  const [reason, setReason] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const submitHandler = async () => {
    setIsDeleting(true);
    try {
      await onPressSubmit(reason);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View style={styles.bottomSheetWrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[3]} />}
          size="sm"
          onPress={onPressBack}
        />
        <StyledText variant="h4">Other reason</StyledText>
      </View>
      <TextArea
        autoFocus
        maxLength={180}
        placeholder="Write your reason..."
        placeholderTextColor={colors.typography.tDisabled}
        onBlur={blurHandler}
        onChangeText={setReason}
        onFocus={focusHandler}
      />
      <BaseButton
        isDisabled={!reason || isDeleting}
        isLoading={isDeleting}
        label="Report Profile"
        icon={
          <Show fallback={<ActivityIndicator />} when={!isDeleting}>
            <ReportIcon
              fillColor={colors.common.transparent}
              size={dimensions[4]}
              color={
                !reason ? colors.typography.blueDisabled : colors.common.white
              }
            />
          </Show>
        }
        onPress={submitHandler}
      />
    </View>
  );
};

export default React.memo(OtherReasonsSheet);
