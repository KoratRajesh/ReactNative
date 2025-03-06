import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  memeContainer: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thicker,
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: dimensions[16],
    overflow: 'hidden',
  },
  tileCover: { ...StyleSheet.absoluteFillObject },
  topMeme: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
});

export { styles };
