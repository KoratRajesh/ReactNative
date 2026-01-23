import { StyleSheet } from 'react-native';
import { borderRadii, colors } from '@foundation';

const styles = StyleSheet.create({
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },
  sliderLabel: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_4,
    borderRadius: 20,
    bottom: 0,
    justifyContent: 'center',
    minHeight: 24,
    minWidth: 24,
    paddingHorizontal: 4.5,
    paddingVertical: 2.5,
    position: 'absolute',
  },
  sliderLabelText: {
    alignItems: 'center',
    color: colors.common.white,
    fontSize: 12,
    fontStyle: 'normal',
    textAlign: 'center',
  },
});

export default styles;
