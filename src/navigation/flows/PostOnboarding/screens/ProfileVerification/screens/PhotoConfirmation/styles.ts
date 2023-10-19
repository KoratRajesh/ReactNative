import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const CARD_COLOR = '#C8E5F9';
const styles = StyleSheet.create({
  bulletItem: {
    color: colors.onyxBlue,
    marginTop: dimensions[2],
  },
  header: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -7,
    top: 2,
    width: dimensions[14],
  },
  instructionWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
    padding: dimensions[4],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[4],
    padding: dimensions[5],
  },
});

export default styles;
