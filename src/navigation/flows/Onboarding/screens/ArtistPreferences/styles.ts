import { colors, dimensions, gridSystem, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const DIVIDER_COLOR = '#A7CFEB';

const styles = StyleSheet.create({
  buttonWrapper: {
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  divider: {
    backgroundColor: DIVIDER_COLOR,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: { color: colors.steelBlue, height: 21, marginTop: 3 },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  extraMetaText: {
    color: colors.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  spotifyContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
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
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
