import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossButton: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.full,
    padding: dimensions[1],
    position: 'absolute',
    right: -dimensions[2],
    top: -dimensions[2],
  },

  memeContainer: {
    flexDirection: 'column',
    gap: dimensions[2],
    marginVertical: dimensions[2],
    paddingHorizontal: dimensions[16],
  },
  topMeme: {
    aspectRatio: 1 / 1,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thicker,
    justifyContent: 'center',
    width: '100%',
  },
});

export { styles };
