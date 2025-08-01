import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  closeButton: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: 8,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  image: { flex: 1 },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
