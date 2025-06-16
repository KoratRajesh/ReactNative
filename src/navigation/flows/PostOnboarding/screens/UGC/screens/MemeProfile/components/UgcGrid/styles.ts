import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const windowWidth = Dimensions.get('window').width;

const indicatorWidth = windowWidth / 2 - dimensions[10] * 2;
const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: 24,
    width: 2,
  },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  indicator: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    left: dimensions[10],
    width: indicatorWidth,
  },
  label: { color: colors.primary.yaleBlue },
  labelWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  newLabel: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: 20,
    height: 12,
    paddingHorizontal: 3,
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
});

export default styles;
