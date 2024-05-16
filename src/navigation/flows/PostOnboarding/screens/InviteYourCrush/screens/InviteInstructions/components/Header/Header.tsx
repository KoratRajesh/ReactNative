import { LinearGradient } from 'expo-linear-gradient';

import { CrossIcon, OutlinedText, TopNavIconButton } from '@components';
import { colors, dimensions, gradients } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Header = ({ navigateToPrevScreen }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(48, top) };
  return (
    <LinearGradient
      colors={gradients.lightBlue}
      style={[styles.header, wrapperStyles]}
    >
      <TopNavIconButton
        icon={
          <CrossIcon
            color={colors._newColors.primary.yaleBlue}
            size={dimensions[5]}
          />
        }
        onPress={navigateToPrevScreen}
      />
      <OutlinedText>Invite your crush</OutlinedText>
    </LinearGradient>
  );
};

export default Header;
