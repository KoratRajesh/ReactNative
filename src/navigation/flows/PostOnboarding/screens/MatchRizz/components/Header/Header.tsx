import { View } from 'react-native';
import {
  BackWithShaftIcon,
  CircularProgress,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';

const Header = ({ navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.headerTitleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          onPress={navigateToPrevScreen}
        />
        <StyledText variant="h2">Rizz center</StyledText>
      </View>
      <CircularProgress percentage={70} size={36} strokeWidth={4} />
    </View>
  );
};

export default Header;
