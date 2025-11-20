import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
const BG_COLOR = '#FFFFFF80';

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
  insideWrapper: {
    alignItems: 'center',
    borderColor: colors.common.white,
    borderRadius: 20,
    borderWidth: 2,
    flex: 1,
    justifyContent: 'center',
    margin: 4,
    overflow: 'hidden',
  },
  premiumLogo: {
    alignSelf: 'center',
    height: 24,
    width: 32,
  },
  scrim: {
    backgroundColor: colors.common.black,
    opacity: 0.5,
    ...StyleSheet.absoluteFillObject,
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: BG_COLOR,
    borderRadius: 20,
    height: 154,
    width: 154,
  },
});

export default styles;
