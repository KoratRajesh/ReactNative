import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  booLogo: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[11],
  },
  chip: {
    backgroundColor: colors.semantics.aquaGreenGreen_2,
    borderRadius: 9999,
    paddingBottom: 4,
    paddingHorizontal: 6,
    paddingTop: 2,
  },
  chipWrapper: {
    alignSelf: 'flex-start',
    marginLeft: 'auto',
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
  replyIcon: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    width: '100%',
  },
  ticketStatusWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    height: 64,
    justifyContent: 'center',
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  unreadIndicator: {
    alignContent: 'center',
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.8,
    height: dimensions[3],
    justifyContent: 'center',
    position: 'absolute',
    right: dimensions[0],
    top: -2,
  },
});

export default styles;
