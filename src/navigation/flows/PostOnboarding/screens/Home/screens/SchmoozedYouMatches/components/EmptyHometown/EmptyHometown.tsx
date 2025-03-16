import { useRef } from 'react';
import EmptyFieldCard from '../EmptyFieldCard';
import { BottomSheet, BottomSheetRef } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import { HometownSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components';
import { useQueryClient } from '@providers';
import { SchmoozedYouFilterFieldFlags } from '../EmptyFieldCard/types';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import { Keyboard } from 'react-native';

const EmptyHometown = ({ onSuccess }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      setTimeout(() => {
        Keyboard.dismiss();
        bottomSheetRef.current?.dismiss();
      }, 200);
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            isHometownUpdated: true,
          };
        }
      );
      onSuccess();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save hometown. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  const onSaveHomeTown = (label: string) => {
    mutateAsync({ hometown: label });
  };

  const onTapAddNow = () => {
    openBottomSheet();
  };

  return (
    <>
      <EmptyFieldCard field="hometown" onTapAddNow={onTapAddNow} />
      <BottomSheet ref={bottomSheetRef} name="hometown" snapPoints={['90%']}>
        <HometownSheet
          hometown={hometown}
          title="Add your hometown to use this filter"
          onPress={onSaveHomeTown}
        />
      </BottomSheet>
    </>
  );
};

export default EmptyHometown;
