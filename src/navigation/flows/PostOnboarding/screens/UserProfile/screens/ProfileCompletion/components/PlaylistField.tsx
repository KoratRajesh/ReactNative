import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';

// type Props = {
// onTapClose: () => void;
// };

const PlaylistField = () => {
  //   const { data: religiousBelief = '' } = useUserDetailsQuery({
  //     select: (data) => data.religiousBelief,
  //   });

  return (
    <View style={styles.wrap}>
      <FieldHeader field="playlist" />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default PlaylistField;
