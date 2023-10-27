import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';
import { useMemeTaggingData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const Header = ({ onPressNext }: Props) => {
  const navigation = useNavigation<CategorySeedNavigationProp>();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCCategoryScreen,
        eventName: 'Back Button',
      });
    }
  };
  const { data: selectedCategories } = useMemeTaggingData({
    select: (data) => data.currentMeme.categories,
  });
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={
          <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={navigateToPrevScreen}
      />
      <BaseButton
        isDisabled={!selectedCategories || selectedCategories.size == 0}
        label="Next"
        size="sm"
        variant="white"
        onPress={onPressNext}
      />
    </View>
  );
};

export default Header;
