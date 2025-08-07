import FastImage from '@d11/react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';

import { BaseButton, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';

const BookmarkFallback = ({ navigateToHomeScreen }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile-edit-screen/monalisa.webp')}
          style={styles.image}
        />
        <AnimatedLottieView
          autoPlay
          cacheComposition
          hardwareAccelerationAndroid
          loop
          source={require('@assets/lottie/common/tapToNavigate.json')}
          style={styles.lottie}
        />
      </View>
      <StyledText style={styles.text}>
        Tap on above icon to bookmark your favourite memes
      </StyledText>
      <View style={styles.button}>
        <BaseButton label="Swipe Memes" onPress={navigateToHomeScreen} />
      </View>
    </View>
  );
};

export default BookmarkFallback;
