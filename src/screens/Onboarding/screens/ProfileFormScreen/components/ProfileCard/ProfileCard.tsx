import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { View } from 'react-native';
import { Image as PickerImage } from 'react-native-image-crop-picker';

import {
  ProfilePicImageTile,
  ProfilePicMenu,
  ProfilePicStatusTile,
} from '../ProfilePic';
import { Form } from '../Form';
import { Condition } from '@components';

import { useUserDetailsMutation } from '@hooks';
import { useProfileProgress } from '../../hooks';

import { uploadImageToCloudinary } from '@api';
import { mapReviewStateToPicState } from '../../utils';

import styles from './styles';

import { ProfilePicCardProps } from './types';
import { UserDetailsFormFieldAttributes } from '../../types';

const formFields = [
  {
    name: 'NAME',
    isMandatory: true,
  },
  {
    name: 'AGE',
    isMandatory: true,
  },
  {
    name: 'GENDER',
    isMandatory: true,
  },
  {
    name: 'PRONOUNS',
    isMandatory: false,
  },
  {
    name: 'GALLERY',
    isMandatory: false,
  },
] satisfies UserDetailsFormFieldAttributes[];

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
const ProfileCard = () => {
  const [profilePicUri, setProfilePicUri] = useState<string | null>(null);

  const filledFieldsCountRef = useRef(0);
  const setProfileProgress = useProfileProgress((state) => state.setProgress);
  const increaseProgress = useCallback(() => {
    filledFieldsCountRef.current += 1;

    /**
     * Total fields includes the fields specified in `formFields` plus the profile picture
     * as the additional field.
     */
    const totalFields = 1 + formFields.length;
    const filledFieldsCount = filledFieldsCountRef.current;
    const updatedProgress = (filledFieldsCount / totalFields) * 100;
    setProfileProgress(updatedProgress);
  }, [setProfileProgress]);

  const [isOnFormStep, goToFormStep] = useReducer(() => true, false);
  useEffect(() => {
    if (isOnFormStep) {
      increaseProgress();
    }
  }, [isOnFormStep, increaseProgress]);

  return (
    <View
      style={[styles.wrapper, isOnFormStep ? styles.fullHeightWrapper : null]}
    >
      <Condition
        isTrue={isOnFormStep}
        fallback={
          <ProfilePicCard
            sourceUri={profilePicUri}
            onComplete={goToFormStep}
            onPicSelect={setProfilePicUri}
          />
        }
      >
        <Form
          fields={formFields}
          profilePicSourceUri={profilePicUri}
          onProgressUpdate={increaseProgress}
        />
      </Condition>
    </View>
  );
};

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

export { ProfileCard };
