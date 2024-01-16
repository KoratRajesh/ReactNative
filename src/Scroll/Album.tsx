import { View, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Album } from './Model';
import Content from './Content';
import Cover from './Cover';
import { colors } from '@foundation';
import { useRef } from 'react';

interface AlbumProps {
  album: Album;
}

export default ({ album }: AlbumProps) => {
  const y = useRef(new Animated.Value(0));
  return (
    <View style={styles.container}>
      <Cover album={album} y={y.current} />
      <Content {...{ y: y.current, album }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    flex: 1,
  },
});
