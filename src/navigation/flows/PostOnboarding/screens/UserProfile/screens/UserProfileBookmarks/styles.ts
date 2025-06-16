import { colors, dimensions, gridSystem } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  fallbackWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  imageStyle: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  loadingStyles: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  mediaStyles: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[1],
    height: dimensions[45],
    marginHorizontal: 2,
    marginVertical: 2,

    overflow: 'hidden',
    width: (Dimensions.get('screen').width - 16) / 2,
  },
  playButton: {
    alignSelf: 'center',
    height: 24,
    position: 'absolute',
    top: (Dimensions.get('screen').width - 16) / 4 - 12,
    width: 24,
  },
  sideBySideWrapper: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export { styles };
