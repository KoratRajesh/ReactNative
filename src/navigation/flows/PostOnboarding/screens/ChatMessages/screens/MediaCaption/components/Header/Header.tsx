import { View } from 'react-native';

import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const Header = ({ navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={
          <BackWithShaftIcon
            color={colors.primary.yaleBlue}
            size={dimensions[6]}
          />
        }
        onPress={navigateToPrevScreen}
      />
      <StyledText style={styles.title} variant="h3">
        Add a caption
      </StyledText>
    </View>
  );
};

export default Header;
