import { View, Pressable } from 'react-native';
import {
  StyledText,
  ArrowIcon,
  BottomSheetRef,
  BottomSheet,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import TextArea from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/TextArea';

import { useRef } from 'react';
import FaqCategorySheet from '../FaqCategorySheet';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const QueryDetailsForm = ({ formData, setFormData }: Props) => {
  const categorySheetRef = useRef<BottomSheetRef>(null);

  const onPressCategory = (tagId: number, category: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Category clicked in FAQ category sheet',
      properties: {
        tagId,
      },
    });
    setFormData({ ...formData, tagId, category });
    categorySheetRef.current?.dismiss();
  };

  const onPressRelationTab = () => {
    categorySheetRef.current?.present();
  };

  return (
    <View style={styles.emptyState}>
      <View style={styles.moreInfoContainer}>
        <StyledText variant="h4">Your query is related to?</StyledText>
        <Pressable
          style={styles.queryRelationContainer}
          onPress={onPressRelationTab}
        >
          <StyledText style={styles.issueText} variant="b1">
            {formData.category}
          </StyledText>
          <Pressable style={styles.arrowIcon} onPress={onPressRelationTab}>
            <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          </Pressable>
        </Pressable>
      </View>
      <View style={styles.moreInfoContainer}>
        <StyledText variant="h4">Add more information (optional)</StyledText>
        <TextArea
          multiline
          blurOnSubmit={false}
          numberOfLines={3}
          placeholder={`Share more details...`}
          onChangeText={(text) => setFormData({ ...formData, extraText: text })}
        />
      </View>
      <BottomSheet ref={categorySheetRef}>
        <FaqCategorySheet onPressCategory={onPressCategory} />
      </BottomSheet>
    </View>
  );
};

export default QueryDetailsForm;
