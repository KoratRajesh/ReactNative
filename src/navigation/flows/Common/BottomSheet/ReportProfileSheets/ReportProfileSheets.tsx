import { BottomSheet, BottomSheetRef } from '@components';
import { L1ReasonSheet, L2ReasonSheet, OtherReasonSheet } from './components';
import { Props, ReportSheetRef } from './types';
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ReportReason } from '@types';
import { useFetchReportReasons } from '@hooks';

const ReportProfileSheets = forwardRef<ReportSheetRef, Props>(
  ({ flow, reportProfile, onPressUnmatch }, ref) => {
    const { data } = useFetchReportReasons();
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
      l1SheetRef.current?.present();
    }, []);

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

    const setL1ReasonFromTitle = useCallback(
      (title) => {
        const l1Reason = data?.find((reason) => reason.title === title);

        if (!l1Reason) return;
        onPressL1Reason(l1Reason);
      },
      [data, onPressL1Reason]
    );

    useImperativeHandle(
      ref,
      () => ({
        openL1Sheet,
        dismissAll: closeAllSheets,
        setL1ReasonFromTitle,
      }),
      [closeAllSheets, openL1Sheet, setL1ReasonFromTitle]
    );
    const snapPoints = useMemo(() => {
      if (!selectedL1Reason) return undefined;
      if (selectedL1Reason.l2Reasons.length <= 7) return undefined;
      return ['70%'];
    }, [selectedL1Reason]);

    return (
      <>
        <BottomSheet ref={l1SheetRef}>
          <L1ReasonSheet flow={flow} onPress={onPressL1Reason} />
        </BottomSheet>
        <BottomSheet ref={l2SheetRef} snapPoints={snapPoints}>
          <L2ReasonSheet
            flow={flow}
            l1Reason={selectedL1Reason}
            openOtherSheet={openOthersSheet}
            onPressBack={closeL2Sheet}
            onPressReport={(reason, isReport) => {
              reportProfile({
                l1Reason: selectedL1Reason?.title ?? '',
                l2Reason: reason,
                isReport,
              });
              closeL2Sheet();
            }}
            onPressUnmatch={() => {
              closeAllSheets();
              onPressUnmatch?.();
            }}
          />
        </BottomSheet>
        <BottomSheet ref={othersSheetRef}>
          <OtherReasonSheet
            flow={flow}
            onPressBack={closeOthersSheet}
            onPressSubmit={(reason) => {
              reportProfile({
                l1Reason: selectedL1Reason?.title ?? '',
                otherReason: reason,
                l2Reason: 'Other',
              });
              closeOthersSheet();
            }}
          />
        </BottomSheet>
      </>
    );
  }
);

export default React.memo(ReportProfileSheets);
