import { useRef, useState } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import BottomSheetContent from './BottomSheetContent';
import BottomSheet from '../../BottomSheet';
import EditableLabelText from '../../EditableLabelText';

const SchoolField = () => {
  /**
   * TODO: Evaluate whether this state is needed since data when saved (mutated) will be
   * saved in the query cache at the same instance of time.
   */
  const [schoolName, setSchoolName] = useState('BITS Pilani');
  const updateSchool = (school: string) => {
    setSchoolName(school);

    // TODO: Add logic for updating gender data on backend.
  };

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openSchoolBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <EditableLabelText
        label="I go to school at"
        value={schoolName}
        onEdit={openSchoolBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="schoolSheet">
        <BottomSheetContent onSave={updateSchool} />
      </BottomSheet>
    </>
  );
};

export default SchoolField;
