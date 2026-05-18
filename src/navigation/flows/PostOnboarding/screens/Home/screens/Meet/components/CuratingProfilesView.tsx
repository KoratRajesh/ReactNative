import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { convertBase100ToHex } from '@utils';

const CARD_WIDTH = 115;
const CARD_HEIGHT = 144;

const CuratingProfilesView = () => {
  const pulseAnim = useSharedValue(1);
  useEffect(() => {
    pulseAnim.value = withRepeat(withTiming(0.4, { duration: 800 }), -1, true);
  }, [pulseAnim]);
  const animatedPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
  }));

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.curatedTitleText} variant="h3">
        Curated profiles
      </StyledText>
      <StyledText style={styles.text} variant="b2-m">
        Riya is curating the profile, will be ready in a minute.
      </StyledText>
      <View style={{ gap: 28 }}>
        {[...Array(3)].map((item, i) => (
          <View key={`section-shimmer-${i}`} style={styles.listContent}>
            {[...Array(3)].map((_, i) => (
              <View key={`profile-shimmer-${i}`} style={styles.cardContainer}>
                <Animated.View
                  style={[
                    animatedPulseStyle,
                    {
                      flex: 1,
                      borderRadius: 20,
                      backgroundColor:
                        colors.common.white + convertBase100ToHex(10),
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
  },
  curatedTitleText: {
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[5],
  },
  listContent: {
    flexDirection: 'row',
    gap: 17,
    paddingHorizontal: dimensions[5],
  },
  text: {
    color: colors.typography.typoSecondary,
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    gap: dimensions[3],
    paddingBottom: dimensions[5],
  },
});

export default CuratingProfilesView;
