import { ForwardIcon, StyledText, TextButton } from "@components";

import { View } from "react-native";

const SmokingField = () => {
  return (
    <View>
      <StyledText>Do they smoke?</StyledText>
      <TextButton icon={<ForwardIcon />} iconPosition="right" label="Add" />
    </View>
  );
};

export default SmokingField;