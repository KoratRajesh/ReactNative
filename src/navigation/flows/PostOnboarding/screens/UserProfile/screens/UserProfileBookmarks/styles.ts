import { dimensions, gridSystem } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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
  innerWrapper: {},
  loadingStyles: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  mediaStyles: {
    alignSelf: 'center',
    borderRadius: dimensions[3],
    height: dimensions[45],
    margin: dimensions[1],
    width: (Dimensions.get('screen').width - 16) / 2,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export { styles };
