import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';

const SmokingField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  return (
    <>
      <BasicDetailsTile
        field={'Smoking'}
        value={''}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="smokingSheet">
        <MoreSectionSheet
          field="Smoke"
          onPress={(label) => console.log('popp', label)}
        />
      </BottomSheet>
    </>
  );
};

export default SmokingField;
