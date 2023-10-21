import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { SpecificSeedsNavigationProp } from '../../types';
import { useContext } from 'react';
import { UgcTagContext } from '../../../../providers';
import { getSelectedSeeds } from '../../../../utils';

const Header = ({ onPressSave }: Props) => {
  const selectedCategories = useContext(UgcTagContext)?.categories;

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
      <BaseButton
        label="Save"
        size="sm"
        variant="white"
        isDisabled={
          !selectedCategories ||
          getSelectedSeeds(Array.from(selectedCategories.values())).length < 1
        }
        onPress={onPressSave}
      />
    </View>
  );
};

export default Header;
