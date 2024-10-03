import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { MoreOptionsRef, Props } from './types';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';

import CommunityGuidelinesSheet from '../CommunityGuidelinesSheet';
import CommunityNotificationSheet from '../CommunityNotificationSheet';
import { Keyboard } from 'react-native';
import MoreOptionsModal from '../MoreOptionsModal';

const MoreOptionsSheets = forwardRef<MoreOptionsRef, Props>(
  ({ collapseSheet, openEditHandleSheet }, ref) => {
    const bottomModalRef = useRef<BottomModalRef>(null);
    const guidelinesRef = useRef<BottomSheetRef>(null);
    const notificationSheetRef = useRef<BottomSheetRef>(null);

    useImperativeHandle(
      ref,
      () => ({
        presentMoreOptions: () => {
          bottomModalRef.current?.present();
        },
      }),
      []
    );
    const dismissModal = () => {
      bottomModalRef.current?.dismiss();
      Keyboard.dismiss();
    };
    const onPressGroupDetails = useCallback(() => {
      dismissModal();
      setTimeout(() => {
        collapseSheet();
      }, 0);
    }, [collapseSheet]);

    const onPressNotifications = useCallback(() => {
      dismissModal();
      setTimeout(() => {
        notificationSheetRef.current?.present();
      }, 0);
    }, []);

    const onPressEditHandle = useCallback(() => {
      dismissModal();
      setTimeout(() => {
        openEditHandleSheet();
      }, 0);
    }, [openEditHandleSheet]);

    const onPressGuidelines = useCallback(() => {
      dismissModal();
      setTimeout(() => {
        guidelinesRef.current?.present();
      }, 0);
    }, []);

    const moreOptionsModalOptions = useMemo(() => {
      const options = [
        { title: 'Group Details', onPress: onPressGroupDetails },
        { title: 'Edit Handle', onPress: onPressEditHandle },
        { title: 'Manage Notifications', onPress: onPressNotifications },
        { title: 'Community Guidelines', onPress: onPressGuidelines },
      ];
      return options;
    }, [
      onPressEditHandle,
      onPressGroupDetails,
      onPressGuidelines,
      onPressNotifications,
    ]);

    return (
      <>
        <BottomSheet ref={notificationSheetRef}>
          <CommunityNotificationSheet />
        </BottomSheet>
        <BottomSheet ref={guidelinesRef}>
          <CommunityGuidelinesSheet />
        </BottomSheet>
        <BottomModal ref={bottomModalRef}>
          <MoreOptionsModal options={moreOptionsModalOptions} />
        </BottomModal>
      </>
    );
  }
);

export default MoreOptionsSheets;
