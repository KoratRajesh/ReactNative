import { StyledText, Triangle } from '@components';
import { colors, dimensions } from '@foundation';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const AISearchTooltipModal = ({
  onPress,
  footerStyle,
  searchTabIndex,
  routesLength,
  buttonHeight,
}: {
  onPress: () => void;
  footerStyle: ViewStyle;
  searchTabIndex: number;
  routesLength: number;
  buttonHeight: number;
}) => {
  const bottom =
    (footerStyle.paddingBottom as number) + buttonHeight + dimensions[4];
  const left =
    searchTabIndex >= 0
      ? (searchTabIndex + 0.5) * (SCREEN_WIDTH / routesLength)
      : SCREEN_WIDTH / 2;

  return (
    <Pressable
      style={[styles.wrapper, { bottom }]}
      onPress={onPress}
      onPressIn={onPress}
    >
      <View style={[styles.tooltipContainer, { left }]}>
        <View style={styles.insideWrapper}>
          <StyledText numberOfLines={1} style={styles.title} variant="b1-m">
            Search people on Schmooze
          </StyledText>
        </View>
        <View style={styles.triangleWrapper}>
          <Triangle
            color={colors.typography.vampireBlack}
            size={dimensions[1.5]}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default AISearchTooltipModal;

const styles = StyleSheet.create({
  insideWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  title: {
    color: colors.common.white,
  },
  tooltipContainer: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    transform: [{ translateX: -145 }], // Half of tooltip width (250/2)
    width: 250, // Fixed width for centering
  },
  triangleWrapper: {
    marginTop: -1,
    transform: [{ rotate: '180deg' }, { translateX: -15 }],
  },
  wrapper: {
    bottom: 0,
    height: SCREEN_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
  },
});
