import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { MARGIN, SIZE } from './Config';

const styles = StyleSheet.create({
  container: {
    height: SIZE,
    width: SIZE,
  },
});
interface TileProps {
  id: string;
  uri: string;
  onLongPress: () => void;
}

const Tile = ({ uri, id }: TileProps) => {
  const index = parseInt(id.split('-')[1]);
  console.log('Tile', index);
  return (
    <View pointerEvents="none" style={styles.container}>
      <FastImage
        source={{ uri }}
        style={{
          flex: 1,
          margin: MARGIN,
          borderRadius: 20,
        }}
      />
    </View>
  );
};

export default Tile;
