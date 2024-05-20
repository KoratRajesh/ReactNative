import { useRef } from 'react';
import { View } from 'react-native';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  StyledText,
  Switch,
} from '@components';
import { colors } from '@foundation';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';
import { BasicDetailsTile } from '../../BasicDetailsTile';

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
          throttleMutate={mutateAsync}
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
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        if (!oldData) return oldData;
        const oldFirstName = oldData.fullFirstName ?? '';
        return {
          ...oldData,
          isNameHidden: isSelected,
          firstName: isSelected ? oldFirstName.slice(0, 1) : oldFirstName,
        };
      }
    );
    throttleMutate({
      isNameHidden: isSelected,
    });
  };
  return (
    <View style={styles.sheetWrapper}>
      <View style={styles.rowWrapper}>
        <StyledText variant="h4">Name</StyledText>
        <StyledText>{name}</StyledText>
      </View>
      <Divider color={colors._newColors.divider.dividerWhiteDiv} />
      <View style={styles.rowWrapper}>
        <View style={styles.textWrapper}>
          <StyledText variant="h4">Hide my name</StyledText>
          <StyledText
            style={{ color: colors._newColors.typography.onyx }}
            variant="b2-m"
          >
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
