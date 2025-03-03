import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  memeContainer: {
    flexDirection: 'column',
    gap: dimensions[2],
    marginVertical: dimensions[2],
    paddingHorizontal: dimensions[16],
  },
  topMeme: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thicker,
    justifyContent: 'center',
    width: '100%',
  },
});

export { styles };
