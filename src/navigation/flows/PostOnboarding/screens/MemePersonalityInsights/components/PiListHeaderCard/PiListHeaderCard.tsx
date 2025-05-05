import { Pressable, View } from 'react-native';
import { QuestionIcon, Show, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';
import { dimensions } from '@foundation';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useRef } from 'react';
import { Props } from './types';

const PiListHeaderCard = ({ onPressInfo, tabTitle, isInFocus }: Props) => {
  const infoData = {
    All: {
      title: 'All insights',
      subTitle: 'Here’s what Schmooze learned about you from your meme swipes',
    },
    'Not reviewed': {
      title: 'Pending insights',
      subTitle:
        'Click That’s me if you relate with the insight, and ‘Not me’ if you don’t',
    },
    "That's me": {
      title: 'Relatable insights',
      subTitle: 'See all the insights you’ve marked “That’s me” here',
    },
    'Added to profile': {
      title: 'Insights added to profile',
      subTitle: 'Your potential matches can see these insights on your profile',
    },
  };

  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.cardWrap}>
      <LinearGradient
        colors={['#138B92', '#064857']}
        locations={[0, 1]}
        style={styles.gradientBg}
      />
      <View style={styles.insideWrapper}>
        <Show when={tabTitle === 'All'}>
          <Pressable style={styles.infoIcon} onPress={onPressInfo}>
            <QuestionIcon size={dimensions[5]} />
          </Pressable>
        </Show>
        <View style={styles.allInsiteWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-personality-insights/pi_title.webp')}
            style={styles.titleImage}
          />
          <UserPhotoNAppLogoRow size={44} />
        </View>
        <View style={styles.allInsiteWrap}>
          <StyledText style={styles.headerTitleText} variant="h3">
            {infoData[tabTitle].title}
          </StyledText>
          <StyledText style={styles.headerInfoText} variant="b1-m">
            {infoData[tabTitle].subTitle}
          </StyledText>
        </View>
        <View style={styles.scrollUpWrap}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            cacheComposition={false}
            loop={isInFocus}
            source={require('@assets/lottie/personality-insights/swipe-up.json')}
            style={styles.swipeUpLottie}
          />
          <StyledText style={styles.scrollUp} variant="b2">
            Scroll up
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default PiListHeaderCard;
