import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: { width: '100%' },
  iconWrap: { aspectRatio: 1, width: dimensions[15] },
  infoWrap: { alignItems: 'center', gap: dimensions[3] },
  subTitle: { color: colors.typography.onyx, textAlign: 'center' },
  title: { color: colors.typography.vampireBlack },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
