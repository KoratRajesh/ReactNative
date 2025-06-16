import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chipWrapper: {
    alignSelf: 'center',
    borderRadius: borderRadii.full,
    borderWidth: 2,
    bottom: -20,
    position: 'absolute',
  },
  crossWrapper: {
    backgroundColor: colors.semantics.cinnamonRed,
  },
  guidelineImage: {
    height: dimensions[50],
    width: dimensions[31],
  },
  guidelineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  header: {
    textAlign: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    height: dimensions[6],
    justifyContent: 'center',
    position: 'absolute',
    top: -18,
  },
  tickWrapper: { backgroundColor: colors.semantics.aquaGreen },
  wrapper: {
    borderRadius: borderRadii.md,
    gap: dimensions[9],
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[4],
    width: '100%',
  },
});

export default styles;
