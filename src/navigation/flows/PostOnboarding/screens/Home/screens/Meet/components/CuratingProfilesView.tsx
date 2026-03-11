import { Dimensions, StyleSheet, View } from 'react-native';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useEffect } from 'react';

const CuratingProfilesView = () => {
  const pulseAnim = useSharedValue(1);
  useEffect(() => {
    pulseAnim.value = withRepeat(withTiming(0.4, { duration: 800 }), -1, true);
  }, [pulseAnim]);
  const animatedPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
  }));

  return (
    <View style={styles.container}>
      <StyledText style={styles.text} variant="b2-m">
        Riya is curating the profile, will be ready in a minute
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          justifyContent: 'center',
          marginTop: 20,
        }}
      >
        {[1, 2, 3].map((item) => {
          return (
            <Animated.View
              key={item.toString()}
              style={[
                animatedPulseStyle,
                {
                  width: (Dimensions.get('window').width - 40 - 20) / 3,
                  aspectRatio: 3 / 4,
                  borderRadius: 20,
                  backgroundColor:
                    colors.common.white + convertBase100ToHex(10),
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.background.arcticBlue,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
});

export default CuratingProfilesView;
