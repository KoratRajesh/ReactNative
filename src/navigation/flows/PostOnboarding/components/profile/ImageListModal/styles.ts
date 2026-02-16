import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex, DesignSystem } from '@utils';
const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
  },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  captionText: {
    color: colors.typography.onyx,
    paddingBottom: 28,
  },
  captionView: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerGreenDiv,
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
    padding: dimensions[3],
  },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
  },
  paginationContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  tileCover: { ...StyleSheet.absoluteFillObject },
  tileImage: { flex: 1 },
  tileWrapper: {
    flex: 1,
    overflow: 'hidden',
    paddingHorizontal: 20,
    width: designSystem.screenWidth,
  },

  wrapper: {
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
});

export default styles;
