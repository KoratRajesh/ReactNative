import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: {
    aspectRatio: 1,
    bottom: -75,
    height: 120,
    position: 'absolute',
  },
  headerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions[8],
    position: 'relative',
  },
  image: {
    aspectRatio: 107 / 114,
    borderColor: colors.tidalGreen,
    borderRadius: dimensions[6],
    borderWidth: dimensions[2],
    height: 228,
  },
  progressWrapper: {
    alignItems: 'center',
    backgroundColor: colors.darkGreen,
    borderRadius: 40,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  ringView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[10],
  },
});

export default styles;
