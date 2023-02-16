import { useReducer, useState } from 'react';
import { View } from 'react-native';
import { Image as PickerImage } from 'react-native-image-crop-picker';

import {
  ProfilePicImageTile,
  ProfilePicMenu,
  ProfilePicStatusTile,
} from '../ProfilePic';
import Form, { FormProps } from '../Form';
import { Show } from '@components';

import { useUserDetailsMutation } from '@hooks';
import { useProfileProgress } from '../../../../hooks';

import { uploadImageToCloudinary } from '@api';
import { Logger } from '@utils';
import { mapReviewStateToPicState, transformFieldData } from '../../utils';

import styles from './styles';

import type { ProfilePicCardProps, Props } from './types';
import type { UserDetailsFormFieldType } from '../../types';

/**
 * TODO: Delete this when completed.
 *
 * A few cases to ponder over:
 * - Automatically move to form if the status is NA/CHALLENGED or user has moved on.
 * - Getting previously saved data and loading it.
 *    (If has profile pic URL, show it. And if status is APPROVED/CHALLENGED/NA, move to
 *    form [KISS for now]. Otherwise if status is something else, show status tile).
 * - [READ ABOUT PRELOADING QUERIES and place user details query inside useInit critical
 *    parts] Run user details query, hide splash screen after the
 *    content has rendered accordingly (using effects).
 * - When using user details query, use the `notifyOnChangeProps` and profile pic selector
 *    for this component so that it does not re-render on every update.
 */
const ProfileCard = ({
  formFields,
  onFormFillComplete,
  onFormFillStart,
}: Props) => {
  const [profilePicUri, setProfilePicUri] = useState<string>('');

  const [isOnFormStep, goToFormStep] = useReducer(() => true, false);
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );
  const openDetailsForm = () => {
    goToFormStep();
    increaseProgress();

    if (onFormFillStart) {
      onFormFillStart();
    }
  };

  return (
    <View
      style={[styles.wrapper, isOnFormStep ? styles.fullHeightWrapper : null]}
    >
      <Show
        when={isOnFormStep}
        fallback={
          <ProfilePicCard
            sourceUri={profilePicUri}
            onComplete={openDetailsForm}
            onPicSelect={setProfilePicUri}
          />
        }
      >
        <ProfileForm
          fields={formFields}
          profilePicSourceUri={profilePicUri}
          onComplete={onFormFillComplete}
          onProgressUpdate={increaseProgress}
        />
      </Show>
    </View>
  );
};

/** Includes only the profile pic and the logic related to that pic upload process. */
const ProfilePicCard = ({
  sourceUri,
  onComplete,
  onPicSelect,
}: ProfilePicCardProps) => {
  const userDetailsMutation = useUserDetailsMutation();

  const saveImageUriAndUpload = async (image: PickerImage) => {
    // Reset mutation before performing it again.
    userDetailsMutation.reset();

    // Use local image to display it immediately to the user.
    onPicSelect(image.path);

    // Upload image to cloudinary.
    const imageUrl = await uploadImageToCloudinary({
      type: 'USER_PIC',
      base64: `data:${image.mime};base64,${image.data}`,
    });

    await userDetailsMutation.mutateAsync({ profilePhoto: imageUrl });
  };

  /**
   * Picture is being uploaded only if the mutation is in loading state. Or when the
   * profile picture URI is available and mutation is idle (i.e. not started yet).
   */
  const picState =
    userDetailsMutation.isLoading || (sourceUri && userDetailsMutation.isIdle)
      ? 'uploading'
      : mapReviewStateToPicState(userDetailsMutation.data?.reviewState);

  return (
    <>
      <View style={styles.placeholderImageWrapper}>
        <ProfilePicImageTile sourceUri={sourceUri} />
      </View>
      <ProfilePicStatusTile picState={picState} style={styles.statusTile} />
      <ProfilePicMenu
        picState={picState}
        onImageUpload={saveImageUriAndUpload}
        onProcessComplete={onComplete}
      />
    </>
  );
};

/** Includes profile pic as well as the user details form. */
const ProfileForm = (props: Omit<FormProps, 'onFieldSubmit'>) => {
  const userDetailsMutation = useUserDetailsMutation();
  const saveFieldData = async (inputData: UserDetailsFormFieldType) => {
    const data = transformFieldData(inputData);

    try {
      await userDetailsMutation.mutateAsync(data);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to save user onboarding data', {
          cause: error,
        }),
      });
    }
  };

  return <Form {...props} onFieldSubmit={saveFieldData} />;
};

export default ProfileCard;
