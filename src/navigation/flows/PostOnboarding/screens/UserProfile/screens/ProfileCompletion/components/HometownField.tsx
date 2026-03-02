import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import SearchHometown from '../../UserProfileEdit/components/Fields/Hometown/components/SearchHometown';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';

// type Props = {
// onTapClose: () => void;
// };

const HometownField = () => {
  const queryClient = useQueryClient();
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });

  const updateQueryData = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isHometownChange: true,
        };
      }
    );
  };

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      //   bottomSheetRef.current?.dismiss();
      //   if (hometown.length) onSave();
      updateQueryData();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save hometown. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const onSaveHomeTown = (label: string) => {
    // saveButtonAnalyticsFn(field, label, flowName ?? '');
    mutateAsync({ hometown: label });
    if (label == '') {
      //   menuSheetRef.current?.dismiss();
    }
  };

  // const dismissKeyboard = () => Keyboard.dismiss();

  return (
    <View style={styles.wrap}>
      <FieldHeader field="hometown" />
      <SearchHometown
        hometown={hometown}
        showFallbackUI={false}
        onAdd={onSaveHomeTown}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default HometownField;
