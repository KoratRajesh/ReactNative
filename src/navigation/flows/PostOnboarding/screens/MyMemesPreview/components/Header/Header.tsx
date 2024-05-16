import { CrossIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';

import { View } from 'react-native';

import { Props } from './types';
import styles from './styles';

const Header = ({ text, navigateToPreviousScreen }: Props) => {
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={
          <CrossIcon
            color={colors._newColors.primary.yaleBlue}
            size={dimensions[4]}
          />
        }
        onPress={navigateToPreviousScreen}
      />
      <StyledText style={styles.headerText} variant="h3">
        {text}
      </StyledText>
      <View style={{ opacity: 0 }}>
        <TopNavIconButton
          icon={
            <CrossIcon
              color={colors._newColors.primary.yaleBlue}
              size={dimensions[4]}
            />
          }
          onPress={() => console.log('hey')}
        />
      </View>
    </View>
  );
};

export default Header;
