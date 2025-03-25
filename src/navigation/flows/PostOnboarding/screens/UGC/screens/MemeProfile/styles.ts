import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    marginBottom: dimensions[2],
    marginHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  creatorHandleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  dodge: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  flashIcon: { height: 16, width: 12 },
  floatingButton: {
    bottom: dimensions[7],
    position: 'absolute',
    right: dimensions[5],
  },
  floatingButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 16,
  },
  header: {
    backgroundColor: colors.background.arcticBlue,
    zIndex: 10,
  },
  info: {
    color: colors.typography.vampireBlack,
  },
  innerWrapper: {
    flex: 1,
  },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  metrics: { gap: dimensions[2] },
  recentHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
  },
});

export { styles };
