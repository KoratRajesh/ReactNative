import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';

// type Props = {
// onTapClose: () => void;
// };

const MoviesShowsField = () => {
  //   const { data: religiousBelief = '' } = useUserDetailsQuery({
  //     select: (data) => data.religiousBelief,
  //   });

  return (
    <View style={styles.wrap}>
      <FieldHeader field="moviesShows" />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default MoviesShowsField;
