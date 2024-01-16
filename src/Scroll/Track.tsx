/* eslint-disable react-native/no-color-literals */
import { View, Text, StyleSheet } from 'react-native';
import { Feather as Icon } from '@expo/vector-icons';

import { Track } from './Model';

interface TrackProps {
  track: Track;
  artist: string;
  index: number;
}

export default ({ track, artist, index }: TrackProps) => (
  <View style={styles.row}>
    <View style={styles.cell}>
      <Text style={styles.index}>{index}</Text>
    </View>
    <View style={[styles.cell, { flex: 1 }]}>
      <Text style={styles.name}>{track.name}</Text>
      <Text style={styles.artist}>{track.artist || artist}</Text>
    </View>
    <View style={styles.cell}>
      <Icon color="#b2b3b4" name="more-horizontal" size={24} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  artist: {
    color: '#b2b3b4',
  },
  cell: {
    justifyContent: 'center',
    padding: 16,
  },
  index: {
    color: '#b2b3b4',
  },
  name: {
    color: 'white',
  },
  row: {
    backgroundColor: 'black',
    flexDirection: 'row',
  },
});
