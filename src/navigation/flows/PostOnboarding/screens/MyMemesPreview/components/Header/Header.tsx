import { CrossIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';

import { View } from 'react-native';

import { Props } from './types';
import styles from './styles';

const Header = ({ index, navigateToPreviousScreen }: Props) => {
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
        onPress={navigateToPreviousScreen}
      />
      <View style={{ flex: 1, alignItems: 'center' }}>
        <StyledText style={styles.headerText} variant="h3">
          {index} of n Memes
        </StyledText>
      </View>
    </View>
  );
};

export default Header;
