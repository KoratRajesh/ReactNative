import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfo: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  contentContainerStyle: { gap: dimensions[4] },
  gif: { borderRadius: borderRadii.sm, height: dimensions[60] },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  headerText: {
    textAlign: 'center',
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 60 / 72,
    height: dimensions[15],
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  listHeaderComponent: { gap: dimensions[5], marginBottom: dimensions[5] },
  wrapper: {
    flex: 1,
  },
});

export { styles };
