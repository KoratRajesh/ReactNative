import { useKeyboardInsets } from '@hooks';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { BaseButton, StyledText, TextField } from '@components';

import styles from './styles';

import type { Props } from './types';

const BottomSheetContent = ({
  isForUpdate,
  initialValue,
  onSave,
  // onClose,
  isLoading,
}: Props) => {
  const [college, setCollege] = useState<string>(initialValue ?? '');
  const isCollegeEmpty = college.length === 0;
  const saveCollegeAndCloseSheet = () => {
    // onClose();
    onSave(college);
  };

  const { height } = useKeyboardInsets();
  const animatedPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, height.value),
  }));

  const focusHandler = () => {
    // Manual padding handles shifting
  };
  const blurHandler = () => {
    // Manual padding handles shifting
  };

  return (
    <Animated.View style={[styles.bottomSheet, animatedPaddingStyle]}>
      <View style={styles.bottomSheetContent}>
        <StyledText variant="h3">
          {isForUpdate ? 'Update your college' : 'Add your college'}
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextField
            autoFocus
            blurOnSubmit={false}
            defaultValue={initialValue}
            maxLength={60}
            placeholder={'Bangalore University'}
            onBlur={blurHandler}
            onChangeText={setCollege}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isCollegeEmpty || isLoading}
          isLoading={isLoading}
          label="Save"
          size="sm"
          onPress={saveCollegeAndCloseSheet}
        />
      </View>
    </Animated.View>
  );
};

export default BottomSheetContent;
