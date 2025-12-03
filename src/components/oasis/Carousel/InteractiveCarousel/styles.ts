import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thicker,
    height: dimensions[15],
  },
  avatarRow: {
    flexDirection: 'row',
    width: 184,
  },
  container: {
    alignSelf: 'center',
  },
  coverImage: { ...StyleSheet.absoluteFillObject },
  fullScreenIcon: {
    bottom: 10,
    opacity: 0.72,
    position: 'absolute',
    right: 10,
    zIndex: 3,
  },
  likeThumbIconWrap: {
    bottom: 10,
    position: 'absolute',
    right: 10,
    zIndex: 3,
  },
  nextButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
  paginationContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    top: 12,
  },
  previousButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  renderItemContainer: {
    flex: 1,
  },
});

export { styles };
