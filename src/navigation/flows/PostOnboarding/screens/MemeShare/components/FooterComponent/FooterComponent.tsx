import { View } from 'react-native';
import { useContext } from 'react';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import { Button } from '@components';
import { styles } from './styles';
import { MemeSheetContext } from '../../providers/ShareProvider';

const FooterComponent = (props) => {
  const {
    label,
    handleShareContacts,
    selectedContacts,
    selectedChatrooms,
    loading,
  } = useContext(MemeSheetContext);

  const isDisabled = !(
    selectedContacts.length > 0 || selectedChatrooms.length > 0
  );
  return (
    <BottomSheetFooter {...props}>
      <View style={styles.container}>
        <View style={styles.buttonContainer}>
          <Button
            colorScheme="purple"
            isDisabled={isDisabled || loading}
            isLoading={loading}
            label={label as string}
            variant="primary"
            onPress={handleShareContacts}
          />
        </View>
      </View>
    </BottomSheetFooter>
  );
};

export default FooterComponent;
