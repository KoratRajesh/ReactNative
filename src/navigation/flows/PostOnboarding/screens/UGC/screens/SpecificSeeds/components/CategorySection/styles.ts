import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryImage: { height: dimensions[6], width: dimensions[6] },
  categoryTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.chillGrey1,
    borderBottomColor: colors.dGray,
    borderBottomWidth: 0.8,
    borderTopLeftRadius: dimensions[2],
    borderTopRightRadius: dimensions[2],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  seedsSection: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: dimensions[2],
    borderBottomRightRadius: dimensions[2],
    borderColor: colors.dGray,
    borderWidth: 0.5,
    elevation: 5,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
});

export default styles;
