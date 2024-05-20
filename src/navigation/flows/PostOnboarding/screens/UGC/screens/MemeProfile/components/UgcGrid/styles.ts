import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const windowWidth = Dimensions.get('window').width;

const indicatorWidth = windowWidth / 2 - 20 * 2;
const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    height: 24,
    width: 2,
  },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  indicator: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    left: 20,
    width: indicatorWidth,
  },
  label: { color: colors._newColors.primary.yaleBlue },
  labelWrapper: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  newLabel: {
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderRadius: 20,
    height: 12,
    paddingHorizontal: 3,
  },
  tab: {
    backgroundColor: colors._newColors.background.arcticBlue,
    borderBottomColor: colors._newColors.divider.dividerBlueDiv,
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
