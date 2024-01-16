import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.dividerColor,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: { color: colors.steelBlue, height: 21, marginTop: 3 },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    zIndex: -1,
  },
  extraMetaText: {
    color: colors.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
});

export default styles;
