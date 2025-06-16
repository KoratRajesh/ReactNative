import { StyleSheet, Dimensions } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const screenWidth = Dimensions.get('screen').width;

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 120,
    overflow: 'hidden',
  },
  infoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: 12,
  },
  warningIcon: {
    aspectRatio: 1,
    bottom: 10,
    height: 20,
    left: (screenWidth - 40) / 2 + 18,
    position: 'absolute',
    zIndex: 2,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
