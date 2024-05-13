import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { DeleteSheetsRef } from '../../types';
// import { useDatabase } from '@providers';
import { BottomSheet, BottomSheetRef } from '@components';
import { useAuth, useFetchInitData, useSessionDetailMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { View } from 'react-native';
import styles from './styles';
import FeedbackBottomSheetContent from '../FeedbackBottomSheetContent';
import ReasonsBottomSheetContent from '../ReasonsBottomSheetContent';
import { logTimeOnMixpanel } from '@navigation/helpers';
import { useRealm } from '@realm/react';

const DeleteSheets = forwardRef<DeleteSheetsRef>((_, ref) => {
  const timeRef = useRef<number>(new Date().getTime());
  const selectedDeleteReasonRef = useRef<string | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const { data } = useFetchInitData();
  // const database = useDatabase();
  const { mutate } = useSessionDetailMutation({});
  const deleteReasonsSheetRef = useRef<BottomSheetRef>(null);
  useImperativeHandle(
    ref,
    () => ({
      present: () => deleteReasonsSheetRef.current?.present(),
    }),
    []
  );

  const feedbackSheetRef = useRef<BottomSheetRef>(null);
  const saveReasonAndOpenFeedbackSheet = (reason: string) => {
    deleteReasonsSheetRef.current?.dismiss();
    selectedDeleteReasonRef.current = reason;
    feedbackSheetRef.current?.present();
  };

  const feedbackBackPressHandler = () => {
    feedbackSheetRef.current?.dismiss();
    deleteReasonsSheetRef.current?.present();
  };

  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const realm = useRealm();
  const deleteAccount = async (reason) => {
    setDeleteReason(reason);

    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Delete Account',
      properties: {
        reason,
      },
    });
    await logTimeOnMixpanel({
      lastScreen: `Delete-${reason}`,
      timeOfLastScreenEnter: timeRef.current,
      mutate,
      sendEventToBackend: data?.sendSessionTimeTrackingEventToBackend ?? true,
      sendEventToMixpanel: data?.sendSessionTimeTrackingEventToMixpanel ?? true,
    });
    await deleteAccountFromServer(reason, realm);
  };

  const resetDatabase = async () => {
    // const collection = database.get('messages');
    // await database.write(async () => {
    //   const allRecords = await collection.query().fetch();
    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });
    // const chatCollection = database.get('chatrooms');
    // await database.write(async () => {
    //   const allRecords = await chatCollection.query().fetch();
    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });
  };

  const submitFeedbackAndDeleteAccount = async (feedbackText: string) => {
    await resetDatabase();
    await logTimeOnMixpanel({
      lastScreen: `Delete-${deleteReason}`,
      timeOfLastScreenEnter: timeRef.current,
      mutate,
      sendEventToBackend: data?.sendSessionTimeTrackingEventToBackend ?? true,
      sendEventToMixpanel: data?.sendSessionTimeTrackingEventToMixpanel ?? true,
    });
    await deleteAccountFromServer(
      selectedDeleteReasonRef.current!,
      realm,
      feedbackText
    );
  };

  useEffect(() => {
    timeRef.current = new Date().getTime();
  }, []);

  return (
    <>
      {/* Rendered reasons */}
      <BottomSheet ref={deleteReasonsSheetRef}>
        <ReasonsBottomSheetContent
          onExceptionalReasonSelect={saveReasonAndOpenFeedbackSheet}
          onSubmit={deleteAccount}
        />
      </BottomSheet>

      {/* Feedback card */}
      <BottomSheet ref={feedbackSheetRef}>
        <View style={styles.feedbackBottomSheet}>
          <FeedbackBottomSheetContent
            onBackPress={feedbackBackPressHandler}
            onSubmit={submitFeedbackAndDeleteAccount}
          />
        </View>
      </BottomSheet>
    </>
  );
});

export default DeleteSheets;
