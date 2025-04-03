import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  IGhandle: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[5],
    flexDirection: 'row',
    gap: 2,
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    overflow: 'hidden',
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5],
  },
  creatorAvtar: {
    alignItems: 'center',
    aspectRatio: 1,
    height: dimensions[5],
    justifyContent: 'center',
    padding: 2,
  },
  creatorFallbackImage: {
    aspectRatio: 1.22,
    height: dimensions[4],
  },
  creatorFallbackView: {
    padding: 2,
  },
  creatorImageFrame: {
    aspectRatio: 1.18,
    height: dimensions[4],
  },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 12,
    position: 'absolute',
  },
  handleImage: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  handleName: { color: colors.common.white },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 13,
  },
});

export { styles };
