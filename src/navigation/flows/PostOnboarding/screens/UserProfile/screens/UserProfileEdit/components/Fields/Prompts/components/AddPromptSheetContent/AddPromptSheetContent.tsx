import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import {
  ArrowIcon,
  BotIcon,
  ContactsIcon,
  DiesIcon,
  EditPen,
  ListIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { BioPromtType, PromptTileProps, Props } from './types';
import styles from './styles';
const greenBG = '#EFF6D8';

const AddPromptSheetContent = ({ onSelect, showAddBio, showAiMode }: Props) => {
  return (
    <View style={styles.wrapperContainer}>
      <StyledText style={styles.header} variant="h3">
        Add a written prompt
      </StyledText>
      <Show
        when={showAiMode}
        fallback={
          <>
            <Show
              when={showAddBio}
              fallback={
                <PromptTile
                  description="✦ Profiles with a good bio boosts match chances by 60%"
                  heading="Add a bio"
                  promptType={BioPromtType.AddBio}
                  icon={
                    <ContactsIcon color={colors.primary.blueShadesBlue_4} />
                  }
                  onPressOption={onSelect}
                />
              }
            >
              <PromptTile
                heading="Explore all prompts"
                icon={<ListIcon color={colors.primary.blueShadesBlue_4} />}
                promptType={BioPromtType.ExplorePrompts}
                onPressOption={onSelect}
              />
            </Show>
            <PromptTile
              heading="Pick a prompt randomly"
              icon={<DiesIcon color={colors.primary.blueShadesBlue_4} />}
              promptType={BioPromtType.PickPrompt}
              onPressOption={onSelect}
            />
            <PromptTile
              heading="Create your own prompt"
              icon={<EditPen color={colors.primary.blueShadesBlue_4} />}
              promptType={BioPromtType.CreatePrompt}
              onPressOption={onSelect}
            />
            <Show when={!showAddBio}>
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
          </>
        }
      >
        <>
          <View style={styles.improveWithAiWrap}>
            <View style={styles.improveWithAiTopView}>
              <LinearGradient
                colors={['#03253A', '#093B5D']}
                style={styles.bgWrap}
              />
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <BotIcon color={colors.background.tidalGreen} size={12} />
                <StyledText style={styles.improveWithaiTetx} variant="h4">
                  WRITE WITH OUR AI
                </StyledText>
              </View>
            </View>
            <View style={styles.aiWrapper}>
              <LinearGradient
                colors={['#E5EEC8', '#CAD4AB']}
                style={styles.bgWrap}
              />
              <View style={styles.aiWrapperInside}>
                {/* <Show when={!showAddBio}>
                  <PromptTile
                    hideBorder
                    description="✦ Profiles with a good bio boosts match chances by 60%"
                    heading="Add a bio"
                    headingTextVariant="h4"
                    promptType={BioPromtType.AddBio}
                    variant="green"
                    icon={
                      <ContactsIcon color={colors.primary.blueShadesBlue_4} />
                    }
                    onPressOption={onSelect}
                  />
                  <View style={styles.divider} />
                </Show> */}
                <PromptTile
                  hideBorder
                  heading="Pick a prompt randomly"
                  headingTextVariant="h4"
                  icon={<DiesIcon color={colors.primary.blueShadesBlue_4} />}
                  promptType={BioPromtType.PickPrompt}
                  variant="green"
                  onPressOption={onSelect}
                />
                <View style={styles.divider} />
                <PromptTile
                  hideBorder
                  heading="Explore all prompts"
                  headingTextVariant="h4"
                  icon={<ListIcon color={colors.primary.blueShadesBlue_4} />}
                  promptType={BioPromtType.ExplorePrompts}
                  variant="green"
                  onPressOption={onSelect}
                />
              </View>
            </View>
          </View>
          <PromptTile
            heading="Create your own prompt"
            headingTextVariant="h4"
            icon={<EditPen color={colors.primary.blueShadesBlue_4} />}
            promptType={BioPromtType.CreatePrompt}
            onPressOption={onSelect}
          />
        </>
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
  headingTextVariant,
  infoTextVariant,
  hideBorder,
  variant = 'gray',
}: PromptTileProps) => {
  return (
    <Pressable
      style={[
        styles.container,
        hideBorder && {
          borderWidth: 0,
          backgroundColor: colors.common.transparent,
        },
      ]}
      onPress={() => onPressOption(promptType)}
    >
      {icon ? (
        <View
          style={[
            styles.iconContainer,
            variant === 'green' && { backgroundColor: greenBG },
          ]}
        >
          {icon}
        </View>
      ) : null}
      <View style={styles.textContainer}>
        <StyledText
          style={styles.heading}
          variant={headingTextVariant ?? 'b1-m'}
        >
          {heading}
        </StyledText>
        {description ? (
          <StyledText
            style={styles.description}
            variant={infoTextVariant ?? 'c1-m'}
          >
            {description}
          </StyledText>
        ) : null}
      </View>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

export default AddPromptSheetContent;
