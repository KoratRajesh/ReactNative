import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  StyledText,
} from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';
import { useRef } from 'react';
import { useUserDetailsQuery } from '@hooks';

const GenderField = ({
  navigateToCSChatRoom,
}: {
  navigateToCSChatRoom: () => void;
}) => {
  const { data: gender = '' } = useUserDetailsQuery({
    select: (userData) => userData.gender,
    notifyOnChangeProps: ['data'],
  });

  // const showToast = useToast();
  // const { mutateAsync } = useUserDetailsMutation({
  // onSuccess: () => bottomSheetRef.current?.dismiss(),
  // onError: () => {
  //   showToast({
  //     label: 'Failed to save gender. Please try again later.',
  //     type: 'warning',
  //   });
  // },
  //  });
  // const changeGender = (newGender: Gender) => {
  //   mutateAsync({ gender: newGender });
  // };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openGenderBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <BasicDetailsTile
        field={'Gender'}
        value={gender}
        onPress={openGenderBottomSheet}
      />

      <BottomSheet ref={bottomSheetRef} name="genderSheet">
        {/* <MoreSectionSheet
          field="Gender"
          initialData={gender}
          isLoading={isLoading}
          onPress={changeGender}
        /> */}
        <View
          style={{
            gap: 20,
            // alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
            marginTop: 8,
          }}
        >
          <StyledText variant="h4">
            Your gender is
            <StyledText
              variant="h4"
              style={{
                color: colors.primary.blueShadesBlue_4,
              }}
            >
              {' ' + gender}
            </StyledText>
          </StyledText>
          <View
            style={{
              flexDirection: 'row',
              gap: 12,
            }}
          >
            <InfoIcon color={colors.typography.onyx} />
            <StyledText
              style={{
                flex: 1,
                color: colors.typography.onyx,
              }}
            >
              If you have mistakenly selected wrong gender, please reach out to
              Support in Chats tab.
            </StyledText>
          </View>
          <BaseButton
            label="Talk to us"
            size="sm"
            variant="outline"
            icon={
              <FastImage
                source={require('@images/chat-list-screen/help-blue.webp')}
                style={{
                  height: 16,
                  width: 16,
                }}
              />
            }
            onPress={() => {
              bottomSheetRef.current?.dismiss();
              navigateToCSChatRoom();
            }}
          />
        </View>
      </BottomSheet>
    </>
  );
};

export default GenderField;
