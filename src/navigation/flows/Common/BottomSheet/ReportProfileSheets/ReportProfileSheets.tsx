import { BottomSheet, BottomSheetRef } from '@components';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { L1ReasonSheet, L2ReasonSheet } from './components';
import { ReportSheetRef } from './types';
import { ReportReason } from '@types';

const ReportProfileSheets = forwardRef<ReportSheetRef>((_, ref) => {
  const l1SheetRef = useRef<BottomSheetRef>(null);
  const l2SheetRef = useRef<BottomSheetRef>(null);
  const othersSheetRef = useRef<BottomSheetRef>(null);

  const [selectedL1Reason, setSelectedL1Reason] = useState<ReportReason>();

  // const closeAllSheets = useCallback(() => {
  //   l1SheetRef.current?.dismiss();
  //   l2SheetRef.current?.dismiss();
  //   othersSheetRef.current?.dismiss();
  // }, []);

  const openL1Sheet = useCallback(() => {
    // closeAllSheets();
    l1SheetRef.current?.present();
  }, []);
  // const closeL1Sheet = () => {
  //   l1SheetRef.current?.dismiss();
  // };

  const openL2Sheet = useCallback(() => {
    l2SheetRef.current?.present();
  }, []);
  // const closeL2Sheet = () => {
  //   l2SheetRef.current?.dismiss();
  // };

  // const openOthersSheet = () => {
  //   closeAllSheets();
  //   othersSheetRef.current?.present();
  // };
  // const closeOthersSheet = () => {
  //   othersSheetRef.current?.dismiss();
  // };

  const onPressL1Reason = useCallback(
    (reason: ReportReason) => {
      setSelectedL1Reason(reason);
      if (selectedL1Reason) {
        openL2Sheet();
      }
    },
    [openL2Sheet, selectedL1Reason]
  );
  // const onPressL2Reason = useCallback((reason: L2Reason) => {
  //   console.log(reason);
  //   // openL2Sheet();
  // }, []);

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
        <L1ReasonSheet onPress={onPressL1Reason} />
      </BottomSheet>
      <BottomSheet ref={l2SheetRef}>
        <L2ReasonSheet l1Reason={selectedL1Reason} />
      </BottomSheet>
      <BottomSheet ref={othersSheetRef}>
        <L1ReasonSheet onPress={onPressL1Reason} />
      </BottomSheet>
    </>
  );
});

export default ReportProfileSheets;
