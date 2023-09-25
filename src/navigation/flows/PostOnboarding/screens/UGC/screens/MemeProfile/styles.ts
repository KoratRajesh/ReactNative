import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[3],
    gap: dimensions[4],
    marginBottom: 28,
    marginHorizontal: gridSystem.nestedGrid.horizontalPadding,
    padding: dimensions[4],
  },
  dodge: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  floatingButton: {
    bottom: dimensions[7],
    position: 'absolute',
    right: dimensions[5],
  },
  floatingButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  innerWrapper: {
    flex: 1,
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
