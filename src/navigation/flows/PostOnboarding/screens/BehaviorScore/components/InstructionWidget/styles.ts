import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  arrowContainer: {
    // hitSlop is not a style, it will be passed as a prop
  },
  arrowSvg: {
    height: dimensions[4],
    width: dimensions[4],
  },
  container: {
    position: 'relative',
  },
  heading: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  itemContainer: {
    alignItems: 'center',
    borderStyle: 'solid',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
  },
  itemContent: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  itemDescription: {
    color: colors.background.tidalGreen,
  },
  itemIcon: {
    height: dimensions[4],
    marginRight: dimensions[2],
    width: dimensions[4],
  },
  itemTitle: {
    color: colors.typography.typoWhite,
  },
  linearGradient: {
    borderRadius: dimensions[5],
    marginHorizontal: dimensions[4],
    marginTop: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
  lottieAnimation: {
    alignSelf: 'center',
    height: dimensions[7],
    position: 'absolute',
    top: dimensions[3.5],
    width: dimensions[7],
    zIndex: 1,
  },
});

export default styles;
