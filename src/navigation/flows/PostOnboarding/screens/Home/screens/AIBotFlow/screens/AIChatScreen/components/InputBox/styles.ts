import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    height: stroke['sm'],
    width: '100%',
  },
  giftIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  giftWrapper: {
    alignItems: 'center',
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    padding: dimensions[3],
  },
  imageIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[5],
  },
  imageIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[1],
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
  },
  replyAndDividerWrapper: { gap: dimensions[3] },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  shadowWrapper: {
    elevation: 25,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    backgroundColor: colors.background.white,
    marginBottom: 8,
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: 8,
  },
});

export default styles;
