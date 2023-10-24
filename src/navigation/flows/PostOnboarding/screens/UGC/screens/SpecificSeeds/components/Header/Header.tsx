import { useNavigation } from '@react-navigation/native';
import { View } from 'react-native';

import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { useMemeTaggingData } from '@hooks';

import styles from './styles';
import { Props } from './types';
import { SpecificSeedsNavigationProp } from '../../types';
import { getSelectedSeeds } from '../../../../utils';

const Header = ({ onPressSave }: Props) => {
  const { data: selectedCategories } = useMemeTaggingData({
    select: (data) => data.currentMeme.categories,
  });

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
