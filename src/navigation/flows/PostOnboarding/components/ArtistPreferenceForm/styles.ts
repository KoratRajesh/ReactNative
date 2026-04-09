import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: {
    color: colors.typography.onyx,
    height: 21,
    marginTop: 3,
  },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    zIndex: -1,
  },
  extraMetaText: {
    color: colors.typography.typoSecondary,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  titleText: {
    color: colors.typography.vampireBlack,
  },
});

export default styles;
