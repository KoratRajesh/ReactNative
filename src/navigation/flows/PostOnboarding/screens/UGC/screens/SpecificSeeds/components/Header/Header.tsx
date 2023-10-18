import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const Header = ({ onPressNext }: Props) => {
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={
          <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
        }
      />
      <BaseButton label="Next" size="sm" onPress={onPressNext} />
    </View>
  );
};

export default Header;
