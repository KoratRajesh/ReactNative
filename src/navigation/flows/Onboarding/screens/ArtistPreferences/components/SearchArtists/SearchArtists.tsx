import { Show } from '@components';
import BottomSheetSearch from '../BottomSheetSearch';
import type { Props } from './types';
import ItemRow from '../ItemRow';

const SearchArtists = ({
  initialItems: musicItems,
  maxItemsCount,
  onAdd,
  onRemove,
}: Props) => {
  const hasListReachedLimit = musicItems.size === maxItemsCount;
  // const limitReachedMessage = `"Top ${maxItemsCount}" artists added to your profile`;

  return (
    <>
      <Show when={!hasListReachedLimit}>
        <BottomSheetSearch selectedItems={musicItems} onAdd={onAdd} />
      </Show>
      <ItemRow
        items={musicItems}
        maxItemsCount={maxItemsCount}
        onRemove={onRemove}
      />
    </>
  );
};

export default SearchArtists;
