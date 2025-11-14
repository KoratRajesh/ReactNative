import { borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  animatedWrapper: {
    justifyContent: 'flex-start',
  },
  complimentButton: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  complimentText: {
    color: colors.primary.yaleBlue,
    height: 18,
    textAlign: 'center',
  },
  complimentView: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  container: {
    height: 18,
    overflow: 'hidden',
  },
  wrapper: {
    borderBottomWidth: borderWidths.normal,
    borderColor: colors.divider.dividerBlueDiv,
    borderLeftWidth: borderWidths.normal,
    borderRightWidth: borderWidths.normal,
    borderTopWidth: 0,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
