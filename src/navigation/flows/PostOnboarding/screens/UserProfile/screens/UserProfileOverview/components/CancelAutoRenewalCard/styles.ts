import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonContainer: {
    borderTopColor: colors.divider.dividerWhiteDiv,
    borderTopWidth: 1.2,
    height: dimensions[11],
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  content: { flexDirection: 'row', gap: dimensions[3], padding: dimensions[3] },
  image: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  text: {
    color: colors.typography.onyx,
    flex: 1,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    flex: 1,
  },
});

export { styles };
