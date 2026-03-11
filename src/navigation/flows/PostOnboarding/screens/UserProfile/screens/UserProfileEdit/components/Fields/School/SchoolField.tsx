import { BottomModal, BottomModalRef, StyledText } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { useFieldsAnalytics } from '../utils';

import Toast from 'react-native-toast-message';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { FieldRef } from '../types';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const SchoolField = forwardRef<FieldRef, Props>(
  ({ isUnderAge, onSave }, ref) => {
    const navigation = useNavigation<EditProfileNavigationProp>();
    const { logDeleteButton, logUpdateButton, logAddTile, logEditTile } =
      useFieldsAnalytics();
    const { data: userData } = useUserDetailsQuery();
    const school = userData?.school ?? '';

    const { mutateAsync } = useUserDetailsMutation({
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

    useImperativeHandle(ref, () => ({
      onAddField: () => {
        navigation.navigate('ProfileCompletion', { field: 'college' });
      },
    }));

    const hasData = school.length > 0;
    const menuSheetRef = useRef<BottomModalRef>(null);
    const openMenuSheet = () => {
      menuSheetRef.current?.present();
    };
    const closeMenuAndDeleteSchool = () => {
      logDeleteButton('School');
      menuSheetRef.current?.dismiss();
      mutateAsync({ school: '' });
    };
    const closeMenuAndOpenBottomSheet = () => {
      logEditTile('School', true);
      menuSheetRef.current?.dismiss();
      navigation.navigate('ProfileCompletion', { field: 'college' });
    };

    return (
      <>
        <BasicDetailsTile
          field={isUnderAge ? 'School' : 'College'}
          value={school}
          onPress={() => {
            if (hasData) {
              logUpdateButton('School');
              openMenuSheet();
            } else {
              logAddTile('School');
              navigation.navigate('ProfileCompletion', { field: 'college' });
            }
          }}
        />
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
