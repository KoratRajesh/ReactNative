import { useState } from 'react';
import { Image, View } from 'react-native';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import { PortalHost } from '@gorhom/portal';

import { Button, OutlinedText, Show, Stack, StyledText } from '@components';
import BottomSheetSearchBar from '../BottomSheetSearchBar';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const BottomSheetContent = ({ onSave }: Props) => {
  const { dismiss } = useBottomSheetModal();

  const [school, setSchool] = useState<string | null>(null);
  const resetSchool = () => setSchool(null);
  const saveSchoolAndCloseSheet = () => {
    if (school) {
      dismiss('schoolSheet');
      onSave(school);
    }
  };

  const renderedSearchBar = !school ? (
    <View style={styles.searchBarWrapper}>
      <BottomSheetSearchBar onSelect={setSchool} />
    </View>
  ) : null;

  return (
    <View style={styles.wrapper}>
      <Stack gap={dimensions[5]} style={styles.header}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Add School
        </OutlinedText>
        {renderedSearchBar}
      </Stack>

      <View style={styles.bodyWrapper}>
        <Stack gap={dimensions[6]} style={styles.body}>
          <Show
            when={!school}
            fallback={
              <Image
                source={require('@images/user-profile-edit-screen/success.webp')}
                style={styles.successImage}
              />
            }
          >
            <Image
              resizeMethod="resize"
              resizeMode="contain"
              source={require('@images/user-profile-edit-screen/school.webp')}
              style={styles.image}
            />
          </Show>

          <Show
            when={!!school}
            fallback={
              <StyledText style={styles.bodyText} variant="b1-m">
                Rep your place of study, even if it is the cause of your eye
                bags
              </StyledText>
            }
          >
            <Stack gap={dimensions[1]} style={styles.successSchoolWrapper}>
              <StyledText style={styles.successSchoolName} variant="h4">
                {school}
              </StyledText>
              <StyledText style={styles.successSchoolMessage} variant="b2-m">
                Click save to update your profile
              </StyledText>
            </Stack>
          </Show>
        </Stack>

        <View style={styles.footer}>
          <Show fallback={<View />} when={!!school}>
            <Button
              colorScheme="white"
              isDisabled={!school}
              label="Reset"
              size="sm"
              variant="secondary"
              onPress={resetSchool}
            />
          </Show>

          <Button
            colorScheme="purple"
            isDisabled={!school}
            label="Save"
            size="sm"
            variant="primary"
            onPress={saveSchoolAndCloseSheet}
          />
        </View>

        <Show when={!school}>
          <PortalHost name="schoolSearchMenu" />
        </Show>
      </View>
    </View>
  );
};

export default BottomSheetContent;
