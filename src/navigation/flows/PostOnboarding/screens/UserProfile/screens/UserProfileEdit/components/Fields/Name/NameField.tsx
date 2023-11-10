import { View } from 'react-native';
import { useRef } from 'react';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  StyledText,
  Switch,
} from '@components';
import styles from './styles';
import { colors } from '@foundation';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator, debounce } from '@utils';
import { UserProfile } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const NameField = () => {
  const { data: name = '' } = useUserDetailsQuery({
    select: (userData) => userData.firstName,
    notifyOnChangeProps: ['data'],
  });
  const { data: isNameHidden } = useUserDetailsQuery({
    select: (userData) => userData.isNameHidden,
    notifyOnChangeProps: ['data'],
  });
  const { mutateAsync } = useUserDetailsMutation();
  const throttleMutate = debounce('name preference change', mutateAsync, 2000);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <BasicDetailsTile field={'Name'} value={name} onPress={openBottomSheet} />

      <BottomSheet ref={bottomSheetRef} name="nameSheet">
        <BottomSheetContent
          isNameHidden={isNameHidden}
          name={name}
          throttleMutate={throttleMutate}
        />
      </BottomSheet>
    </>
  );
};

export default NameField;

const BottomSheetContent = ({ name, isNameHidden, throttleMutate }) => {
  const queryClient = useQueryClient();

  const toggleSwitch = (isSelected: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileName,
      eventName: 'Name preference changed',
      properties: { isSelected },
    });
    throttleMutate({
      isNameHidden: isSelected,
    });
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          isNameHidden: isSelected,
          firstName: isSelected
            ? oldData.originalName.slice(0, 1)
            : oldData.originalName,
        };
      }
    );
  };
  return (
    <View style={styles.sheetWrapper}>
      <View style={styles.rowWrapper}>
        <StyledText>Name</StyledText>
        <StyledText>{name}</StyledText>
      </View>
      <Divider color={colors.paleBlue} />
      <View style={styles.rowWrapper}>
        <View style={styles.textWrapper}>
          <StyledText variant="h4">Hide my name</StyledText>
          <StyledText style={{ color: colors.onyx }} variant="b2-m">
            Show only initials to other users
          </StyledText>
        </View>
        <Switch
          isSelected={isNameHidden}
          variant="experimental"
          onChange={toggleSwitch}
        />
      </View>
    </View>
  );
};
