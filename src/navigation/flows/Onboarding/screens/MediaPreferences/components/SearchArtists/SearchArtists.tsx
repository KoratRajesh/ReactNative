import { Show } from '@components';
import { View } from 'react-native';
import BottomSheetSearch from '../BottomSheetSearch';
import { useReducer } from 'react';
import { interestReducer } from '../../../../utils';
import { UnregisteredArtist } from '@types';
import type { Props } from './types';
// import ItemRow from '../ItemRow';

const stateInitializer = (sourceData: Map<string, UnregisteredArtist>) => {
  return { items: new Map(sourceData) };
};

const SearchArtists = ({ initialItems, maxItemsCount, onSave }: Props) => {
  const [{ items: musicItems }, dispatch] = useReducer(
    (state, payload) => interestReducer<UnregisteredArtist>(state, payload),
    initialItems,
    stateInitializer
  );

  const saveData = () => {
    onSave(musicItems);
  };
  console.log(musicItems.size);

  const isListNonEmpty = musicItems.size > 0;
  const addArtist = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'ADD' });
  };

  const removeArtist = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'REMOVE' });
  };

  const hasListReachedLimit = musicItems.size === maxItemsCount;
  const limitReachedMessage = `"Top ${maxItemsCount}" artists added to your profile`;

  console.log(removeArtist, limitReachedMessage, isListNonEmpty, saveData);
  return (
    <View>
      <Show when={!hasListReachedLimit}>
        <BottomSheetSearch selectedItems={musicItems} onAdd={addArtist} />
      </Show>
    </View>
  );
};

export default SearchArtists;
