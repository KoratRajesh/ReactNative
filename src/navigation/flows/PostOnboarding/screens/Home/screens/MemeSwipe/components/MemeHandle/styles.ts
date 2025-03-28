import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  IGhandle: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderColor: colors.typography.onyx,
    borderRadius: dimensions[5],
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    gap: 3,
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    overflow: 'hidden',
    paddingRight: dimensions[1],
  },
  creatorAvtar: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.black,
    height: dimensions[6],
    justifyContent: 'center',
    padding: 4,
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
    height: dimensions[6],
  },
  handleName: { color: colors.common.white },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: dimensions[3],
  },
});

export { styles };
