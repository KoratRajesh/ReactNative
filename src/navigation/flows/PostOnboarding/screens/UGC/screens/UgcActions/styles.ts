import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const windowWidth = Dimensions.get('window').width;
const TAB_BG = '#C7E5F9';

const indicatorWidth = windowWidth / 2 - 20 * 2;

const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors._newColors.primary.yaleBlue,
    borderBottomWidth: 3,
  },
  indicator: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    left: 20,
    width: indicatorWidth,
  },
  label: { color: colors._newColors.primary.yaleBlue },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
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
  wrapper: {
    flex: 1,
  },
});

export default styles;
