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
    paddingHorizontal: 12,
  },
  premiumLogo: {
    alignSelf: 'center',
    height: 24,
    width: 32,
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: 20,
    height: 150,
    justifyContent: 'center',
    width: 150,
  },
});

export default styles;
