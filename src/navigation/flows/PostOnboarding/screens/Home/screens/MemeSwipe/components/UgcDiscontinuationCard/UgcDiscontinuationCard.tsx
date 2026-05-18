import { OutlinedText, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import CardFrame from '../CardFrame';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { memo, useCallback, useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';

const ANIMATION_DURATION = 3000;
const outlineColor = '#3A3F28';
const UgcDiscontinuationCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const animationStartedRef = useRef(false);

  useEffect(() => {
    if (isFirstCard && !animationStartedRef.current) {
      animationStartedRef.current = true;
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: false,
      }).start();
    }
  }, [isFirstCard, progressAnim]);

  useEffect(() => {
    return () => {
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const navigation = useNavigation<NavigationProp>();
  const onTapGoToYourMemes = useCallback(() => {
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  }, [navigation]);

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <LinearGradient
        colors={['#000000', '#020F12', '#020D10', '#063846']}
        style={styles.gradient}
      />
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="cover"
          source={require('@images/meme-swipe-screen/ugc-card-bg.webp')}
          style={styles.bgImage}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-swipe-screen/discontinue-dodge.webp')}
          style={styles.avtar}
        />
        <View style={styles.progressContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <OutlinedText
          outlineColor={outlineColor}
          outlineThickness={2}
          shadowVariant="lg"
          style={styles.title}
          variant="h1-pro"
        >
          Meme uploads discontinued
        </OutlinedText>
        <StyledText style={styles.description}>
          {`At the moment, we are discontinuing meme uploads as we are working
          on bringing you some exciting new features.`}
        </StyledText>
        <PrimaryButton
          label={'Go to your memes'}
          size="lg"
          variant="white"
          onPress={onTapGoToYourMemes}
        />
      </View>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  avtar: {
    alignSelf: 'center',
    height: 140,
    width: 200,
  },
  bgImage: StyleSheet.absoluteFillObject,
  cardFrame: { borderWidth: 0 },
  description: { color: colors.common.white, textAlign: 'center' },
  gradient: StyleSheet.absoluteFillObject,
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  title: {
    color: colors.background.tidalGreen,
    paddingTop: 8,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default memo(UgcDiscontinuationCard);
