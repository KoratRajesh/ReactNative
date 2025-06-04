package com.schmoozeapps.schmooze


import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Log;

import androidx.annotation.Nullable;

import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.CatalystInstance;
import com.facebook.react.bridge.JavaScriptContextHolder;
import com.facebook.react.bridge.JavaScriptModule;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.UIManager;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.turbomodule.core.interfaces.CallInvokerHolder;
import com.facebook.react.turbomodule.core.interfaces.TurboModule;

import com.google.mediapipe.framework.MediaPipeException;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.genai.multimodal.MultiModalExecutor;
import com.google.mediapipe.tasks.genai.multimodal.MultiModalResult;
import java.io.File;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

public class Gemma3nModule extends ReactApplicationContext implements TurboModule {
    private static final String MODEL_PATH = "gemma3n_e2b.tflite";
    private MultiModalExecutor multiModalExecutor;

    public Gemma3nModule(ReactApplicationContext context) {
        super(context);
        initializeModel();
    }

//    @Override
    public String getName() {
        return "Gemma3nModule";
    }

    private void initializeModel() {
        try {
            BaseOptions baseOptions = BaseOptions.builder()
                    .setModelAssetPath(MODEL_PATH)
                    .build();
            MultiModalExecutor.ExecutorOptions options =
                    MultiModalExecutor.ExecutorOptions.builder()
                            .setBaseOptions(baseOptions)
                            .build();
            multiModalExecutor = MultiModalExecutor.createFromOptions(this, options);
        } catch (MediaPipeException e) {
            Log.e("Gemma3nModule", "Failed to initialize model: " + e.getMessage());
        }
    }

    public void evaluatePhotosWithPrompt(ReadableArray photoPaths, String prompt, Promise promise) {
        try {
            List<String> paths = new ArrayList<>();
            for (int i = 0; i < photoPaths.size(); i++) {
                paths.add(photoPaths.getString(i));
            }

            String bestPhoto = null;
            float bestScore = -1;
            String bestReason = "No photos evaluated";

            for (String path : paths) {
                File file = new File(path.replace("file://", ""));
                if (!file.exists()) {
                    Log.w("Gemma3nModule", "File not found: " + path);
                    continue;
                }
                Bitmap bitmap = BitmapFactory.decodeFile(file.getAbsolutePath());
                if (bitmap == null) {
                    Log.w("Gemma3nModule", "Failed to decode bitmap: " + path);
                    continue;
                }

                // Resize image to 512x512 for faster processing
                Bitmap resizedBitmap = Bitmap.createScaledBitmap(bitmap, 512, 512, true);

                // Combine image and text prompt for Gemma 3n
                MultiModalResult result = multiModalExecutor.process(resizedBitmap, prompt);

                float score = evaluatePhoto(result, prompt);
                if (score > bestScore) {
                    bestScore = score;
                    bestPhoto = path;
                    bestReason = parseReason(result, prompt);
                }
            }

            if (bestPhoto == null) {
                promise.reject("ERROR", "No valid photos found");
                return;
            }

            WritableMap resultMap = new WritableNativeMap();
            resultMap.putString("bestPhoto", bestPhoto);
            resultMap.putString("reason", bestReason);
            resultMap.putDouble("score", bestScore);
            promise.resolve(resultMap);
        } catch (Exception e) {
            Log.e("Gemma3nModule", "Error evaluating photos: " + e.getMessage());
            promise.reject("ERROR", "Failed to evaluate photos: " + e.getMessage());
        }
    }

    private float evaluatePhoto(MultiModalResult result, String prompt) {
        // Parse multimodal output for dating app criteria
        float smileScore = 0.0f;
        float lightingScore = 0.0f;
        float clarityScore = 0.0f;
        float backgroundScore = 0.0f;

        // Assume result contains classifications for image + prompt
        for (Classification classification : result.classifications()) {
            String label = classification.categoryName().toLowerCase();
            float score = classification.score();

            if (label.contains("smile") || label.contains("positive_expression")) {
                smileScore = Math.max(smileScore, score);
            } else if (label.contains("lighting") || label.contains("well_lit")) {
                lightingScore = Math.max(lightingScore, score);
            } else if (label.contains("clarity") || label.contains("sharpness")) {
                clarityScore = Math.max(clarityScore, score);
            } else if (label.contains("background") || label.contains("clean_background")) {
                backgroundScore = Math.max(backgroundScore, score);
            }
        }

        // Weighted average for dating app photo
        // Smile: 40%, Lighting: 30%, Clarity: 20%, Background: 10%
        return (0.4f * smileScore) + (0.3f * lightingScore) + (0.2f * clarityScore) + (0.1f * backgroundScore);
    }

    private String parseReason(MultiModalResult result, String prompt) {
        StringBuilder reason = new StringBuilder("Selected for: ");
        List<String> reasons = new ArrayList<>();

        for (Classification classification : result.classifications()) {
            String label = classification.categoryName().toLowerCase();
            float score = classification.score();

            if (score > 0.7f) {
                if (label.contains("smile") || label.contains("positive_expression")) {
                    reasons.add("a confident smile");
                } else if (label.contains("lighting") || label.contains("well_lit")) {
                    reasons.add("great lighting");
                } else if (label.contains("clarity") || label.contains("sharpness")) {
                    reasons.add("sharp and clear details");
                } else if (label.contains("background") || label.contains("clean_background")) {
                    reasons.add("a clean and appealing background");
                }
            }
        }

        if (reasons.isEmpty()) {
            return "Selected as the best available photo";
        }

        return reason.append(String.join(", ", reasons)).toString();
    }

    @Override
    public <T extends JavaScriptModule> T getJSModule(Class<T> aClass) {
        return null;
    }

    @Override
    public <T extends NativeModule> boolean hasNativeModule(Class<T> aClass) {
        return false;
    }

    @Override
    public Collection<NativeModule> getNativeModules() {
        return Collections.emptyList();
    }

    @Nullable
    @Override
    public <T extends NativeModule> T getNativeModule(Class<T> aClass) {
        return null;
    }

    @Nullable
    @Override
    public NativeModule getNativeModule(String s) {
        return null;
    }

    @Override
    public CatalystInstance getCatalystInstance() {
        return null;
    }

    @Override
    public boolean hasActiveCatalystInstance() {
        return false;
    }

    @Override
    public boolean hasActiveReactInstance() {
        return false;
    }

    @Override
    public boolean hasCatalystInstance() {
        return false;
    }

    @Override
    public boolean hasReactInstance() {
        return false;
    }

    @Override
    public void destroy() {

    }

    @Override
    public void handleException(Exception e) {

    }

    @Override
    public boolean isBridgeless() {
        return false;
    }

    @Nullable
    @Override
    public JavaScriptContextHolder getJavaScriptContextHolder() {
        return null;
    }

    @Nullable
    @Override
    public CallInvokerHolder getJSCallInvokerHolder() {
        return null;
    }

    @Nullable
    @Override
    public UIManager getFabricUIManager() {
        return null;
    }

    @Nullable
    @Override
    public String getSourceURL() {
        return "";
    }

    @Override
    public void registerSegment(int i, String s, Callback callback) {

    }

    @Override
    public void initialize() {

    }

    @Override
    public void invalidate() {

    }
}