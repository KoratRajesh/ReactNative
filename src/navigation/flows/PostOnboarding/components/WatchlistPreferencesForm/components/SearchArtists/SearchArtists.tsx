import BottomSheetSearch from '../BottomSheetSearch';
import type { Props } from './types';

const SearchArtists = ({
  initialItems: musicItems,
  maxItemsCount,
  onAdd,
  onRemove,
}: Props) => {
  return (
    <BottomSheetSearch
      maxItemsCount={maxItemsCount}
      selectedItems={musicItems}
      onAdd={onAdd}
      onRemove={onRemove}
    />
  );
};

export default SearchArtists;
