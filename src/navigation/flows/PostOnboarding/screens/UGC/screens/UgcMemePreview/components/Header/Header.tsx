import {
  CrossIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const Header = ({ index, navigateToPreviousScreen }: Props) => {
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
        onPress={navigateToPreviousScreen}
      />
      <StyledText style={styles.headerText} variant="h3">
        {index} of n Memes
      </StyledText>
      <TopNavIconButton
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={navigateToPreviousScreen}
      />
    </View>
  );
};

export default Header;
