import { BottomSheet, BottomSheetRef } from '@components';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { L1ReasonSheet, L2ReasonSheet, OtherReasonSheet } from './components';
import { ReportSheetRef, Props } from './types';
import { ReportReason } from '@types';

const ReportProfileSheets = forwardRef<ReportSheetRef, Props>(
  ({ flow, reportProfile }, ref) => {
    const l1SheetRef = useRef<BottomSheetRef>(null);
    const l2SheetRef = useRef<BottomSheetRef>(null);
    const othersSheetRef = useRef<BottomSheetRef>(null);

    const [selectedL1Reason, setSelectedL1Reason] = useState<ReportReason>();

    const closeAllSheets = useCallback(() => {
      l1SheetRef.current?.dismiss();
      l2SheetRef.current?.dismiss();
      othersSheetRef.current?.dismiss();
    }, []);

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
    const closeL2Sheet = () => {
      l2SheetRef.current?.dismiss();
    };

    const openOthersSheet = () => {
      othersSheetRef.current?.present();
    };

    const closeOthersSheet = () => {
      othersSheetRef.current?.dismiss();
    };

    const onPressL1Reason = useCallback(
      (reason: ReportReason) => {
        setSelectedL1Reason(reason);
        openL2Sheet();
      },
      [openL2Sheet]
    );

    useImperativeHandle(
      ref,
      () => ({
        openL1Sheet,
        dismissAll: closeAllSheets,
      }),
      [closeAllSheets, openL1Sheet]
    );
    return (
      <>
        <BottomSheet ref={l1SheetRef}>
          <L1ReasonSheet onPress={onPressL1Reason} />
        </BottomSheet>
        <BottomSheet ref={l2SheetRef}>
          <L2ReasonSheet
            flow={flow}
            l1Reason={selectedL1Reason}
            openOtherSheet={openOthersSheet}
            onPressBack={closeL2Sheet}
            onPressReport={(reason) => {
              reportProfile(reason);
              closeL2Sheet();
            }}
          />
        </BottomSheet>
        <BottomSheet ref={othersSheetRef}>
          <OtherReasonSheet
            onPressBack={closeOthersSheet}
            onPressSubmit={(reason) => {
              reportProfile(reason);
              closeOthersSheet();
            }}
          />
        </BottomSheet>
      </>
    );
  }
);

export default ReportProfileSheets;
