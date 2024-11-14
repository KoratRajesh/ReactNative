import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  booLogo: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[11],
  },
  closeTicketImage: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  closeTicketStatusText: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  openInnerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  openWrapper: {
    backgroundColor: colors.common.white,
    paddingVertical: dimensions[3],
  },

  ticketStatusWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
