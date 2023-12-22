import { ScreenFrame, StyledText } from '@components';

import AnimatedLottieView from 'lottie-react-native';

import { View } from 'react-native';

const FreshStartLoaderScreen = () => {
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
          resizeMode="contain"
          source={require('@lottie/delete-flow/fresh-start-loader.json')}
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
