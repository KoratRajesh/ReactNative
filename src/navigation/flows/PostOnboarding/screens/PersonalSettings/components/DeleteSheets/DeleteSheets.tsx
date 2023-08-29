import { forwardRef, useImperativeHandle, useRef } from 'react';
import { DeleteSheetsRef } from '../../types';
import { useDatabase } from '@providers';
import { BottomSheet, BottomSheetRef } from '@components';
import { useAuth } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { View } from 'react-native';
import styles from './styles';
import FeedbackBottomSheetContent from '../FeedbackBottomSheetContent';
import ReasonsBottomSheetContent from '../ReasonsBottomSheetContent';

const DeleteSheets = forwardRef<DeleteSheetsRef>((_, ref) => {
  const selectedDeleteReasonRef = useRef<string | null>(null);
  const database = useDatabase();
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

  const deleteAccount = async (reason) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Delete Account',
      properties: {
        reason,
      },
    });
    await deleteAccountFromServer(reason);
  };

  const submitFeedbackAndDeleteAccount = async (feedbackText: string) => {
    await deleteAccountFromServer(
      selectedDeleteReasonRef.current!,
      feedbackText
    );
    await database.write(async () => {
      database.unsafeResetDatabase();
    });
  };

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
