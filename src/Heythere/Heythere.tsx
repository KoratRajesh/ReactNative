import { MARGIN } from './Config';
import SortableList from './SortableList';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReactElement } from 'react';

const black = '#fc8272';

const Heythere = ({ children }: { children: ReactElement[] }) => {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: black, paddingHorizontal: MARGIN }}
    >
      <SortableList
        editing
        onDragEnd={(positions) =>
          console.log(JSON.stringify(positions, null, 2))
        }
      >
        {children}
      </SortableList>
    </SafeAreaView>
  );
};

export default Heythere;
