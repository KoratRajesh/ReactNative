import { BottomSheet, BottomSheetRef, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import LottieView from 'lottie-react-native';
import { StyleSheet, View } from 'react-native';
import { forwardRef } from 'react';
import { borderRadii, colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

const pinkColor = '#FFDAE7';
const LockedInsightsBottomSheet = forwardRef<BottomSheetRef>((_, ref) => {
  return (
    <BottomSheet ref={ref}>
      <View
        style={{
          paddingTop: 8,
          paddingHorizontal: 20,
          alignContent: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <FastImage
          source={require('@images/meme-personality-insights/insights_title_green.webp')}
          style={{
            height: 40,
            width: 260,
          }}
        />
        <StyledText
          variant="b-ultra"
          style={{
            color: colors.typography.onyx,
            textAlign: 'center',
          }}
        >
          Every meme you swipe tells us more about you. Get ready for a
          surprise!
        </StyledText>
        <View style={{ borderRadius: 20, overflow: 'hidden' }}>
          <View
            style={{
              padding: 12,
              backgroundColor: colors.red,
              alignItems: 'center',
            }}
          >
            <LinearGradient
              colors={['#EBC7DC', '#D8D9FF']}
              end={{ x: 1, y: 0 }}
              locations={[0, 1]}
              start={{ x: 0, y: 0 }}
              style={{ ...StyleSheet.absoluteFillObject }}
            />
            <StyledText variant="h4">MOTHER’S DAY SPECIAL</StyledText>
          </View>
          <FastImage
            source={require('@images/meme-personality-insights/insights-blurred.webp')}
            style={{
              width: '100%',
              aspectRatio: 335 / 360,
              alignContent: 'center',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
              speed={1}
              style={{
                height: 180,
                width: 180,
                top: -28,
                alignSelf: 'center',
              }}
            />
          </FastImage>
          <View
            style={{
              paddingVertical: 8,
              paddingHorizontal: 12,
              backgroundColor: colors.common.black,
              borderRadius: borderRadii.full,
              alignItems: 'center',
              position: 'absolute',
              bottom: 60,
              alignSelf: 'center',
            }}
          >
            <StyledText style={{ color: pinkColor }}>#mom_approved</StyledText>
          </View>
        </View>
      </View>
    </BottomSheet>
  );
});

export default LockedInsightsBottomSheet;
