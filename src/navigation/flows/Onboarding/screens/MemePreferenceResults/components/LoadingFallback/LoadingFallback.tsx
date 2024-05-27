import { Dimensions, View } from 'react-native';

import { StyledText } from '@components';

import FastImage from 'react-native-fast-image';

import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';

const LoadingFallback = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We{`'`}re analysing your meme taste...
      </StyledText>
      <View>
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          source={require('@lottie/meme-preference-results/analysing.json')}
          style={[
            styles.lottie,
            {
              width: Dimensions.get('screen').width,

              height: Dimensions.get('screen').width,
            },
          ]}
        />
        <FastImage
          source={{
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/flyingDodge_kezjqy.webp',
          }}
          style={{
            position: 'absolute',
            alignSelf: 'center',
            height: 120,
            top: (Dimensions.get('screen').width - 120) / 2,
            width: 120,
          }}
        />
      </View>
    </View>
  );
};

export default LoadingFallback;
