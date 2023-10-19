import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { UgcTagContext } from '../../../../providers';
import { useContext } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';

const Header = ({ onPressNext }: Props) => {
  const navigation = useNavigation<CategorySeedNavigationProp>();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const selectedCategories = useContext(UgcTagContext);
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={
          <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={navigateToPrevScreen}
      />
      <BaseButton
        label="Next"
        size="sm"
        variant="white"
        isDisabled={
          !selectedCategories || selectedCategories.categories.size == 0
        }
        onPress={onPressNext}
      />
    </View>
  );
};

export default Header;
