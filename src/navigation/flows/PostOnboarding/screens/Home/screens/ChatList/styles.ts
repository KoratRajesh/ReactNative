import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  cardContentWrapper: {
    flex: 1,
  },
  csButton: {
    bottom: dimensions[4],

    position: 'absolute',
    right: dimensions[4],
  },
  csButtonImage: {
    flex: 1,
    height: dimensions[16],
    resizeMode: 'contain',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  unreadIndicator: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.8,
    height: dimensions[3.5] + 3.6,
    justifyContent: 'center',
    position: 'absolute',
    right: dimensions[0],
    top: -dimensions[2],
    width: dimensions[3.5] + 3.6,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
