import { CrossIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';

import { Pressable, View } from 'react-native';

import { Props } from './types';
import styles from './styles';

const Header = ({ text, navigateToPreviousScreen }: Props) => {
  return (
    <View style={styles.header}>
      <Pressable
        style={styles.buttonWrapper}
        onPress={navigateToPreviousScreen}
      >
        <CrossIcon color={colors.common.white} size={dimensions[5]} />
      </Pressable>
      <StyledText style={styles.headerText} variant="h3">
        {text}
      </StyledText>
      <View style={{ opacity: 0 }}>
        <TopNavIconButton
          icon={
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          }
        />
      </View>
    </View>
  );
};

export default Header;
