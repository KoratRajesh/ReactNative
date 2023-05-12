import { View, Image } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

import { StyledText } from '@components';
import TagSections from './TagSections';

import styles from './styles';

import type { Props } from './types';

const MemeVibeBottomSheetContent = ({
  memeSeedCollections,
  selectedSeedsMap,
  onSeedToggle,
}: Props) => {
  const renderedSections = memeSeedCollections.map(({ seedList, title }) => {
    return (
      <TagSections
        key={title}
        seedList={seedList}
        selectedSeedsMap={selectedSeedsMap}
        title={title}
        onToggle={onSeedToggle}
      />
    );
  });

  return (
    <>
      <View style={styles.header}>
        <View style={styles.titleWrapper}>
          <Image
            source={require('@images/meme-swipe-screen/sparkles-light.webp')}
            style={styles.icon}
          />
          <StyledText style={styles.title} variant="h3">
            Meme Vibe
          </StyledText>
          <Image
            source={require('@images/meme-swipe-screen/sparkles-light.webp')}
            style={styles.icon}
          />
        </View>
        <StyledText style={styles.description} variant="b2-m">
          Select topics to see memes tailored to your interests
        </StyledText>
      </View>
      <BottomSheetScrollView contentContainerStyle={styles.wrapper}>
        <View style={styles.sectionsContainer}>{renderedSections}</View>
      </BottomSheetScrollView>
    </>
  );
};

export default MemeVibeBottomSheetContent;
