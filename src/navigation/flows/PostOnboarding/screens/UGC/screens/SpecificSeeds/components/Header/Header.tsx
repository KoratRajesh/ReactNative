import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { SpecificSeedsNavigationProp } from '../../types';

const Header = ({ onPressNext }: Props) => {
  const navigation = useNavigation<SpecificSeedsNavigationProp>();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={
          <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={navigateToPrevScreen}
      />
      <BaseButton label="Next" size="sm" onPress={onPressNext} />
    </View>
  );
};

export default Header;
