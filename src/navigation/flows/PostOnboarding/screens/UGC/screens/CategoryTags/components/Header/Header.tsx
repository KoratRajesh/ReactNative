import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';
import { useMemeTaggingData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const Header = ({ onPressDone }: Props) => {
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
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        onPress={navigateToPrevScreen}
      />
      <BaseButton
        isDisabled={!selectedCategories || selectedCategories.size == 0}
        label="Done"
        size="sm"
        onPress={onPressDone}
      />
    </View>
  );
};

export default Header;
