import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backButton: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 1.2,
    height: 32,
    justifyContent: 'center',
    padding: 8,
    width: 32,
  },
  description: { color: colors.common.white, textAlign: 'center' },
  header: {
    paddingHorizontal: dimensions[5],
  },
  largeHeader: {
    alignItems: 'center',
    gap: dimensions[4],
  },
  logo: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[8],
  },
  menu: {
    marginLeft: 'auto',
    // padding: 4,
    transform: [{ rotate: '90deg' }],
  },
  smallHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
  },
  smallTitleContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  textHeader: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  title: { color: colors.primary.blueShadesBlue_6 },
});

export default styles;
