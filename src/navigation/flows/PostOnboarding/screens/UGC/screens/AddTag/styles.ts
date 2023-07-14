import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
    // flex: 1
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-start',
    paddingBottom: dimensions[3],
  },
  metaText: {
    color: colors.onyx,
    marginBottom: dimensions[4],
    textAlign: 'center',
  },
  tileCover: { ...StyleSheet.absoluteFillObject },
  tileImage: { flex: 1 },
  tileWrapper: {
    flex: 1,
    overflow: 'hidden',
  },
  topMeme: {
    aspectRatio: 1 / 1,
    borderRadius: dimensions[3],
    justifyContent: 'center',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
