import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  innerHeader: {
    gap: dimensions[5],
  },
  logo: {
    alignSelf: 'center',
    aspectRatio: 1,
    width: dimensions[13],
  },
  searchContainer: {
    backgroundColor: colors.common.white + convertBase100ToHex(16),
    borderColor: colors.others.queenBlue,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    padding: dimensions[3],
  },
  searchText: {
    color: colors.typography.blueDisabled,
  },
  searchbar: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: dimensions[9],
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
    gap: dimensions[3],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
// 🐞 💃🏻 💰 🤷🏻‍♀️ 🤪 👩🏻‍💼
