import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useState } from 'react';
import TextArea from '../TextArea';

const OtherOptionsSheet = ({ onPressBack, onPressSubmit }: Props) => {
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
          size="sm"
          icon={
            <BackWithShaftIcon color={colors.blueTypo} size={dimensions[4]} />
          }
          onPress={onPressBack}
        />
        <StyledText variant="h4">Other reason</StyledText>
      </View>
      <TextArea
        placeholder="Reason..."
        onBlur={blurHandler}
        onChangeText={setReason}
        onFocus={focusHandler}
      />
      <BaseButton
        isDisabled={!reason}
        label="Report Profile"
        variant="white"
        onPress={() => onPressSubmit(reason)}
      />
    </View>
  );
};

export default OtherOptionsSheet;
