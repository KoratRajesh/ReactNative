import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

const AIResponseLoadingContainer = () => {
  const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

  return (
    <View
      style={{
        backgroundColor: colors.background.arcticBlue,
        marginTop: 16,
        padding: 12,
        paddingBottom: 40,
      }}
    >
      <View
        style={{
          padding: 12,
          gap: 8,
          borderRadius: 16,
          backgroundColor: colors.common.white,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
            width: '100%',
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
        </ShimmerPlaceholder>
        <ShimmerPlaceholder
          visible={false}
          shimmerStyle={{
            borderRadius: 12,
          }}
        >
          <StyledText>{`Hello how are you. are you okay`}</StyledText>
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
              width: 120,
              height: 75,
            }}
          >
            <LottieView
              autoPlay
              source={require('@lottie/ai-chat/genie-typing-new.json')}
              style={{
                height: 75,
                width: 140,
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

export default AIResponseLoadingContainer;
