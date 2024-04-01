import { View } from 'react-native';
import Tile from './Tile';
import SortableList from './SortableList';

const tiles = [
  {
    src: 'https://source.unsplash.com/random?381',
    width: 2,
    height: 5,
    id: 86,
  },
  {
    src: 'https://source.unsplash.com/random?581',
    width: 5,
    height: 2,
    id: 54,
  },
  {
    src: 'https://source.unsplash.com/random?91',
    width: 5,
    height: 4,
    id: 23,
  },
  {
    src: 'https://source.unsplash.com/random?291',
    width: 4,
    height: 3,
    id: 22,
  },
  {
    src: 'https://source.unsplash.com/random?641',
    width: 4,
    height: 4,
    id: 23,
  },
  {
    src: 'https://source.unsplash.com/random?581',
    width: 4,
    height: 4,
    id: 55,
  },
  {
    src: 'https://source.unsplash.com/random?371',
    width: 5,
    height: 3,
    id: 24,
  },
  {
    src: 'https://source.unsplash.com/random?731',
    width: 2,
    height: 3,
    id: 85,
  },
  {
    src: 'https://source.unsplash.com/random?51',
    width: 4,
    height: 3,
    id: 100,
  },
  {
    src: 'https://source.unsplash.com/random?991',
    width: 4,
    height: 5,
    id: 99,
  },
];

const Chrome = () => {
  return (
    <View style={{}}>
      <SortableList
        isEditingEnabled={!false}
        onDragEnd={(positions) =>
          console.log(JSON.stringify(positions, null, 2))
        }
      >
        {[...tiles].map((tile, index) => (
          <Tile
            key={tile.id + '-' + index}
            id={tile.id + '-' + index}
            uri={tile.src}
            onLongPress={() => true}
          />
        ))}
      </SortableList>
    </View>
  );
};

export default Chrome;
