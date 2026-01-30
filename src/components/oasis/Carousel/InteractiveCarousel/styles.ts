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
  fullWrap: StyleSheet.absoluteFillObject,
  likeThumbIconWrap: {
    bottom: 10,
    position: 'absolute',
    right: 10,
    zIndex: 3,
  },
  renderItemContainer: {
    flex: 1,
  },
});

export { styles };
