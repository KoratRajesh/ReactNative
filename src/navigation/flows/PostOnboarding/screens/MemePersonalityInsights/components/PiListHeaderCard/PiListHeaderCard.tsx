import { memo, useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { ForwardIcon, Show, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';
import { colors } from '@foundation';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';

const PiListHeaderCard = memo(
  ({ tabTitle, isInFocus, onPressSeePreview }: Props) => {
    const infoData = {
      All: {
        title: 'All insights',
        subTitle:
          'Here’s what Schmooze learned about you from your conversation with riya',
      },
      'To review': {
        title: 'Pending insights',
        subTitle:
          'Give your feedback (👍🏻 👎🏻), so that Schmooze Al can give you better matches ',
      },
      'That’s me': {
        title: 'Relatable insights',
        subTitle: 'See all the personality you’ve marked “That’s me” here',
      },
      'Visible on profile': {
        title: 'Insights added to profile',
        subTitle: 'Your matches can see this personality on your profile ',
      },
    };

    const lottieRef = useRef<AnimatedLottieView>(null);
    // const isToReviewTab = tabTitle === 'To review';
    const isProfileTab = tabTitle === 'Visible on profile';

    useEffect(() => {
      if (isInFocus) {
        lottieRef.current?.play();
      } else {
        lottieRef.current?.pause();
      }
    }, [isInFocus]);

    return (
      <View style={styles.cardWrap}>
        <LinearGradient
          colors={['#138B92', '#064857']}
          locations={[0, 1]}
          style={styles.gradientBg}
        />
        <View style={styles.insideWrapper}>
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
            {/* <Show
              when={isToReviewTab}
              fallback={ */}
            <StyledText style={styles.headerInfoText} variant="b1-m">
              {infoData[tabTitle].subTitle}
            </StyledText>
            {/* }
            >
              <View style={styles.infoTextWrap}>
                <StyledText style={styles.infoText}>
                  {`Give your feedback ( `}
                </StyledText>
                <TickIcon
                  color={colors.semantics.aquaGreenGreen_1}
                  size={dimensions[4]}
                />
                <StyledText style={styles.infoText}> or </StyledText>
                <CrossIcon
                  color={colors.semantics.cinnamonRedRed_1}
                  size={dimensions[4]}
                />
                <StyledText style={styles.infoText}>{` ), `}</StyledText>
                <StyledText style={styles.infoText}>
                  {`so that Schmooze AI can give you better matches`}
                </StyledText>
              </View>
            </Show> */}
          </View>
          <Show when={isProfileTab}>
            <Pressable
              style={styles.seePreviewWrap}
              onPress={onPressSeePreview}
            >
              <StyledText style={styles.seePreview}>See preview</StyledText>
              <ForwardIcon color={colors.background.tidalGreen} size={16} />
            </Pressable>
          </Show>
          <View style={styles.scrollUpWrap}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay
              loop
              cacheComposition={false}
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
  }
);

export default PiListHeaderCard;
