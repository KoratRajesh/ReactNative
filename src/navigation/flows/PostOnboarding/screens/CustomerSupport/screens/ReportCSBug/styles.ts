import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  crossWrapper: {
    position: 'absolute',
    right: -6,
    top: -4,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  image: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  innerWrapper: { gap: dimensions[8] },
  inputContainer: {
    gap: dimensions[3],
  },
  plusWrapper: {
    alignItems: 'center',
    borderColor: colors.divider.dividerBlueDiv,
    borderStyle: 'dashed',
    borderWidth: 1.6,
    justifyContent: 'center',
  },
  screenshotWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    height: 140,
    width: 100,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
