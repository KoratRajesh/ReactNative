import { View } from 'react-native';
import { Show, StyledText } from '@components';

import styles from './styles';
import Rive, { Alignment, Fit } from 'rive-react-native';
import { useAssets } from 'expo-asset';

const LoadingFallback = () => {
  const [assets] = useAssets([require('@rive/onboarding/dodge.riv')]);
  const animationUrl = assets?.[0].localUri ?? '';

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We{`'`}re analysing your meme taste...
      </StyledText>
      <Show when={!!animationUrl}>
        <View>
          <Rive
            autoplay
            alignment={Alignment.Center}
            fit={Fit.Contain}
            style={styles.lottie}
            url={animationUrl}
          />
        </View>
      </Show>
    </View>
  );
};

export default LoadingFallback;
