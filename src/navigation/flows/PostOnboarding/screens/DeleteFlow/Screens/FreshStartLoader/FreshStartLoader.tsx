import { ScreenFrame, StyledText } from '@components';
import { useAppAssets } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';

import { View } from 'react-native';

const FreshStartLoaderScreen = () => {
  const { data: loader } = useAppAssets({
    select: (data) => data.lotties['fresh-start-loader'],
  });
  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          resizeMode="contain"
          source={{ uri: loader ?? '' }}
          style={{
            // width: 500,
            width: '100%',

            // height: 500,
            aspectRatio: 1,
            paddingHorizontal: 100,
          }}
        />
        <StyledText variant="h4">Resetting your profile...</StyledText>
      </View>
    </ScreenFrame>
  );
};

export default FreshStartLoaderScreen;
