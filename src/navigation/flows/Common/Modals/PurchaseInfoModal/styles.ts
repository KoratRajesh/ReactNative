import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  activeUntilText: {
    color: colors.greenShades.gShadesGreen_3,
  },
  activeUntilWrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    paddingHorizontal: dimensions[2],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  bgGradient: StyleSheet.absoluteFillObject,
  buttonWrapper: {
    width: '100%',
  },
  carouselItem: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    height: 64,
    justifyContent: 'center',
    marginTop: 12,
    overflow: 'hidden',
    width: '100%',
  },
  headerIcon: {
    height: '90%',
    top: 4,
    width: '100%',
  },
  headerText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  itemInfoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    width: '100%',
  },
  manageSubscription: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
    paddingVertical: dimensions[2],
    width: '100%',
  },
  modalWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  textButton: {
    alignContent: 'center',
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
