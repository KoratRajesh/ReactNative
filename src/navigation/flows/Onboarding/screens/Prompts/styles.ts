import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomText: {
    color: colors.primary.yaleBlue,
    marginBottom: 12,
    textAlign: 'center',
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  card: {
    paddingBottom: dimensions[9],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[6],
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  flatListContent: { paddingBottom: 8 },
  innerWrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  itemSeparator: { height: 16 },
  leftIcon: { opacity: 0 },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
  professionWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
