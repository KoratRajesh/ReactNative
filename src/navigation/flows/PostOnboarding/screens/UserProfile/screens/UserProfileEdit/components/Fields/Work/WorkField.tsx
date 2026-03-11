import { BottomModal, BottomModalRef, StyledText } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { useFieldsAnalytics } from '../utils';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { FieldRef } from '../types';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const WorkField = forwardRef<FieldRef, Props>(({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { logAddTile, logEditTile, logDeleteButton, logUpdateButton } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const workplace = userData?.work ?? '';
  const hasData = workplace.length > 0;

  const { mutateAsync } = useUserDetailsMutation({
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

  const menuSheetRef = useRef<BottomModalRef>(null);

  const closeMenuAndOpenBottomSheet = () => {
    logEditTile('Work', hasData);
    menuSheetRef.current?.dismiss();
    navigation.navigate('ProfileCompletion', { field: 'work' });
  };
  const closeMenuAndDeleteWork = async () => {
    logDeleteButton('Work');
    await mutateAsync({ work: '' });
    menuSheetRef.current?.dismiss();
  };
  const onclickEdit = () => {
    if (hasData) {
      logUpdateButton('Work');
      menuSheetRef.current?.present();
    } else {
      logAddTile('Work');
      navigation.navigate('ProfileCompletion', { field: 'work' });
    }
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => {
      navigation.navigate('ProfileCompletion', { field: 'work' });
    },
  }));

  return (
    <View collapsable={false}>
      <BasicDetailsTile field="Work" value={workplace} onPress={onclickEdit} />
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

export default WorkField;
