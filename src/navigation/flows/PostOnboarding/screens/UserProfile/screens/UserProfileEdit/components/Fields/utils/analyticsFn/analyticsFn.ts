import { AnalyticsManager, EventEnum } from '@managers';

import { Field } from './types';

export const fields = {
  Hometown: 'Hometown',
  Languages: 'Languages',
  Drinking: 'Drinking',
  Smoking: 'Smoking',
  Height: 'Height',
  'Religious Beliefs': 'Religious Beliefs',
  'Dating Intention': 'Dating Intention',
  School: 'School',
  Work: 'Work',
  'Zodiac sign': 'Zodiac sign',
  Pronouns: 'Pronouns',
};
const addTile = (field: Field, flowName: string, profileCompletion: number) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Add ${field}`,
    properties: {
      onboarding_mode: flowName,
      profile_completion_percentage: profileCompletion,
    },
  });
};

const editTile = (
  field: Field,
  hasData: boolean,
  flowName: string,
  profileCompletion: number
) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Edit ${field} Button`,
    properties: {
      hasData,
      onboarding_mode: flowName,
      profile_completion_percentage: profileCompletion,
    },
  });
};
const saveButton = (
  field: Field,
  option: string,
  flowName: string,
  profileCompletion: number,
  flow?: 'add' | 'edit'
) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Save ${field} Button`,
    properties: {
      onboarding_mode: flowName,
      profile_completion_percentage: profileCompletion,
      ...(flow ? { flow } : {}),
      ...(option.length > 0 ? { option_selected: option } : {}),
    },
  });
};
const deleteButton = (
  field: Field,
  flowName: string,
  profileCompletion: number
) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Delete ${field} Button`,
    properties: {
      onboarding_mode: flowName,
      profile_completion_percentage: profileCompletion,
    },
  });
};
const updateButton = (
  field: Field,
  flowName: string,
  profileCompletion: number
) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Update ${field} Button`,
    properties: {
      onboarding_mode: flowName,
      profile_completion_percentage: profileCompletion,
    },
  });
};
export {
  editTile as editTileAnalyticsFn,
  saveButton as saveButtonAnalyticsFn,
  deleteButton as deleteButtonAnalyticsFn,
  updateButton as updateButtonAnalyticsFn,
  addTile as addTileAnalyticsFn,
};
