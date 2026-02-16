import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    backgroundColor: colors.common.black,
    opacity: 0.85,
    ...StyleSheet.absoluteFillObject,
  },
  captionText: {
    color: colors.monoVariants.chillGrey_3,
    paddingBottom: 28,
  },
  captionView: {
    backgroundColor: colors.common.black,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
    padding: dimensions[3],
    width: Dimensions.get('window').width - 40,
  },
  image: { width: '100%' },
  wrapper: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
