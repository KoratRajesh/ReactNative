/* eslint-disable react-native/no-unused-styles */
/* eslint-disable react-native/no-color-literals */
// import Album from './Album';
// import { Album as AlbumModel } from './Model';

// const album: AlbumModel = {
//   name: 'Remote Control',
//   artist: 'Jan Blomqvist',
//   release: 2016,
//   // eslint-disable-next-line global-require
//   cover: {
//     uri: 'https://github.com/wcandillon/can-it-be-done-in-react-native/blob/master/season2/spotify-header/assets/Jan-Blomqvist.jpg?raw=true',
//   },
//   tracks: [
//     { name: 'Stories Over' },
//     { name: 'More', artist: 'Jan Blomqvist, Elena Pitoulis' },
//     { name: 'Empty Floor' },
//     { name: 'Her Great Escape' },
//     { name: 'Dark Noise' },
//     { name: 'Drift', artist: 'Jan Blomqvist, Aparde' },
//     { name: 'Same Mistake' },
//     {
//       name: 'Dancing People Are Never Wrong',
//       artist: 'Jan Blomqvist, The Bianca Story',
//     },
//     { name: 'Back in the Taxi' },
//     { name: 'Ghosttrack' },
//     { name: 'Just OK' },
//     { name: 'The End' },
//   ],
// };

// export default () => {
//   return <Album album={album} />;
// };
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar } from 'react-native';

const MyClass = () => {
  const [data, setData] = useState<
    {
      userId: number;
      id: number;
      title: string;
      body: string;
    }[]
  >();
  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/posts')
      .then((response) => response.json())
      .then((json) => setData(json));
  }, []);

  const headerTop = () => {
    return (
      <View style={styles.headerStyle}>
        <Text style={styles.titleStyle}>POSTS</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={headerTop}
        data={data ?? []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Text>{item.title}</Text>}
        stickyHeaderIndices={[0]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  buttonView: {
    flexDirection: 'row',
  },
  container: {
    alignItems: 'center',
    backgroundColor: 'red',
    flex: 1,
    justifyContent: 'center',
    marginTop: StatusBar.currentHeight,
    paddingTop: 200,
  },
  headerStyle: {
    alignItems: 'center',
    backgroundColor: 'gray',
    flex: 1,
    height: 40,
    justifyContent: 'center',
    width: '100%',
  },
  titleStyle: {
    color: 'white',
  },
});

export default MyClass;
