import { RefObject, useContext } from 'react';
import { View } from 'react-native';
import { BottomSheet, BottomSheetRef } from '@components';
import { ContactShareProps } from './types';
import { FooterComponent } from '../components/FooterComponent';
import { MemeSheetContext } from '../providers/ShareProvider';
import { useBottomSheetBackHandler } from '@hooks';
import BottomSheetContent from './BottomSheetContent';

const ShareToContactsBottomSheet = ({ onPressBack }: ContactShareProps) => {
  const { selectedContacts, selectedChatrooms, contactSearchRef } =
    useContext(MemeSheetContext);
  const ref = contactSearchRef as RefObject<BottomSheetRef>;
  const handleSheetPositionChange = useBottomSheetBackHandler(ref);
  return (
    <BottomSheet
      ref={ref}
      backdropOpacity={0.8}
      snapPoints={['70%', '100%']}
      footerComponent={
        selectedContacts.length > 0 || selectedChatrooms.length > 0
          ? (props) => <FooterComponent {...props} />
          : () => <View />
      }
      onChange={handleSheetPositionChange}
    >
      <BottomSheetContent onPressBack={onPressBack} />
    </BottomSheet>
  );
};

export default ShareToContactsBottomSheet;
