import { View } from 'react-native';
import { useEffect, useContext } from 'react';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import { Button } from '@components';
import { styles } from './styles';
import { MemeSheetContext } from '../../providers/ShareProvider';

const FooterComponent = (props) => {
  const { label, setLabel, handleShareContacts, loading, selectedContacts } =
    useContext(MemeSheetContext);
  useEffect(() => {
    setLabel('Send Separately');
  }, [setLabel]);
  return (
    <BottomSheetFooter {...props}>
      <View style={styles.container}>
        <View style={styles.buttonContainer}>
          <Button
            colorScheme="purple"
            isDisabled={!selectedContacts || selectedContacts.length === 0}
            isLoading={loading}
            label={label}
            variant="primary"
            onPress={handleShareContacts}
          />
        </View>
      </View>
    </BottomSheetFooter>
  );
};

export default FooterComponent;
