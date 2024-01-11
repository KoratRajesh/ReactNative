import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BottomSheet, BottomSheetRef, Chip, StyledText } from '@components';
import styles from './styles';
import MemePrivacySheet from '../MemePrivacySheet';

const tags = {
  seeds: [
    { id: 1, name: 'My Profile' },
    { id: 2, name: 'Schmooze memeverse' },
  ],
  header: 'Post this meme to',
};

const MemeSourceSection = () => {
  const sheetRef = useRef<BottomSheetRef>(null);

  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );

  const onPressTag = useCallback(
    (id: number) => {
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      setPrivacySettings(newPrivacySettings);
    },
    [privacySettings]
  );

  const renderTags = tags.seeds.map((tag) => {
    const isSelected = privacySettings.has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => onPressTag(tag.id)}
        />
      </View>
    );
  });
  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">{tags.header}</StyledText>
          <Pressable onPress={() => sheetRef.current?.present()}>
            <FastImage
              source={require('@images/common/question-circle.webp')}
              style={styles.questionCircle}
            />
          </Pressable>
        </View>
        <View style={styles.tagsWrapper}>{renderTags}</View>
      </View>
      <BottomSheet
        ref={sheetRef}
        enablePanDownToClose={privacySettings.size > 0}
        pressBehaviour={privacySettings.size > 0 ? 'close' : 'none'}
      >
        <MemePrivacySheet
          privacySettings={privacySettings}
          setPrivacySettings={setPrivacySettings}
        />
      </BottomSheet>
    </>
  );
};

export default MemeSourceSection;
