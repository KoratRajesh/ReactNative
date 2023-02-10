import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, View } from 'react-native';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  IconButton,
  Stack,
  StyledText,
} from '@components';

import { useAuth } from '@hooks';
import { useQueryClient } from '@providers';

import { Logger } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

const HeaderMenuButton = () => {
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const openSheet = () => menuSheetRef.current?.present();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const queryClient = useQueryClient();

  // TODO: Put all the auth stuff in an auth layer/manager.
  const signOutFromServer = useAuth((auth) => auth.signOut);
  const signOut = async () => {
    try {
      setIsSigningOut(true);
      await signOutFromServer();
      queryClient.clear();
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in', { cause: error }),
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const deleteAccount = async () => {
    try {
      setIsDeleting(true);
      await deleteAccountFromServer('[DELETED_BY_ADMIN]~[Customer Request]');
      queryClient.clear();
    } catch (error) {
      Logger.error({
        error: new Error('Failed to delete account', { cause: error }),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const renderedLogoutSpinner = isSigningOut ? <ActivityIndicator /> : null;
  const renderedDeleteSpinner = isDeleting ? <ActivityIndicator /> : null;

  return (
    <>
      {/* TODO: Open meme vibe sheet instead */}
      <IconButton
        icon={
          <Image
            source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
            style={styles.icon}
          />
        }
        onPress={openSheet}
      />

      {/**
       * This sheet is written for temporarily allowing testers to log out and delete
       * their account.
       *
       * TODO: Remove this when app is complete or log out / delete account options are
       * available.
       */}
      <BottomMenuSheet ref={menuSheetRef}>
        <View style={styles.bottomSheet}>
          <Pressable style={styles.bottomSheetButton} onPress={signOut}>
            <Stack direction="row" gap={dimensions[2]}>
              {renderedLogoutSpinner}
              <StyledText style={styles.option} variant="b1-m">
                Sign out
              </StyledText>
            </Stack>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={styles.bottomSheetButton} onPress={deleteAccount}>
            <Stack direction="row" gap={dimensions[2]}>
              {renderedDeleteSpinner}
              <StyledText style={styles.criticalOption} variant="b1-m">
                Delete my account
              </StyledText>
            </Stack>
          </Pressable>
        </View>
      </BottomMenuSheet>
    </>
  );
};

export default HeaderMenuButton;
