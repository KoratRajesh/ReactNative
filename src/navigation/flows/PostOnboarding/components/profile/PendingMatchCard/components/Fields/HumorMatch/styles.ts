import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arcImage: {
    bottom: 0,
    height: dimensions[5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  backgroundImage: {
    bottom: dimensions[5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bothVibeGradientNormal: {
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
    gap: dimensions[6],
    marginHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
  },
  bothVibeGradientRound: {
    borderRadius: borderRadii.md,
    gap: dimensions[6],
    marginHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
  },
  complimentWrap: { marginHorizontal: 20 },
  vibeCheckLottie: {
    height: dimensions[18.5],
    width: '100%',
  },
  vibeInfoViewAllCorner: {
    borderRadius: borderRadii.md,
  },
  vibeInfoViewTopCorner: {
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
  },
  wrapper: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: dimensions[10],
    width: '100%',
  },
});

export { styles };
