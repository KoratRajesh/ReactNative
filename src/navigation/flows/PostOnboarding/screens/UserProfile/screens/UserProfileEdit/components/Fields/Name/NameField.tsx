import { View } from 'react-native';
import { useRef } from 'react';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { useUserDetailsQuery } from '@hooks';
import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  StyledText,
  Switch,
} from '@components';
import styles from './styles';
import { colors } from '@foundation';

const NameField = () => {
  const { data: name = '' } = useUserDetailsQuery({
    select: (userData) => userData.firstName,
    notifyOnChangeProps: ['data'],
  });
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <BasicDetailsTile field={'Name'} value={name} onPress={openBottomSheet} />

      <BottomSheet ref={bottomSheetRef} name="nameSheet">
        <BottomSheetContent name={name} />
      </BottomSheet>
    </>
  );
};

export default NameField;

const BottomSheetContent = ({ name }) => {
  return (
    <View style={styles.sheetWrapper}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <StyledText>Name</StyledText>
        <StyledText>{name}</StyledText>
      </View>
      <Divider color={colors.paleBlue} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'column', gap: 6 }}>
          <StyledText variant="h4">Hide my name</StyledText>
          <StyledText style={{ color: colors.onyx }} variant="b2-m">
            Show only initials to other users
          </StyledText>
        </View>
        <Switch
          isSelected
          variant="experimental"
          onChange={(isSelected) => console.log({ isSelected })}
        />
      </View>
    </View>
  );
};
