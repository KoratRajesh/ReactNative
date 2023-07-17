import { View } from 'react-native';
import {
  Chip,
  CrossIcon,
  Divider,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const AddTagSection = ({ navigateToSearchScreen, removeTag, tags }: Props) => {
  const onPressAddTag = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Add Tag Button',
    });
    navigateToSearchScreen();
  };
  const renderTags = tags?.map((tag) => (
    <View key={tag.id} style={{ gap: 12 }}>
      <Chip
        isSelected
        icon={<CrossIcon />}
        label={tag.name}
        onIconPress={() => removeTag(tag)}
      />
    </View>
  ));

  return (
    <View style={styles.addTagSection}>
      <StyledText variant="h4">What is this meme about?</StyledText>
      <StyledText style={styles.addTagMetaText} variant="b2-m">
        Add upto 3 tags
      </StyledText>
      <View style={styles.chipWrapper}>
        {renderTags}
        <View style={styles.addChip}>
          <Show when={tags!.length < 3}>
            <Chip
              isSelected
              colorScheme="steelBlue"
              icon={<PlusIcon />}
              label="Add tag"
              onPress={onPressAddTag}
            />
          </Show>
        </View>
      </View>
      <View style={{ paddingBottom: 20, paddingTop: 12 }}>
        <Show when={tags!.length > 0}>
          <Divider />
        </Show>
      </View>
    </View>
  );
};

export default AddTagSection;
