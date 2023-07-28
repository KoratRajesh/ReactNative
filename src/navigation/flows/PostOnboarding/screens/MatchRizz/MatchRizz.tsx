import { OutlinedText, ScreenFrame } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';

const MatchRizz = () => {
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Rizz center
          </OutlinedText>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchRizz;
