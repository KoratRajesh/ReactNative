import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  Chip,
  Divider,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { AddTagSection, ExtraMemes, Footer, TopMeme } from './components';

import { styles } from './styles';
import type { Props } from './types';
import { useFetchUgcTags } from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { useSelectedMemes } from './hooks';
import { InitialState } from './hooks';

const AddTag = ({ route }: Props) => {
  const { data: tags } = useFetchUgcTags({
    select: (data) =>
      data.filter((section) => section.sectionType === 'SELECTABLE'),
  });
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const initialState = {
    images: route.params.images.map((image) => {
      return {
        local: image.path,
        uuid: randomUUID(),
      };
    }),
    tags: tags,
  } as InitialState;
  const { currentMeme, selectedPhotos, setCurrentMeme, toggleIsSelected } =
    useSelectedMemes(initialState);
  const filteredMemes = selectedPhotos.filter(
    (meme) => meme.uuid === currentMeme.uuid
  );

  const renderSelectableTags = filteredMemes.map((item) =>
    item.tags.map((tag, index) => {
      const selectedSeeds = tag.seeds.filter((seed) => seed.isSelected).length;

      const canSelect =
        tag.selectMax === -1
          ? selectedSeeds >= tag.selectMin
          : selectedSeeds < tag.selectMax;
      const seeds = tag.seeds.map((seed) => {
        return (
          <Chip
            key={seed.id}
            isSelected={seed.isSelected}
            label={seed.name}
            onPress={() => {
              if (canSelect) {
                toggleIsSelected(seed.id, item.uuid);
              }
            }}
          />
        );
      });
      return (
        <View key={index} style={{ gap: 24, marginTop: 20 }}>
          <StyledText>{tag.header}</StyledText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {seeds}
          </View>
          <Show when={index !== currentMeme.tags.length - 1}>
            <Divider />
          </Show>
        </View>
      );
    })
  );

  /**
   *
   */
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles, buttonWrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
            }
          />
          <StyledText variant="h2">Tag the memes</StyledText>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.innerWrapper}
        >
          <StyledText style={styles.metaText} variant="b2-m">
            Tap to give the best experience to fellow users
          </StyledText>
          <TopMeme imageURI={currentMeme.local} />
          <AddTagSection />
          {renderSelectableTags}
        </ScrollView>
      </View>
      <ExtraMemes
        currentKey={currentMeme.uuid}
        data={selectedPhotos}
        setCurrentMeme={setCurrentMeme}
      />
      <Footer />
    </ScreenFrame>
  );
};

export default AddTag;
