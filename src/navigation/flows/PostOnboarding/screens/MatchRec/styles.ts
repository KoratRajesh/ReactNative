import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  closeButton: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    bottom: 6,
    left: 20,
    padding: 6,
    position: 'absolute',
    zIndex: 10,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  image: StyleSheet.absoluteFillObject,
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  undoButton: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    bottom: 6,
    padding: 6,
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
