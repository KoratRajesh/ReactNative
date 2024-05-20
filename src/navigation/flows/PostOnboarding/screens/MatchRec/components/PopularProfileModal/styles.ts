import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.75,
  },
  flashIcon: { height: 24, width: 20 },
  gradient: {
    alignItems: 'center',
    backgroundColor: colors.red,
    borderColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    borderWidth: 2,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  iconWrapper: { bottom: -2, position: 'absolute', right: 5, zIndex: 2 },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 108,
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  section: { gap: 12 },
  text: { textAlign: 'center' },
  textButton: { alignSelf: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
