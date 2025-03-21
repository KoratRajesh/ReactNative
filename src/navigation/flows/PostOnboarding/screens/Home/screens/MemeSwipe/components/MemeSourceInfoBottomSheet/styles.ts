import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  socialMediaIcon: {
    aspectRatio: 1,
    height: dimensions[10],
  },
  sourceInfo: { color: colors.typography.onyx },
  sourceName: { color: colors.typography.vampireBlack },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
