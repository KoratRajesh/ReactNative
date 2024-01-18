import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulb: {
    bottom: -10,
    height: 52,
    opacity: 0.5,
    position: 'absolute',
    right: -20,
    width: 65,
  },
  guideWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 8,
    justifyContent: 'space-between',
    padding: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii.full,
    height: 40,
  },
  profileTipWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    overflow: 'hidden',
    padding: 12,
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 6,
    flex: 1,
    shadowColor: colors.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.1,
  },
});

export default styles;
