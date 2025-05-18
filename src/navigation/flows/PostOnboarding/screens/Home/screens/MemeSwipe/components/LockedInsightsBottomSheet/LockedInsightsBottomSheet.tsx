import { BottomSheet, BottomSheetRef, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import LottieView from 'lottie-react-native';
import { View } from 'react-native';
import { forwardRef } from 'react';
import { colors } from '@foundation';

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
              renderMode="HARDWARE"
              source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
              speed={1}
              style={{
                height: 240,
                width: 240,
                alignSelf: 'center',
              }}
            />
          </FastImage>
        </View>
      </View>
    </BottomSheet>
  );
});

export default LockedInsightsBottomSheet;
