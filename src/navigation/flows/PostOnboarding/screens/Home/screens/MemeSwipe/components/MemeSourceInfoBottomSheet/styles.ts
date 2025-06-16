import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  socialMediaIcon: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[10],
  },
  sourceInfo: { color: colors.typography.onyx, textAlign: 'center' },
  sourceName: { color: colors.typography.vampireBlack, textAlign: 'center' },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
