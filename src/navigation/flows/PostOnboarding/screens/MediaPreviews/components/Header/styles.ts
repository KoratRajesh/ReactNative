import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  closeButtonWrap: {
    alignSelf: 'flex-start',
    padding: dimensions[1],
    zIndex: 2,
  },
  headerInside: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  headerView: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  insightsCount: {
    color: colors.divider.dividerBlueDiv,
    position: 'absolute',
    textAlign: 'center',
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;
