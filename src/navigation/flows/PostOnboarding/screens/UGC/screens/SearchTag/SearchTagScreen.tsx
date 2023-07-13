import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { useSearchTagsQuery } from '@hooks';
import { useEffect, useState } from 'react';
import { SearchBar } from './components';
import { Tag } from './types';
import type { Props } from './types';

const SearchTagScreen = ({ navigation, route }: Props) => {
  const [query, setQuery] = useState('');
  const [localQuery, setLocalQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<Map<number, Tag>>(new Map());
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const {
    data: tags,
    isLoading,
    isError,
  } = useSearchTagsQuery({
    query,
  });

  const onAddCallback = route.params.onAddCallback;
  const isDataAvailable = !isLoading && !isError;
  const isMenuVisible =
    localQuery.length > 0 && isDataAvailable && tags!.length > 0;

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setQuery(localQuery);
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [localQuery]);

  useEffect(() => {
    const map = new Map(route.params.tags.map((obj) => [obj.id, obj]));
    setSelectedTags(new Map(map));
  }, [route.params.tags]);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onSave = () => {
    onAddCallback(Array.from(selectedTags.values()));
    navigateToPrevScreen();
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles, buttonWrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
          <BaseButton
            isDisabled={selectedTags.size <= 0}
            label="Save"
            size="sm"
            onPress={onSave}
          />
        </View>
        <View style={styles.searchView}>
          <View style={styles.addTagSection}>
            <StyledText variant="h4">What is this meme about?</StyledText>
            <StyledText style={styles.addTagMetaText} variant="b2-m">
              Add upto 3 tags
            </StyledText>
            <SearchBar
              isMenuVisible={isMenuVisible}
              selectedTags={selectedTags}
              setLocalQuery={setLocalQuery}
              tags={tags ?? []}
              removeTag={(tag) => {
                setSelectedTags((prevState) => {
                  const newState = new Map(prevState);
                  newState.delete(tag.id);
                  return newState;
                });
              }}
              onSelect={(tag) => {
                setLocalQuery('');
                setQuery('');
                setSelectedTags((map) => new Map(map.set(tag.id, tag)));
              }}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SearchTagScreen;
