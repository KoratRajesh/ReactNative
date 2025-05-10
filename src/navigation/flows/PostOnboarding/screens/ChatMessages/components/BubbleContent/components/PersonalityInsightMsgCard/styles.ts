import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    borderRadius: borderRadii.sm,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
    zIndex: 1,
  },
  graphics: {
    height: dimensions[16],
  },
  infoWrap: {
    gap: dimensions[2],
  },
  motherDayTagText: { color: colors.typography.tDisabled },
  motherDayTagWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(42),
    borderRadius: borderRadii.full,
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  wrapper: {
    borderRadius: borderRadii.sm,
    flexGrow: 1,
    height: dimensions[64],
    justifyContent: 'center',
  },
});

export default styles;
