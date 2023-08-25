import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import FeedbackBottomSheetContent from './FeedbackBottomSheetContent';
import ReasonsBottomSheetContent from './ReasonsBottomSheetContent';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
  TopNavIconButton,
  MenuHorizontalIcon,
  Show,
  StyledText,
} from '@components';

import { useAuth } from '@hooks';
import auth from '@react-native-firebase/auth';
import { Logger } from '@utils';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { DeleteSheetsRef } from './types';
import { useDatabase, useQueryClient } from '@providers';
import { AnalyticsManager, EventEnum } from '@managers';

const AccountActionButtons = () => {
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const openMenuSheet = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreferencesScreen,
      eventName: 'Options button',
    });
    menuSheetRef.current?.present();
  };

  const deleteSheetsRef = useRef<DeleteSheetsRef>(null);
  const closeMenuAndPresentDeleteSheet = () => {
    menuSheetRef.current?.dismiss();
    deleteSheetsRef.current?.present();
  };
  const queryClient = useQueryClient();
  auth().onAuthStateChanged((user) => {
    if (!user) {
      queryClient.clear();
    }
  });

  return (
    <>
      <TopNavIconButton
        size="md"
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={openMenuSheet}
      />

      <BottomMenuSheet ref={menuSheetRef}>
        <View style={styles.bottomSheet}>
          <SignOutButton />
          <View style={styles.divider} />
          <Pressable
            style={styles.bottomSheetButton}
            onPress={closeMenuAndPresentDeleteSheet}
          >
            <StyledText style={styles.criticalOption} variant="b1-m">
              Delete my account
            </StyledText>
          </Pressable>
        </View>
      </BottomMenuSheet>

      <DeleteSheets ref={deleteSheetsRef} />
    </>
  );
};

const SignOutButton = () => {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signOutFromServer = useAuth((auth) => auth.signOut);
  const database = useDatabase();
  const signOut = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Sign Out',
    });
    try {
      setIsSigningOut(true);
      await signOutFromServer();
      await database.write(async () => {
        database.unsafeResetDatabase();
      });
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign out', { cause: error }),
      });
    } finally {
      setIsSigningOut(false);
    }
  };
  return (
    <Pressable style={styles.bottomSheetButton} onPress={signOut}>
      <Show when={isSigningOut}>
        <ActivityIndicator />
      </Show>
      <StyledText style={styles.option} variant="b1-m">
        Sign out
      </StyledText>
    </Pressable>
  );
};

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

export default AccountActionButtons;
