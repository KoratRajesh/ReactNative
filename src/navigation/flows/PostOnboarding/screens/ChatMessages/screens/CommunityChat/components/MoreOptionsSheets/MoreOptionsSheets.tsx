import * as Haptics from 'expo-haptics';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { Keyboard, Platform } from 'react-native';
import { MoreOptionsRef, Props } from './types';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {
  useAuth,
  useFetchInitData,
  useIosNotificationChannelQuery,
} from '@hooks';

import CommunityGuidelinesSheet from '../CommunityGuidelinesSheet';
import { CommunityNotificationSheet } from '../CommunityNotificationSheet';
import MoreOptionsModal from '../MoreOptionsModal';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';

const MoreOptionsSheets = forwardRef<MoreOptionsRef, Props>(
  ({ presentDetailsSheet, openEditHandleSheet }, ref) => {
    const bottomModalRef = useRef<BottomModalRef>(null);
    const guidelinesRef = useRef<BottomSheetRef>(null);
    const { data: iosChannels } = useIosNotificationChannelQuery({});

    const notificationSheetRef = useRef<BottomSheetRef>(null);
    const { data: userAppConfig } = useFetchInitData({
      select: (data) => data.userAppConfig,
    });

    const authToken = useAuth((auth) => auth.token);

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
        presentDetailsSheet();
      }, 0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, [presentDetailsSheet]);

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
      const hasTextedBefore = userAppConfig?.communityMessageSent ?? false;
      const options = [
        { title: 'Group details', onPress: onPressGroupDetails },
        { title: 'Manage notifications', onPress: onPressNotifications },
        { title: 'Community guidelines', onPress: onPressGuidelines },
      ];

      const handleOption = { title: 'Edit handle', onPress: onPressEditHandle };
      if (hasTextedBefore) {
        options.splice(1, 0, handleOption);
      }
      return options;
    }, [
      onPressEditHandle,
      onPressGroupDetails,
      onPressGuidelines,
      onPressNotifications,
      userAppConfig?.communityMessageSent,
    ]);

    const onDismissNotifSheet = useCallback(async () => {
      if (!authToken) return;

      const status = await NotificationManager.getPermissionStatus();
      const isPermissionGranted = status === 'GRANTED';

      const preferencesPayload = {
        isNotificationEnabled: isPermissionGranted,
        authToken: authToken,
      };

      if (Platform.OS === 'android') {
        await NotificationManager.updatePreferencesOnServer(preferencesPayload);
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'MoreOptionsSheets.tsx:122',
            payload: preferencesPayload,
          },
        });
      } else {
        const allChannels =
          iosChannels?.channelGroups.flatMap((group) => group.channels) ?? [];
        const preferences = allChannels.map((channel) => ({
          id: channel.id,
          is_notification_on: channel.isNotificationOn,
        }));
        await NotificationManager.updatePreferencesOnServer({
          ...preferencesPayload,
          iosPreferences: preferences,
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'MoreOptionsSheets.tsx:141',
            payload: {
              ...preferencesPayload,
              iosPreferences: preferences,
            },
          },
        });
      }
    }, [authToken, iosChannels?.channelGroups]);

    return (
      <>
        <BottomSheet ref={notificationSheetRef} onDismiss={onDismissNotifSheet}>
          <CommunityNotificationSheet header="Manage notifications" />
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
