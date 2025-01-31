import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bodyView: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    gap: dimensions[5],
    padding: dimensions[4],
  },
  buttonWrap: {
    gap: dimensions[4],
  },
  header: {
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  headingText: { color: colors.typography.vampireBlack },
  rowWrapper: { flexDirection: 'row', justifyContent: 'space-between' },
  sheetWrapper: {
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  subtitleText: { color: colors.typography.onyx },
  textWrapper: { flexDirection: 'column', gap: 6 },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
