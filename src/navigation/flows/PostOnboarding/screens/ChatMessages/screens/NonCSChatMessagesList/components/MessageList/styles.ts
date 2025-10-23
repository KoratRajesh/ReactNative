import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingBottom: 0,
    paddingTop: dimensions[3],
  },
  readReceiptIcon: {
    aspectRatio: 1,
    height: 19,
    left: 0.5,
    position: 'absolute',
    top: 0.5,
  },
  readReceiptNudgeView: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: 2,
    height: dimensions[5],
    marginRight: 12,
    marginTop: -4,
    paddingLeft: 24,
    paddingRight: 4,
  },
  spinnerWrapper: { marginVertical: dimensions[1] },
});

export default styles;
