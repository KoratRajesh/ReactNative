import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Platform, StyleSheet } from 'react-native';
const headerColor = '#A1D4F5';
const BG_COLOR = '#C8E6F9';
const borderColor = '#6ABCF4';
const chipColor = '#BBE0F8';

const styles = StyleSheet.create({
  chip: {
    backgroundColor: chipColor,
    borderRadius: dimensions[5],
    height: dimensions[5],
    position: 'absolute',
    top: -dimensions[2],
    width: dimensions[2],
    zIndex: 3,
  },
  container: {
    backgroundColor: BG_COLOR,
    borderRadius: dimensions[3],
    elevation: 5,
    flexDirection: 'column',
    maxWidth: dimensions[36],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(12),
      android: colors.black + convertBase100ToHex(50),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  contentWrapper: {
    flexDirection: 'column',
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[3],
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
    backgroundColor: headerColor,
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
  text: { color: colors.onyx },
  year: {
    textAlign: 'center',
  },
});
export { styles };
