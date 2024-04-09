import { Dimensions, View } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';

import styles from './styles';
import EditProfileTip from '../EditProfileTip';

const screenWidth = Dimensions.get('screen').width;

const CardCarousel = () => {
  const renderItem = () => {
    return (
      <View style={styles.carouselWrapper}>
        <EditProfileTip />
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <Carousel
        data={[0, 1, 2]}
        renderItem={renderItem}
        vertical={false}
        width={screenWidth - 40 - 32}
      />
    </View>
  );
};

export default CardCarousel;
