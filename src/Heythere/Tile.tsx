import { Linking, Pressable, StyleSheet, Image } from 'react-native';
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

const Tile = ({ uri }: TileProps) => {
  return (
    <Pressable style={styles.container} onPress={() => Linking.openURL(uri)}>
      <Image
        resizeMode="contain"
        source={{ uri }}
        style={{ flex: 1, margin: MARGIN, borderRadius: 20 }}
      />
    </Pressable>
  );
};

export default Tile;
