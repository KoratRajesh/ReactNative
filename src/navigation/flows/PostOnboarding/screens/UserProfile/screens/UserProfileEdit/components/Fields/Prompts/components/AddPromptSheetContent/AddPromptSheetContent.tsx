import { Pressable, View } from 'react-native';
import {
  ArrowIcon,
  ContactsIcon,
  DiesIcon,
  EditPen,
  ListIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { BioPromtType, Props } from './types';
import styles from './styles';

const AddPromptSheetContent = ({ onSelect, isForEdit }: Props) => {
  console.log('===>>>' + isForEdit);
  return (
    <View style={styles.wrapperContainer}>
      <StyledText style={styles.header} variant="h3">
        Add a written prompt
      </StyledText>
      <Show
        when={isForEdit}
        fallback={
          <PromptTile
            description="✦ Profiles with a good bio boosts match chances by 60%"
            heading="Add a bio"
            icon={<ContactsIcon />}
            promptType={BioPromtType.AddBio}
            onPressOption={onSelect}
          />
        }
      >
        <PromptTile
          description="Honest answers to everything you’ve been curious or shy to ask"
          heading="Explore all prompts"
          icon={<ListIcon />}
          promptType={BioPromtType.ExplorePrompts}
          onPressOption={onSelect}
        />
      </Show>
      <PromptTile
        heading="Pick a prompt randomly"
        icon={<DiesIcon />}
        promptType={BioPromtType.PickPrompt}
        onPressOption={onSelect}
      />
      <PromptTile
        heading="Create your own prompt"
        icon={<EditPen />}
        promptType={BioPromtType.CreatePrompt}
        onPressOption={onSelect}
      />
      <Show when={!isForEdit}>
        <Pressable
          style={styles.footerButton}
          onPress={() => onSelect(BioPromtType.ExplorePrompts)}
        >
          <StyledText style={styles.text} variant="b1-m">
            Explore all prompts
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={16} />
        </Pressable>
      </Show>
    </View>
  );
};

const PromptTile = ({
  heading,
  icon,
  description,
  onPressOption,
  promptType,
}: {
  heading: string;
  icon: React.ReactElement;
  description?: string;
  onPressOption: (option: BioPromtType) => void;
  promptType: BioPromtType;
}) => {
  return (
    <Pressable
      style={styles.container}
      onPress={() => onPressOption(promptType)}
    >
      {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
      <View style={styles.textContainer}>
        <StyledText style={styles.heading} variant="b1-m">
          {heading}
        </StyledText>
        {description ? (
          <StyledText style={styles.description} variant="c1-m">
            {description}
          </StyledText>
        ) : null}
      </View>
    </Pressable>
  );
};

export default AddPromptSheetContent;
