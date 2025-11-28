// Reexport the native module. On web, it will be resolved to AiPhotoPickerModule.web.ts
// and on native platforms to AiPhotoPickerModule.ts
export { default } from './src/AiPhotoPickerModule';
export { default as AiPhotoPickerView } from './src/AiPhotoPickerView';
export * from  './src/AiPhotoPicker.types';
