import { useReducer } from 'react';

import type {
  UserDetailsFormFieldAttributes,
  UserDetailsFormFieldName,
} from '../types';

const useUserDetailsFormNavigation = (args: {
  fields: UserDetailsFormFieldAttributes[];
  hasData: Record<UserDetailsFormFieldName, boolean>;
}) => {
  const [{ latestFieldIndex, totalFields }, increaseLatestFieldIndex] =
    useReducer(
      (state) => ({
        ...state,
        latestFieldIndex: Math.min(
          state.latestFieldIndex + 1,
          state.totalFields - 1
        ),
      }),
      args,
      ({ fields, hasData }) => {
        let latestFieldIndex = 0;

        for (let index = 0; index < fields.length; index++) {
          const fieldName = fields[index].name;
          const fieldHasData = hasData[fieldName];

          if (!fieldHasData) {
            latestFieldIndex = index;
            break;
          }
        }

        return {
          latestFieldIndex,
          totalFields: fields.length,
        };
      }
    );

  return { latestFieldIndex, totalFields, increaseLatestFieldIndex };
};

export default useUserDetailsFormNavigation;
