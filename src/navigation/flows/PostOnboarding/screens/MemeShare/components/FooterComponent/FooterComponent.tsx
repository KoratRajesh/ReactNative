import { View } from 'react-native';
import { useEffect, useState } from 'react';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import { Button } from '@components';
import { styles } from './styles';

const FooterComponent = (props) => {
  const [label, setLabel] = useState('');
  useEffect(() => {
    setLabel('Send Separately');
  }, []);
  return (
    <BottomSheetFooter {...props}>
      <View style={styles.container}>
        <View style={styles.buttonContainer}>
          <Button
            colorScheme="purple"
            isDisabled={false}
            isLoading={false}
            label={label}
            variant="primary"
            onPress={() => console.log('qwq')}
          />
        </View>
      </View>
    </BottomSheetFooter>
  );
};

export default FooterComponent;
