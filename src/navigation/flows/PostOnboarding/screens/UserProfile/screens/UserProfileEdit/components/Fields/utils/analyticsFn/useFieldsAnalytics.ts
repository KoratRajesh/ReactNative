import { useUserDetailsQuery } from '@hooks';
import { FlowName } from '@api/v1/auth/types';
import {
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  deleteButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from './analyticsFn';
import { Field } from './types';

export const useFieldsAnalytics = () => {
  const { data: userData } = useUserDetailsQuery();

  const flowName = userData?.flowName ?? FlowName.DEFAULT.toString();
  const profileCompletionPercentage =
    userData?.profileCompletionPercentage ?? 0;

  const logEditTile = (field: Field, hasData: boolean) => {
    editTileAnalyticsFn(field, hasData, flowName, profileCompletionPercentage);
  };

  const logSaveButton = (field: Field, option: string) => {
    saveButtonAnalyticsFn(field, option, flowName, profileCompletionPercentage);
  };

  const logDeleteButton = (field: Field) => {
    deleteButtonAnalyticsFn(field, flowName, profileCompletionPercentage);
  };

  const logUpdateButton = (field: Field) => {
    updateButtonAnalyticsFn(field, flowName, profileCompletionPercentage);
  };

  return {
    logEditTile,
    logSaveButton,
    logDeleteButton,
    logUpdateButton,
  };
};
