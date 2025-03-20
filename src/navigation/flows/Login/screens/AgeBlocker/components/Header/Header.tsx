import { View } from 'react-native';
import { OutlinedText } from '@components';
import styles from './styles';

const Header = () => {
  return (
    <View style={styles.header}>
      <View style={styles.headingWrapper}>
        <OutlinedText variant="h2-pro">SCHMOOZE</OutlinedText>
      </View>
    </View>
  );
};

export default Header;
