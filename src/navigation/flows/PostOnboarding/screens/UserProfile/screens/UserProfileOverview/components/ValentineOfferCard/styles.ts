import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  crossIconWrapper: {
    padding: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  innerWrapper: {
    gap: 12,
    paddingBottom: 16,
    paddingHorizontal: 12,
    paddingTop: 20,
  },
  premiumLogo: {
    alignSelf: 'center',
    height: 18,
    width: 32,
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    aspectRatio: 1,
    borderRadius: 20,
    width: 175,
  },
});

export default styles;
