import { BottomSheet, BottomSheetRef } from '@components';
import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { L1ReasonSheet } from './components';
import { ReportSheetRef } from './types';

const ReportProfileSheets = forwardRef<ReportSheetRef>((_, ref) => {
  const l1SheetRef = useRef<BottomSheetRef>(null);
  const l2SheetRef = useRef<BottomSheetRef>(null);
  const othersSheetRef = useRef<BottomSheetRef>(null);

  //   const closeAllSheets = useCallback(() => {
  //     l1SheetRef.current?.dismiss();
  //     l2SheetRef.current?.dismiss();
  //     othersSheetRef.current?.dismiss();
  //   }, []);

  const openL1Sheet = useCallback(() => {
    // closeAllSheets();
    l1SheetRef.current?.present();
  }, []);

  //   const closeL1Sheet = () => {
  //     l1SheetRef.current?.dismiss();
  //   };
  //   const openL2Sheet = () => {
  //     closeAllSheets();
  //     l2SheetRef.current?.present();
  //   };

  //   const closeL2Sheet = () => {
  //     l2SheetRef.current?.dismiss();
  //   };

  //   const openOthersSheet = () => {
  //     closeAllSheets();
  //     othersSheetRef.current?.present();
  //   };
  //   const closeOthersSheet = () => {
  //     othersSheetRef.current?.dismiss();
  //   };

  useImperativeHandle(
    ref,
    () => ({
      openL1Sheet,
    }),
    [openL1Sheet]
  );
  return (
    <>
      <BottomSheet ref={l1SheetRef}>
        <L1ReasonSheet />
      </BottomSheet>
      <BottomSheet ref={l2SheetRef}>
        <L1ReasonSheet />
      </BottomSheet>
      <BottomSheet ref={othersSheetRef}>
        <L1ReasonSheet />
      </BottomSheet>
    </>
  );
});

export default ReportProfileSheets;
