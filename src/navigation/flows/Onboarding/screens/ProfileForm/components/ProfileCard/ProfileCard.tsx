import { useReducer, useState } from 'react';
import { View } from 'react-native';

import Form, { FormProps } from '../Form';
import { Show } from '@components';

import { useUserDetailsMutation } from '@hooks';
import { useProfileProgress } from '../../../../hooks';

import { Logger } from '@utils';
import { transformFieldData } from '../../utils';

import styles from './styles';

import type { FormStepAction, FormStepState, Props } from './types';
import type { UserDetailsFormFieldType } from '../../types';
import ProfilePicCard from '../ProfilePicCard';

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
const formStepReducer = (
  state: FormStepState,
  action: FormStepAction
): FormStepState => {
  switch (action.type) {
    case 'SHOW_FORM_STEP':
      return { isOnFormStep: true };
    case 'HIDE_FORM_STEP':
      return { isOnFormStep: false };
    default:
      return state;
  }
};

const ProfileCard = ({
  formFields,
  onFormFillComplete,
  onFormFillStart,
}: Props) => {
  const [profilePicUri, setProfilePicUri] = useState<string>('');
  const [{ isOnFormStep }, dispatchFormStep] = useReducer(formStepReducer, {
    isOnFormStep: false,
  });

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const openDetailsForm = () => {
    dispatchFormStep({ type: 'SHOW_FORM_STEP' });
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
          dispatchFormStep={dispatchFormStep}
          fields={formFields}
          profilePicSourceUri={profilePicUri}
          setProfilePicUri={setProfilePicUri}
          onComplete={onFormFillComplete}
          onProgressUpdate={increaseProgress}
        />
      </Show>
    </View>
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
