import BottomSheetSearch from '../BottomSheetSearch';
import type { Props } from './types';

const SearchArtists = ({
  initialItems: musicItems,
  maxItemsCount,
  onAdd,
  onRemove,
  flow,
}: Props) => {
  return (
    <BottomSheetSearch
      flow={flow}
      maxItemsCount={maxItemsCount}
      selectedItems={musicItems}
      onAdd={onAdd}
      onRemove={onRemove}
    />
  );
};

export default SearchArtists;
