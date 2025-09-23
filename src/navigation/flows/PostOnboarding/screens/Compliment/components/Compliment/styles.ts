import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const ITEM_WIDTH = Dimensions.get('screen').width - (dimensions[8] + 3.2);

const styles = StyleSheet.create({
  buttonsWrap: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  defaultInputWrap: {
    flexDirection: 'row',
  },
  divider: {
    alignSelf: 'center',
    backgroundColor: colors.divider.dividerBlueDiv,
    height: dimensions[4],
    width: 1.6,
  },
  dummyInput: {
    ...textVariants.b1,
    flex: 1,
  },
  iconView: { alignSelf: 'center' },
  image: { aspectRatio: 1, borderRadius: dimensions[1] },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  input: {
    ...textVariants.b1,
    alignSelf: 'stretch',
    flex: 1,
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  normalInput: {
    ...textVariants.b1,
    flex: 1,
  },
  remainingCount: {
    color: colors.typography.blueDisabled_2,
    position: 'absolute',
    right: dimensions[3],
    textAlign: 'center',
    top: dimensions[2],
    width: 24,
  },
  shimmerLottie: {
    height: 52,
    width: '100%',
  },
  text: { color: colors.typography.onyx, flex: 1 },
  textInputWrapper: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    width: ITEM_WIDTH,
  },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thick,
    gap: dimensions[2],
    marginHorizontal: dimensions[2],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[1],
  },
});

export default styles;
