import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';

const ReligionField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  return (
    <>
      <BasicDetailsTile
        field={'Religion'}
        value={''}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="religionSheet">
        <MoreSectionSheet
          field="Religion"
          onPress={(label) => console.log('popp', label)}
        />
      </BottomSheet>
    </>
  );
};

export default ReligionField;
