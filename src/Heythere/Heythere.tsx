import SortableList from './SortableList';
import { ReactElement } from 'react';

const Heythere = ({ children }: { children: ReactElement[] }) => {
  return (
    <SortableList
      onDragEnd={(positions) => console.log(JSON.stringify(positions, null, 2))}
    >
      {children}
    </SortableList>
  );
};

export default Heythere;
