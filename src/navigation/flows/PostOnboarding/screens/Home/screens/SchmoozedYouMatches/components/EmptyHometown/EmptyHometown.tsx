import { useRef } from 'react';
import EmptyFieldCard from '../EmptyFieldCard';
import { BottomSheet, BottomSheetRef } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import { HometownSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components';

const EmptyHometown = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      //TODO:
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
      <BottomSheet
        ref={bottomSheetRef}
        name="HometownSheet"
        snapPoints={['90%']}
      >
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
