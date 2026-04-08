import { colors, dimensions, gridSystem, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: 0,
    left: 0,
    paddingHorizontal: 20,
    position: 'absolute',
    right: 0,
  },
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
    gap: 12,
    zIndex: -12,
  },
  extraMetaText: {
    color: colors.typography.typoSecondary,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  titleText: {
    color: colors.typography.vampireBlack,
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
