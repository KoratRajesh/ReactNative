import { StyleSheet, Dimensions } from 'react-native';
import { dimensions, gridSystem, colors } from '@foundation';

const windowWidth = Dimensions.get('window').width;
const indicatorWidth = windowWidth / 4;
const leftGap = windowWidth / 8;

const styles = StyleSheet.create({
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  indicator: {
    backgroundColor: colors.primary.yaleBlue,
    left: leftGap,
    width: indicatorWidth,
  },
  label: {
    color: colors.typography.onyx,
  },
  selectedLabel: {
    color: colors.primary.yaleBlue,
  },
  slider: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    marginBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  tab: {
    backgroundColor: colors.background.arcticBlue,
    borderBottomColor: colors.divider.dividerBlueDiv,
    borderBottomWidth: 1.2,
    elevation: 0,
    marginBottom: 2,
    shadowOpacity: 0,
  },
  tabbarWrapper: {
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
