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
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: {
    color: colors._newColors.typography.onyx,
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
    color: colors._newColors.typography.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
