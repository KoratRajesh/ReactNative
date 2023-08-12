import {
  BaseButton,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { ActivityIndicator, View } from 'react-native';
import styles from './styles';
import type { Props } from './types';
import { AnimatedRings } from '../../../MatchSuccess/components';
import { Image } from 'expo-image';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';

const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const SchmoozedYouSheet = ({
  navigateToSwipeMemes,
  name,
  photoUrl,
  metaText,
}: Props) => {
  const wrapperStyles = { paddingTop: dimensions[8] };
  const AnimatedImage = Animated.createAnimatedComponent(Image);

  return (
    <ScreenFrame colors={BACKGROUND}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.headerWrapper}>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            Schmoozed
          </OutlinedText>
        </View>
        <Show
          fallback={<ActivityIndicator animating size={'large'} />}
          when={!!(name && photoUrl)}
        >
          <>
            <View style={{ gap: 20, flexDirection: 'column' }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                You schmoozed {name}
              </StyledText>
              <AnimatedRings colorScheme="green">
                <Animated.View style={styles.ringView}>
                  <Image source={photoUrl} style={styles.image} />
                  <AnimatedImage
                    source={require('@images/match-recommendation-screen/schmoozeBadge.webp')}
                    style={styles.badge}
                    entering={FadeIn.easing(Easing.inOut(Easing.ease)).duration(
                      100 + 750
                    )}
                  />
                </Animated.View>
              </AnimatedRings>
            </View>
            <StyledText
              style={{ textAlign: 'center', marginTop: 64 }}
              variant="h3"
            >
              {metaText}
            </StyledText>
          </>
        </Show>
      </View>
      <Show when={!!navigateToSwipeMemes}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <BaseButton label="Swipe Memes" onPress={navigateToSwipeMemes} />
        </View>
      </Show>
    </ScreenFrame>
  );
};

export default SchmoozedYouSheet;
