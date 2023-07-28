import { View } from 'react-native';
import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import styles from './styles';

const Header = () => {
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.headerTitleWrapper}>
        <TopNavIconButton icon={<BackWithShaftIcon size={dimensions[4]} />} />
        <StyledText variant="h2">Rizz center</StyledText>
      </View>
      <TopNavIconButton icon={<BackWithShaftIcon size={dimensions[4]} />} />
    </View>
  );
};

export default Header;
