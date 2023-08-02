import { View } from 'react-native';
import {
  BackWithShaftIcon,
  CircularProgress,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';

const Header = () => {
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.headerTitleWrapper}>
        <TopNavIconButton icon={<BackWithShaftIcon size={dimensions[4]} />} />
        <StyledText variant="h2">Rizz center</StyledText>
      </View>
      <CircularProgress percentage={1} size={36} strokeWidth={6.4} />
    </View>
  );
};

export default Header;
