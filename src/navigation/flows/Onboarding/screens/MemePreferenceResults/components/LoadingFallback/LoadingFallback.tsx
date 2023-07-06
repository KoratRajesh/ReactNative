import { Platform, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';
import { useAssets } from 'expo-asset';
import Rive, { Alignment, Fit } from 'rive-react-native';

const REMOTE_URL =
  'https://asset.cloudinary.com/schmooze/77ff4cb6b9795dbc0bf6d028fc4238f3';

const LoadingFallback = () => {
  const [assets] = useAssets([require('@rive/onboarding/dodge.riv')]);
  const animationUrl = Platform.select({
    android: REMOTE_URL,
    ios: assets?.[0].localUri ?? '',
    default: assets?.[0].localUri ?? '',
  });

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We{`'`}re analysing your meme taste...
      </StyledText>
      <View>
        <Show when={!!animationUrl}>
          <Rive
            autoplay
            alignment={Alignment.Center}
            fit={Fit.Contain}
            style={styles.lottie}
            url={animationUrl}
          />
        </Show>
      </View>
    </View>
  );
};

export default LoadingFallback;
