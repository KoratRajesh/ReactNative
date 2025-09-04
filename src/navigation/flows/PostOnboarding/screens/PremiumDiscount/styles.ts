import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    gap: dimensions[8],
  },
  bulb: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  bulbWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[2],
    padding: dimensions[1],
  },
  chip: { alignSelf: 'center', position: 'absolute', top: -dimensions[3] },
  crownIcon: { aspectRatio: 1, height: dimensions[12] },
  imageWrapper: { alignSelf: 'center', marginTop: dimensions[2] },
  infoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[5],
    paddingVertical: dimensions[5],
  },
  offDetails: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  offImage: { ...StyleSheet.absoluteFillObject, borderRadius: dimensions[3] },
  priceTitle: {
    paddingHorizontal: dimensions[5],
  },
  priceWrapper: {
    gap: dimensions[3],
  },
  text: { textAlign: 'center' },
  title: { alignSelf: 'center' },
  topWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
