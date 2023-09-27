import { colors, dimensions, gridSystem, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const DIVIDER_COLOR = '#A7CFEB';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: DIVIDER_COLOR,
    flex: 1,
    height: stroke['md'],
  },
  dividerOR: { color: colors.steelBlue, height: 21, marginTop: 3 },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  extraMetaText: {
    color: colors.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  suggestionBody: {
    backgroundColor: colors.blueL3,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    flexDirection: 'column',
    gap: dimensions[4],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  suggestionHeader: { alignSelf: 'center', flex: 1 },
  suggestionTopBar: {
    backgroundColor: colors.blueL5,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  suggestionWrapper: {
    flexDirection: 'column',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
