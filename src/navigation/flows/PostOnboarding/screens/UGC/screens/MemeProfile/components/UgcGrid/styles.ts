import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const windowWidth = Dimensions.get('window').width;
const TAB_BG = '#C7E5F9';

const indicatorWidth = windowWidth / 2 - 20 * 2;
const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors.steelBlue,
    borderBottomWidth: 3,
  },
  //   divider: { backgroundColor: colors.dividerColor, height: 24, width: 2 },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  indicator: {
    backgroundColor: colors.blueTypo,
    left: 20,
    width: indicatorWidth,
  },
  label: { color: colors.blueTypo },
  tab: {
    backgroundColor: TAB_BG,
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
