import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, constants, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { CrossIcon, PlusIcon, PrimaryButton, StyledText } from '@components';
import { useNavigation } from '@react-navigation/native';
import { ProfileCompletionNavigationProp } from '../types';
import { useEffect, useMemo } from 'react';
import { RenderedComponentProps } from '../types';

const InterestsField = ({
  onValueChange,
  userData,
}: RenderedComponentProps) => {
  const interests = useMemo(
    () => userData?.interests ?? [],
    [userData?.interests]
  );

  useEffect(() => {
    onValueChange(interests.length > 0);
  }, [interests, onValueChange]);

  const navigation = useNavigation<ProfileCompletionNavigationProp>();
  const onPressAddInterests = () => {
    navigation.navigate('Interests', {
      mode: 'add',
      source: 'Meme Swipe',
    });
  };

  const onPressAddYourInterests = () => {
    navigation.navigate('Interests', {
      mode: 'add',
      source: 'Meme Swipe',
    });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfile,
    //   eventName: 'My Interests Card - Add Interest',
    //   properties: {
    //     source: 'My Profile',
    //     state: userInterests.length > 0 ? 'Edit' : 'Add',
    //     no_of_interests: userInterests.length,
    //   },
    // });
    // onAddYourInterests('My Profile');
  };

  // const [isLoading, setIsLoading] = useState(false);
  // const { mutate } = useSaveInterestsMutation({
  //   onMutate: () => setIsLoading(true),
  //   onSettled: () => setIsLoading(false),
  // });

  const onPressCross = (interest: string, id: number) => {
    console.log('interest', interest);
    console.log('id', id);
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfile,
    //   eventName: 'My Interests Card - Remove',
    //   properties: {
    //     interest,
    //     source: 'My Profile',
    //     no_of_interests: userInterests.length - 1,
    //     cta: userInterests.length ? 'Edit' : 'Add',
    //   },
    // });
    // const interestsPayload = userInterests
    //   .filter((i) => i.id !== id)
    //   .map((interest) => ({
    //     id: interest.id ?? 0,
    //     category_id: interest.categoryId,
    //     display_name: interest.displayName,
    //     is_user_generated: interest.isUserGenerated ?? false,
    //   }));
    // mutate({ interests: interestsPayload });
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="interests" subTitle="Select up to 6 " />
      {interests.length === 0 ? (
        <PrimaryButton
          icon={<PlusIcon color={colors.common.white} />}
          label="Add your interests"
          onPress={onPressAddInterests}
        />
      ) : (
        <View style={styles.chipsContainer}>
          {interests.map((item) => (
            <View key={item.id} style={styles.chip}>
              <StyledText style={styles.chipText} variant="b2-m">
                {item.displayName}
              </StyledText>
              <Pressable
                style={styles.crossIcon}
                onPress={() => onPressCross(item.name ?? '', item.id)}
              >
                <CrossIcon
                  color={colors.greenShades.gShadesGreen_4}
                  size={dimensions[4]}
                />
              </Pressable>
            </View>
          ))}
          {interests.length < constants.MAX_INTEREST_SELECTIONS && (
            <PrimaryButton
              borderWidth={0}
              icon={<PlusIcon color={colors.common.white} />}
              iconPosition="right"
              label="Add interests"
              size="md"
              onPress={onPressAddYourInterests}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    padding: dimensions[1],
    paddingLeft: dimensions[1.5],
  },
  chipText: { color: colors.typography.vampireBlack },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    rowGap: dimensions[3],
  },
  crossIcon: {
    padding: 4,
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default InterestsField;
