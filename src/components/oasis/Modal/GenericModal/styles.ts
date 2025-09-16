import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  image: {
    borderRadius: borderRadii.full,
    height: 60,
    marginBottom: dimensions[6],
    width: 60,
  },
  primaryButtonContainer: {
    borderRadius: borderRadii.xl,
    overflow: 'hidden',
    width: '95%',
  },
  secondaryText: {
    color: colors.typography.onyx,
  },
  spacer: {
    height: dimensions[1],
  },
  title: {
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: dimensions[5],

    paddingHorizontal: 20,
    paddingVertical: 20,
    width: '100%',
  },
});

export default styles;
