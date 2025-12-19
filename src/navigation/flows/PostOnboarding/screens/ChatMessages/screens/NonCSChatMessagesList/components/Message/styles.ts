import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
const { height } = Dimensions.get('screen');

const styles = StyleSheet.create({
  csQueryInitiationWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    paddingVertical: 12,
  },
  matchUserActionWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    right: 10,
  },
  otherUserWrapper: { alignSelf: 'flex-start' },
  povWrap: {
    height: height * 0.65,
    justifyContent: 'center',
  },
  rematchInfo: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.xs,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[3],
    padding: dimensions[2],
  },
  selfWrapper: { alignSelf: 'flex-end' },
  wrapper: { marginTop: 0 },
});

export default styles;
