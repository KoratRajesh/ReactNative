import { Dimensions, View } from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const LoadingContainer = () => {
  return (
    <View>
      <View
        style={{
          padding: 12,
          paddingVertical: 24,
          gap: 8,
          borderRadius: 16,
          backgroundColor: colors.common.white + convertBase100ToHex(80),
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          width: Dimensions.get('window').width - 40,
        }}
      >
        <ShimmerPlaceholder
          stopAutoRun
          location={[0, 1]}
          shimmerColors={['#f8f8f8', '#f8f8f8']}
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
            outerHeight: 1,
            innerHeight: 1,
          }}
        >
          <StyledText variant="c1-m">{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>

        <ShimmerPlaceholder
          stopAutoRun
          location={[0, 1]}
          shimmerColors={['#f8f8f8', '#f8f8f8']}
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          stopAutoRun
          location={[0, 1]}
          shimmerColors={['#f8f8f8', '#f8f8f8']}
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          stopAutoRun
          location={[0, 1]}
          shimmerColors={['#f8f8f8', '#f8f8f8']}
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>

        <ShimmerPlaceholder
          stopAutoRun
          location={[0, 1]}
          shimmerColors={['#f8f8f8', '#f8f8f8']}
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
          }}
        >
          <StyledText
            style={{}}
          >{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>

        <View
          style={{
            position: 'absolute',
            top: 20,
            alignSelf: 'center',
          }}
        >
          <LinearGradient
            colors={[colors.common.transparent, colors.common.transparent]}
            end={{
              y: 0.5,
              x: 1,
            }}
            start={{
              y: 0.5,
              x: 0,
            }}
            style={{
              width: 160,
              height: 85,
            }}
          >
            <LottieView
              autoPlay
              renderMode="HARDWARE"
              source={require('@lottie/ai-chat/ai-is-typing.json')}
              style={{
                height: 85,
                width: 160,
                alignSelf: 'center',
                backgroundColor: colors.common.transparent,
              }}
            />
          </LinearGradient>
        </View>
      </View>
    </View>
  );
};

export default LoadingContainer;
