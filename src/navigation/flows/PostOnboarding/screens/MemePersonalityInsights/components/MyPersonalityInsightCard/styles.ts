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
    borderRadius: borderRadii.md,
    gap: dimensions[1],
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    zIndex: 1,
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
    borderRadius: borderRadii.md,
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default styles;
