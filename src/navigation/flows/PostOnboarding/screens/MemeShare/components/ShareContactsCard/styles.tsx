import { Platform, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  infoWrapper: {
    alignContent: 'space-around',
    flexDirection: 'row',
    flex: 1,
    marginBottom: dimensions[4],
  },
  inviteImage: {
    height: dimensions[15],
    marginLeft: dimensions[5],
    marginRight: dimensions[0],
    width: dimensions[15],
  },
  shadowProp: {
    elevation: Platform.OS === 'android' ? 5 : 0,
    shadowColor: colors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  textWrapper: {
    marginLeft: dimensions[5],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.md,
    marginBottom: dimensions[18],
    marginHorizontal: dimensions[5],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[5],
  },
});

export default styles;
