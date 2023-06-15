import { cloneElement, ReactNode, useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Constants from 'expo-constants';

import { BackIcon, ForwardIcon, IconButton } from '@components';
import { ProfilePicImageTile } from '../ProfilePic';
import {
  AgeField,
  FormFieldRef,
  GalleryField,
  GenderField,
  NameField,
  PronounsField,
} from '../FormFields';

import { useUserDetailsFormNavigation } from '../../hooks';

import { Logger } from '@utils';

import styles from './styles';

import type { ComponentMap, Props } from './types';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const MAX_IMAGES_COUNT: number =
  Constants.expoConfig?.extra?.userPhotoDumpMaxCount;

// TODO: Provide initial data as prop.
const Form = ({
  profilePicSourceUri,
  fields,
  onFieldSubmit,
  onProgressUpdate,
  onComplete,
  dispatchFormStep,
  setProfilePicUri,
}: Props) => {
  const { latestFieldIndex, totalFields, increaseLatestFieldIndex } =
    useUserDetailsFormNavigation({
      fields,
      hasData: {
        // TODO: Set each accordingly once initial data is available.
        AGE: false,
        GALLERY: false,
        GENDER: false,
        NAME: false,
        PRONOUNS: false,
      },
    });
  const activeFieldIndex = useRef(latestFieldIndex);
  /**
   * Ref for each input field that contains methods to validate, focus, and blur the
   * specific input field.
   */
  const nameFieldRef = useRef<FormFieldRef<'NAME'>>(null);
  const ageFieldRef = useRef<FormFieldRef<'AGE'>>(null);
  const genderFieldRef = useRef<FormFieldRef<'GENDER'>>(null);
  const pronounsFieldRef = useRef<FormFieldRef<'PRONOUNS'>>(null);
  const galleryFieldRef = useRef<FormFieldRef<'GALLERY'>>(null);
  const scrollRef = useRef<ScrollView>(null);

  const validateAndSubmit = async (callback: () => void) => {
    const activeFielDetails = fields[activeFieldIndex.current];
    const activeFieldRef = fieldsMap[activeFielDetails.name].ref;
    const activeFieldName = activeFielDetails.name;

    if (activeFieldRef.current) {
      const field = activeFieldRef.current;
      const isValid = field.getIsValid();
      if (activeFielDetails.isMandatory && !isValid) {
        field.setIsValid(false);
        return;
      }

      field.blur();
      callback();

      if (onFieldSubmit) {
        try {
          const activeFieldValue = await field.getValue();
          // TODO: Remove `any` after figuring out correct type mechanism.
          onFieldSubmit({ [activeFieldName]: activeFieldValue } as any);
        } catch (error) {
          Logger.error({
            error: new Error(
              `Failed to obtain ${activeFieldName} field value`,
              {
                cause: error,
              }
            ),
          });
        }
      }
    }
  };

  const goToNextLatestField = () => {
    const updatedActiveFieldIndex = latestFieldIndex + 1;
    const isCurrFieldLast = updatedActiveFieldIndex === totalFields;

    activeFieldIndex.current = Math.min(
      updatedActiveFieldIndex,
      totalFields - 1
    );
    increaseLatestFieldIndex();
    if (onProgressUpdate) {
      onProgressUpdate();
    }

    if (isCurrFieldLast && onComplete) {
      onComplete();
    }
  };

  const validateAndProceed = () => validateAndSubmit(goToNextLatestField);

  const fieldsMap = {
    NAME: {
      ref: nameFieldRef,
      component: (
        <NameField
          ref={nameFieldRef}
          // TODO: Change this to the value received from initial data.
          defaultValue=""
          // TODO: Wrap with another function to save name.
          onSubmit={validateAndProceed}
        />
      ),
    },
    AGE: {
      ref: ageFieldRef,
      component: (
        // TODO: Set `defaultValue` to the value received from initial data.
        <AgeField ref={ageFieldRef} maxAge={MAX_AGE} minAge={MIN_AGE} />
      ),
    },
    GENDER: {
      ref: genderFieldRef,
      component: (
        <GenderField
          ref={genderFieldRef}
          // TODO: Change this to the value received from initial data.
          defaultValue=""
        />
      ),
    },
    PRONOUNS: {
      ref: pronounsFieldRef,
      component: (
        <PronounsField
          ref={pronounsFieldRef}
          // TODO: Change this to the value received from initial data.
          defaultValue={[]}
        />
      ),
    },
    GALLERY: {
      ref: galleryFieldRef,
      component: (
        // TODO: Set `defaultValue` to the value received from initial data.
        <GalleryField
          ref={galleryFieldRef}
          maxImagesCount={MAX_IMAGES_COUNT}
          // TODO: Wrap with another function to save photos.
          onSubmit={validateAndProceed}
        />
      ),
    },
  } satisfies ComponentMap;

  const renderedFields: ReactNode[] = [];
  for (let index = 0; index < totalFields; index++) {
    if (index > latestFieldIndex) {
      break;
    }

    const fieldName = fields[index].name;
    const currFieldRef = fieldsMap[fieldName].ref;

    const markActiveAfterValidate = () => {
      const setCurrFieldAsActive = () => {
        activeFieldIndex.current = index;
        currFieldRef.current?.focus();
      };
      validateAndSubmit(setCurrFieldAsActive);
    };

    const validateAndFocusPrev = () => {
      if (activeFieldIndex.current === 0) {
        dispatchFormStep({ type: 'HIDE_FORM_STEP' });
        setProfilePicUri('');
      }
      const goToPrevField = () => {
        const prevFieldIndex = Math.max(index - 1, 0);
        activeFieldIndex.current = prevFieldIndex;

        const prevFieldName = fields[prevFieldIndex].name;
        const prevFieldRef = fieldsMap[prevFieldName].ref;
        prevFieldRef.current?.focus();
      };
      validateAndSubmit(goToPrevField);
    };

    renderedFields.push(
      cloneElement(fieldsMap[fieldName].component, {
        key: fieldName,
        isInitiallyFocused: true,
        isFirstField: index === 0,
        onEdit: markActiveAfterValidate,
        bottomSheetHeader: (
          <View style={styles.navigationButtonsWrapper}>
            <IconButton icon={<BackIcon />} onPress={validateAndFocusPrev} />
            <IconButton icon={<ForwardIcon />} onPress={validateAndProceed} />
          </View>
        ),
      })
    );
  }

  useEffect(() => {
    /* TODO: Make it dynamic according to the keyboard height and latestFieldIndex */
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({
        animated: true,
      });
    }, 300);
  }, []);
  // TODO: Fix scroll into view issues and remove styles.listContent
  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.imageWrapper}>
        <ProfilePicImageTile sourceUri={profilePicSourceUri} />
      </View>

      <View style={styles.fieldsWrapper}>{renderedFields}</View>
    </ScrollView>
  );
};

export default Form;
