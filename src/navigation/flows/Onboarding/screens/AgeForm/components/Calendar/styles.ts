import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const borderColor = '#6ABCF4';

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: dimensions[5],
    height: dimensions[5],
    position: 'absolute',
    top: -dimensions[2],
    width: dimensions[2],
    zIndex: 3,
  },
  container: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    flexDirection: 'column',
    maxWidth: dimensions[36],
  },
  contentWrapper: {
    flexDirection: 'column',
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
    zIndex: 1,
  },
  date: {
    fontSize: dimensions[10.5],
  },
  dateMonth: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  divider: {
    borderColor: borderColor,
    borderStyle: 'dashed',
    borderWidth: 1.2,
  },
  header: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_7,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    height: dimensions[6],
    zIndex: 0,
  },
  leftChip: {
    left: dimensions[8],
  },
  monthView: {
    justifyContent: 'center',
  },
  rightChip: {
    right: dimensions[8],
  },
  text: { color: colors._newColors.typography.onyx },
  year: {
    textAlign: 'center',
  },
});
export { styles };
