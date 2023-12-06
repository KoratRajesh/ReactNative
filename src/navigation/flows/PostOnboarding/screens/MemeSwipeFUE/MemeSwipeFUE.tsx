import { Dimensions, View } from 'react-native';
import {
  ArrowIcon,
  BaseButton,
  IconButton,
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { usePendingMatches, useSwipeableContent } from '@hooks';

import FastImage from 'react-native-fast-image';

import * as Haptics from 'expo-haptics';

import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
const screenWidth = Dimensions.get('window').width;
// ...

const MemeSwipeFUE = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const showRelate = route.params.showRelate;
  const { data: isWidgetVisible = true } = usePendingMatches({
    select: (data) => data.matchWidget.showWidget,
    notifyOnChangeProps: ['data'],
  });
  const lottieRef = useRef(null);

  const wrapperStyle = {
    paddingTop:
      Math.max(top, dimensions[8]) +
      dimensions[2] +
      (isWidgetVisible ? dimensions[16] : 0),
  };

  const [showSecondCard, setShowSecondCard] = useState(false);

  const { data } = useSwipeableContent();

  const firstMeme = data?.list[0];

  const url =
    firstMeme?.type === 'image'
      ? firstMeme?.contentUrl
      : firstMeme?.contentUrl.substring(
          0,
          firstMeme?.contentUrl.lastIndexOf('.')
        ) + '.png';
  const wrapStyles = { paddingTop: Math.max(dimensions[12], top) };

  return (
    <ScreenFrame>
      <View style={wrapStyles}>
        <StyledText
          style={{ textAlign: 'center', marginBottom: 12 }}
          variant="h2-pro"
        >
          Welcome
        </StyledText>
        <View
          style={{
            width: screenWidth,
            aspectRatio: 1,
          }}
        >
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            source={require('@lottie/match-fue/match-fue-one.json')}
            style={{ width: screenWidth, aspectRatio: 1 }}
          />
        </View>
      </View>
      <View
        style={{
          backgroundColor: colors.white,
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Swipe memes to see profile
        </StyledText>
        <StyledText style={{ textAlign: 'center' }}>
          After every few swipes, you’ll see a profile compatible with your
          humor
        </StyledText>
      </View>
      <View
        style={{
          backgroundColor: colors.white,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 32,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 32,
          width: '100%',
        }}
      >
        <IconButton
          size="lg"
          icon={
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <ArrowIcon size={dimensions[5]} />
            </View>
          }
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <View style={{ flex: 1 }}>
            <ProgressBar
              backgroundColor={colors.paleBlue}
              borderColor={colors.transparent}
              color={colors.steelBlue}
              progress={12}
              variant="sm"
            />
          </View>
          <StyledText>1/3</StyledText>
        </View>
        <IconButton icon={<ArrowIcon size={dimensions[5]} />} size="lg" />
      </View>
    </ScreenFrame>
  );

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Show
        when={!showSecondCard}
        fallback={
          <View style={styles.fueCard}>
            <FastImage source={{ uri: url }} style={styles.imageWrapper} />
            <LinearGradient
              end={{ x: 0, y: 0.4 }}
              start={{ x: 0, y: 0 }}
              colors={[
                'rgba(251, 251, 255, 0)',
                'rgba(223, 226, 255, 0.4)',
                'rgba(223, 226, 255, 1)',
              ]}
              style={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                borderRadius: 12,
              }}
            >
              <View
                style={{
                  justifyContent: 'flex-end',
                  alignContent: 'center',
                  alignItems: 'center',
                  flexDirection: 'column',
                  flex: 1,
                }}
              >
                <FastImage
                  source={require('@assets/images/meme-swipe-screen/relate.webp')}
                  style={{ height: dimensions[20], width: dimensions[20] }}
                />
                <StyledText variant="h2">RELATE</StyledText>
                <View
                  style={{
                    transform: [{ rotate: '-90deg' }],
                    marginBottom: dimensions[25],
                  }}
                >
                  <AnimatedLottieView
                    autoPlay
                    source={require('@assets/lottie/common/swipe-right.json')}
                    style={{
                      height: dimensions[30],
                      width: dimensions[30],
                    }}
                  />
                </View>
                <StyledText
                  style={{
                    justifyContent: 'center',
                    position: 'absolute',
                    bottom: 80,
                  }}
                >
                  Swipe up if you relate with the meme
                </StyledText>
                <View
                  style={{
                    justifyContent: 'center',
                    position: 'absolute',
                    bottom: 36,

                    left: Dimensions.get('window').width / 2 - 72,
                  }}
                >
                  <BaseButton
                    label="Ok, got it"
                    size="sm"
                    onPress={() => {
                      Haptics.selectionAsync();
                      navigation.goBack();
                    }}
                  />
                </View>
              </View>
            </LinearGradient>
          </View>
        }
      >
        <View style={styles.fueCard}>
          <FastImage source={{ uri: url }} style={styles.imageWrapper} />
          <LinearGradient
            end={{ x: 0, y: 0.5 }}
            start={{ x: 0, y: 0 }}
            colors={[
              colors.transparent,
              'rgba(255, 223, 223, 0)',
              'rgba(255, 255, 255, 0.96)',
              'rgba(255, 217, 217, 1)',
            ]}
            style={{
              width: '50%',
              height: '100%',
              position: 'absolute',
              borderBottomLeftRadius: 12,
              borderTopLeftRadius: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'column',
                flex: 1,
                alignContent: 'flex-end',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: dimensions[4],
                marginBottom: dimensions[16],
              }}
            >
              <FastImage
                source={require('@assets/images/meme-swipe-screen/snooze.webp')}
                style={{ height: dimensions[20], width: dimensions[20] }}
              />
              <StyledText variant="h2">MEH</StyledText>
              <AnimatedLottieView
                autoPlay
                source={require('@assets/lottie/common/swipe-left.json')}
                style={{ height: dimensions[30], width: dimensions[30] }}
              />
            </View>
          </LinearGradient>
          <LinearGradient
            end={{ x: 0, y: 0.5 }}
            start={{ x: 0, y: 0 }}
            colors={[
              colors.transparent,
              'rgba(235, 255, 242, 0)',
              'rgba(243, 255, 247, 0.96)',
              'rgba(193, 255, 214, 1)',
            ]}
            style={{
              right: 0,
              width: '50%',
              height: '100%',
              position: 'absolute',
              borderBottomRightRadius: 12,
              borderTopRightRadius: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'column',
                flex: 1,
                alignContent: 'flex-end',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: dimensions[4],
                marginBottom: dimensions[16],
              }}
            >
              <FastImage
                source={require('@assets/images/meme-swipe-screen/schmooze.webp')}
                style={{ height: dimensions[20], width: dimensions[20] }}
              />

              <StyledText variant="h2">LOL</StyledText>
              <AnimatedLottieView
                autoPlay
                source={require('@assets/lottie/common/swipe-right.json')}
                style={{ height: dimensions[30], width: dimensions[30] }}
              />
            </View>
          </LinearGradient>
          <View
            style={{ alignSelf: 'center', position: 'absolute', bottom: 36 }}
          >
            <StyledText>Swipe right if you like it & left if not</StyledText>
            <View style={{ alignItems: 'center' }}>
              <BaseButton
                label="Ok, got it"
                size="sm"
                onPress={() => {
                  Haptics.selectionAsync();
                  if (showRelate) {
                    setShowSecondCard(true);
                  } else {
                    navigation.goBack();
                  }
                }}
              />
            </View>
          </View>
        </View>
      </Show>
    </View>
  );
};

export default MemeSwipeFUE;
