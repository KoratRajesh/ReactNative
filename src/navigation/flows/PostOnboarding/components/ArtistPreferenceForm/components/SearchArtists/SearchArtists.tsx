import BottomSheetSearch from '../BottomSheetSearch';
import type { Props } from './types';

const SearchArtists = ({
  initialItems: musicItems,
  maxItemsCount,
  onAdd,
  onRemove,
  onScreenPress,
}: Props) => {
  return (
    <BottomSheetSearch
      maxItemsCount={maxItemsCount}
      selectedItems={musicItems}
      onAdd={onAdd}
      onRemove={onRemove}
      onScreenPress={onScreenPress}
    />
  );
};

export default SearchArtists;
