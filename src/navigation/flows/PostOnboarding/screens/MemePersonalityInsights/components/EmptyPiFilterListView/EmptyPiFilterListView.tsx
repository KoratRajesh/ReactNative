import { IconButton, PlusIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';
import { useRef } from 'react';

const EmptyPiFilterListView = ({ onTapAddPi }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <StyledText style={styles.title} variant="b-ultra">
          Show a glimpse of your personality to your potential matches
        </StyledText>
        <View style={styles.cardWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-personality-insights/empty_insights_gray.webp')}
            style={styles.emptyInsight}
          />
          <Pressable style={styles.emptyInsightBg} onPress={onTapAddPi}>
            <FastImage
              resizeMode="cover"
              source={require('@images/meme-personality-insights/empty_insights_BG.webp')}
              style={styles.emptyInsightBgImg}
            />
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay
              loop
              cacheComposition={false}
              source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
              speed={1.5}
              style={styles.piLottie}
            />
            <View style={styles.addPersonalityWrap}>
              <View style={styles.plusIcon}>
                <IconButton
                  showShadow
                  colorScheme="white"
                  icon={
                    <PlusIcon
                      color={colors.primary.yaleBlue}
                      size={dimensions[3]}
                      strokeWidth={2}
                    />
                  }
                  onPress={onTapAddPi}
                />
              </View>
              <StyledText style={styles.addPersonality} variant="b2-m">
                Add schmooze personality to my profile
              </StyledText>
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default EmptyPiFilterListView;
