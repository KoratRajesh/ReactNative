import { Linking, Pressable, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import { MARGIN, SIZE } from './Config';

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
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
      <WebView
        source={{ uri }}
        style={{ flex: 1, margin: MARGIN, borderRadius: 9999 }}
      />
    </Pressable>
  );
};

export default Tile;
