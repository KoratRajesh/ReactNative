import { colors, dimensions, gridSystem, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: {
    color: colors.primary.yaleBlue,
    height: 21,
    marginTop: 3,
  },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  extraMetaText: {
    color: colors.typography.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  leftIcon: { opacity: 0 },
  spotifyContainer: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  spotifyIcon: { height: 24, width: 24 },
  spotifyTitle: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
