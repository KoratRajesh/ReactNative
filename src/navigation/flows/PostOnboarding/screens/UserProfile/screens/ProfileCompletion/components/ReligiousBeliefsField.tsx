import { Pressable, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { FlatList } from 'react-native-gesture-handler';
import {
  useFetchInitData,
  // useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
// import Toast from 'react-native-toast-message';
import { Divider, Radio, StyledText } from '@components';
import { useState } from 'react';

// type Props = {
// onTapClose: () => void;
// };

const ReligiousBeliefsField = () => {
  const { data: religiousBeliefChoices } = useFetchInitData({
    select: (data) => data.religiousBeliefChoices,
  });
  const { data: religiousBelief = '' } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });

  const [selectedItem, setSelectedItem] = useState(religiousBelief ?? '');
  // const { mutateAsync } = useUserDetailsMutation({
  //   onSuccess: () => {
  //     //   bottomSheetRef.current?.dismiss();
  //     //   if (hometown.length) onSave();
  //   },
  //   onError: () => {
  //     Toast.show({
  //       text1: 'Failed to save hometown. Please try again later.',
  //       type: 'warningToast',
  //     });
  //   },
  // });

  const renderItem = ({ item }) => {
    return (
      <Pressable style={styles.tile} onPress={() => setSelectedItem(item)}>
        <StyledText
          style={{
            flex: 1,
            color:
              selectedItem == item
                ? colors.primary.yaleBlue
                : colors.typography.onyx,
          }}
        >
          {item}
        </StyledText>
        <Radio isSelected={selectedItem == item} />
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="religiousBeliefs" />
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={religiousBeliefChoices ?? []}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => (
          <Divider color={colors.divider.dividerBlueDiv} />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listWrapper: { marginBottom: dimensions[2] },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[4],
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default ReligiousBeliefsField;
