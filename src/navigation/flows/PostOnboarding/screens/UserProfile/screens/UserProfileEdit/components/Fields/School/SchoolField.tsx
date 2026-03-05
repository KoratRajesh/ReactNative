import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import {
  deleteButtonAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';

import Toast from 'react-native-toast-message';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { FieldRef } from '../types';
import BottomSheetContent from './BottomSheetContent';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const SchoolField = forwardRef<FieldRef, Props>(
  ({ isUnderAge, onSave }, ref) => {
    const navigation = useNavigation<EditProfileNavigationProp>();
    const { data: school = '' } = useUserDetailsQuery({
      select: (userData) => userData.school ?? '',
      notifyOnChangeProps: ['data'],
    });
    const { data: userData } = useUserDetailsQuery();
    const [isForUpdate, setIsForUpdate] = useState(false);

    const { mutateAsync, isLoading } = useUserDetailsMutation({
      onError: () => {
        Toast.show({
          text1: 'Failed to save school. Please try again later.',
          type: 'warningToast',
        });
      },
      onSuccess: () => {
        if (school.length) onSave();
      },
    });
    const updateSchool = async (newSchool: string) => {
      saveButtonAnalyticsFn('School', newSchool, userData?.flowName ?? '');
      await mutateAsync({ school: newSchool });

      onClose();
    };
    const bottomSheetRef = useRef<BottomSheetRef>(null);

    useImperativeHandle(ref, () => ({
      onAddField: () => {
        setIsForUpdate(!!school?.length);
        navigation.navigate('ProfileCompletion', { field: 'college' });
        // bottomSheetRef.current?.present();
      },
    }));
    const onClose = () => {
      Keyboard.dismiss();
      setTimeout(() => {
        bottomSheetRef.current?.dismiss();
      }, 200);
    };

    const hasData = school.length > 0;
    const menuSheetRef = useRef<BottomModalRef>(null);
    const openMenuSheet = () => {
      menuSheetRef.current?.present();
    };
    const closeMenuAndDeleteSchool = () => {
      deleteButtonAnalyticsFn('School', userData?.flowName ?? '');
      menuSheetRef.current?.dismiss();
      mutateAsync({ school: '' });
    };
    const closeMenuAndOpenBottomSheet = () => {
      menuSheetRef.current?.dismiss();
      navigation.navigate('ProfileCompletion', { field: 'college' });
      // bottomSheetRef.current?.present();
    };

    return (
      <>
        <BasicDetailsTile
          field={isUnderAge ? 'School' : 'College'}
          value={school}
          onPress={() => {
            updateButtonAnalyticsFn('School', userData?.flowName ?? '');
            setIsForUpdate(!!school?.length);
            if (hasData) {
              openMenuSheet();
            } else {
              navigation.navigate('ProfileCompletion', { field: 'college' });
              // bottomSheetRef.current?.present();
            }
          }}
        />
        <BottomSheet
          ref={bottomSheetRef}
          android_keyboardInputMode="adjustResize"
          keyboardBehavior="extend"
          name="schoolSheet"
        >
          <BottomSheetContent
            initialValue={school}
            isForUpdate={isForUpdate}
            isLoading={isLoading}
            onClose={onClose}
            onSave={updateSchool}
          />
        </BottomSheet>
        <BottomModal ref={menuSheetRef}>
          <View style={styles.menu}>
            <Pressable
              style={styles.menuOption}
              onPress={closeMenuAndOpenBottomSheet}
            >
              <StyledText style={styles.optionText} variant="b1-m">
                Update your college
              </StyledText>
            </Pressable>
            <View style={styles.divider} />
            <Pressable
              style={styles.menuOption}
              onPress={closeMenuAndDeleteSchool}
            >
              <StyledText style={styles.deleteOptionText} variant="b1-m">
                Remove this section
              </StyledText>
            </Pressable>
          </View>
        </BottomModal>
      </>
    );
  }
);

export default SchoolField;
