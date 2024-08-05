import { Pressable, View } from 'react-native';

import { OutlinedText } from '@components';
import styles from './styles';
import { Props } from './types';

const DiscountModalScreen = ({ navigation }: Props) => {
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  return (
    <Pressable style={styles.wrapper} onPress={dismissScreen}>
      <View style={styles.innerWrapper}>
        <OutlinedText>Schmooze Premium</OutlinedText>
      </View>
    </Pressable>
  );
};

export default DiscountModalScreen;
