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
        style={{ flex: 1, margin: MARGIN, borderRadius: 90 }}
        source={{
          uri: 'https://svs.gsfc.nasa.gov/vis/a030000/a030800/a030877/frames/5760x3240_16x9_01p/BlackMarble_2016_1200m_africa_s_labeled.png',
        }}
      />
    </Pressable>
  );
};

export default Tile;
