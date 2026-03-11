import { useUserDetailsQuery } from '@hooks';
import { FlowName } from '@api/v1/auth/types';
import {
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  deleteButtonAnalyticsFn,
  updateButtonAnalyticsFn,
  addTileAnalyticsFn,
} from './analyticsFn';
import { Field } from './types';

export const useFieldsAnalytics = () => {
  const { data: userData } = useUserDetailsQuery();

  const flowName = userData?.flowName ?? FlowName.DEFAULT.toString();
  const profileCompletionPercentage =
    userData?.profileCompletionPercentage ?? 0;

  const logAddTile = (field: Field) => {
    addTileAnalyticsFn(field, flowName, profileCompletionPercentage);
  };

  const logEditTile = (field: Field, hasData: boolean) => {
    editTileAnalyticsFn(field, hasData, flowName, profileCompletionPercentage);
  };

  const logSaveButton = (
    field: Field,
    option: string,
    flow?: 'add' | 'edit'
  ) => {
    saveButtonAnalyticsFn(
      field,
      option,
      flowName,
      profileCompletionPercentage,
      flow
    );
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
    logAddTile,
  };
};
