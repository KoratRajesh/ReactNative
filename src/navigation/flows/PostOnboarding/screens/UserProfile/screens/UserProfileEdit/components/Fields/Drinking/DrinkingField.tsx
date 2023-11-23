import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';

const DrinkingField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  return (
    <>
      <BasicDetailsTile
        field={'Drinking'}
        value={''}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet
          field="Drinking"
          onPress={(label) => console.log('popp', label)}
        />
      </BottomSheet>
    </>
  );
};

export default DrinkingField;
