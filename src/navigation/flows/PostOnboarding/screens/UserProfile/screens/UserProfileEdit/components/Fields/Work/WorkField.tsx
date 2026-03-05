import {
  BaseButton,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  StyledText,
  TextField,
} from '@components';
import {
  useKeyboardInsets,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
import type { BottomSheetContentProps, Props } from './types';

import Toast from 'react-native-toast-message';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { FieldRef } from '../types';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const WorkField = forwardRef<FieldRef, Props>(({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { data: workplace = '' } = useUserDetailsQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });
  const { data: userData } = useUserDetailsQuery();

  const [isForUpdate, setIsForUpdate] = useState(false);
  const hasData = workplace.length > 0;

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      Toast.show({
        text1: 'Failed to save work. Please try again later.',
        type: 'warningToast',
      });
    },
    onSuccess: () => {
      if (workplace.length) onSave();
    },
  });
  const updateWork = async (newWorkplace: string) => {
    saveButtonAnalyticsFn('Work', newWorkplace, userData?.flowName ?? '');
    await mutateAsync({ work: newWorkplace });
    onClose();
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const openMenuSheet = () => {
    updateButtonAnalyticsFn('Work', userData?.flowName ?? '');
    menuSheetRef.current?.present();
  };

  const closeMenuAndOpenBottomSheet = () => {
    editTileAnalyticsFn('Work', hasData, userData?.flowName ?? '');
    menuSheetRef.current?.dismiss();
    navigation.navigate('ProfileCompletion', { field: 'work' });
    // bottomSheetRef.current?.present();
  };
  const closeMenuAndDeleteWork = async () => {
    deleteButtonAnalyticsFn('Work', userData?.flowName ?? '');
    await mutateAsync({ work: '' });
    menuSheetRef.current?.dismiss();
  };
  const onclickEdit = () => {
    setIsForUpdate(!!workplace?.length);
    if (hasData) {
      openMenuSheet();
    } else {
      navigation.navigate('ProfileCompletion', { field: 'work' });
      // bottomSheetRef.current?.present();
    }
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => {
      setIsForUpdate(!!workplace?.length);
      navigation.navigate('ProfileCompletion', { field: 'work' });
      // bottomSheetRef.current?.present();
    },
  }));

  const onClose = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      bottomSheetRef.current?.dismiss();
    }, 200);
  };

  return (
    <View collapsable={false}>
      <BasicDetailsTile field="Work" value={workplace} onPress={onclickEdit} />
      <BottomSheet
        ref={bottomSheetRef}
        android_keyboardInputMode="adjustResize"
        keyboardBehavior="extend"
        name="workSheet"
      >
        <BottomSheetContent
          initialValue={workplace}
          isForUpdate={isForUpdate}
          isLoading={isLoading}
          onClose={onClose}
          onSave={updateWork}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <View style={styles.menu}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndOpenBottomSheet}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Update your work
            </StyledText>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={styles.menuOption} onPress={closeMenuAndDeleteWork}>
            <StyledText style={styles.deleteOptionText} variant="b1-m">
              Remove this section
            </StyledText>
          </Pressable>
        </View>
      </BottomModal>
    </View>
  );
});

const BottomSheetContent = ({
  isForUpdate,
  initialValue,
  isLoading,
  onSave,
}: BottomSheetContentProps) => {
  const [workplace, setWorkplace] = useState<string>(initialValue ?? '');
  const isWorkplaceEmpty = workplace.length === 0;
  const saveWorkplaceAndCloseSheet = () => {
    // onClose();
    onSave(workplace);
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
          {isForUpdate ? 'Update your work' : 'Add your work'}
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextField
            autoFocus
            blurOnSubmit={false}
            defaultValue={initialValue}
            maxLength={60}
            placeholder="Data science at Microsoft"
            onBlur={blurHandler}
            onChangeText={setWorkplace}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isWorkplaceEmpty || isLoading}
          isLoading={isLoading}
          label="Save"
          size="sm"
          onPress={saveWorkplaceAndCloseSheet}
        />
      </View>
    </Animated.View>
  );
};

export default WorkField;
