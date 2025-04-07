import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addToProfileWrap: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.sm,
    gap: 16,
    padding: 16,
  },
  infoIcon: {
    padding: dimensions[1],
    position: 'absolute',
    right: dimensions[2],
    top: dimensions[2],
    transform: [{ scaleY: -1 }],
  },
  memeImage: {
    aspectRatio: 1,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths.thin,
    height: dimensions[20],
  },
});

export default styles;
