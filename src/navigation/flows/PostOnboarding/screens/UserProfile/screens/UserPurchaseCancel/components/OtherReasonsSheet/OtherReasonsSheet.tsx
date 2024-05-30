import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useState } from 'react';
import TextArea from '../../../UserProfileEdit/components/TextArea';

const OtherReasonsSheet = ({ onPressBack, onPressSubmit }: Props) => {
  const [reason, setReason] = useState('');
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={styles.bottomSheetWrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="sm"
          onPress={onPressBack}
        />
        <StyledText variant="h4">Other reason</StyledText>
      </View>
      <TextArea
        autoFocus
        placeholder="Specify the reason for cancellation..."
        onBlur={blurHandler}
        onChangeText={setReason}
        onFocus={focusHandler}
      />
      <BaseButton
        isDisabled={!reason}
        label="Cancel Subscription"
        onPress={() => onPressSubmit(reason)}
      />
    </View>
  );
};

export default OtherReasonsSheet;
