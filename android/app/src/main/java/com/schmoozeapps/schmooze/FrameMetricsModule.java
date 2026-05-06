package com.schmoozeapps.schmooze;

import android.os.Handler;
import android.os.Looper;
import android.util.SparseIntArray;

import androidx.annotation.NonNull;
import androidx.core.app.FrameMetricsAggregator;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Native module that collects Android frame rendering times using FrameMetricsAggregator —
 * the same underlying API that Google Play Console uses to compute slow/frozen frame rates.
 *
 * Every 5 seconds it reads the accumulated frame data, classifies each frame as
 * normal / slow / frozen, computes percentiles, then fires an "onSlowFrames" event
 * to JS so the OTel layer can record a trace span.
 *
 * Requires API 26+ (minSdk in this project is 26, so no version guard needed).
 */
public class FrameMetricsModule extends ReactContextBaseJavaModule implements LifecycleEventListener {

    // The name JS uses to access this module via NativeModules.FrameMetrics
    public static final String NAME = "FrameMetrics";

    // Event name JS listens for via NativeEventEmitter
    private static final String EVENT_SLOW_FRAMES = "onSlowFrames";

    // How often we drain the aggregator and push a batch to JS.
    // 5 s is a good balance: short enough to catch jank bursts during a screen interaction,
    // long enough that we're not flooding the OTel pipeline with micro-batches.
    private static final long REPORT_INTERVAL_MS = 5_000L;

    // Google Play Console definition of a "slow frame":
    // any frame that takes longer than one vsync period at 60 fps (1000 ms / 60 ≈ 16 ms).
    // Frames between 16 ms and 700 ms are counted as slow.
    private static final int SLOW_FRAME_MS = 16;

    // Google Play Console definition of a "frozen frame":
    // any frame whose total render time exceeds 700 ms — visibly hangs the UI.
    // These are a strict subset of slow frames and tracked separately because
    // they indicate severe jank rather than just missed vsyncs.
    private static final int FROZEN_FRAME_MS = 700;

    // FrameMetricsAggregator attaches a Window.OnFrameMetricsAvailableListener to the
    // current activity's window and accumulates per-frame timing into a SparseIntArray
    // histogram (key = duration in ms, value = number of frames at that duration).
    private FrameMetricsAggregator aggregator;

    // All FrameMetricsAggregator calls (add/remove/getMetrics/reset) must happen on
    // the main thread. We use the main looper handler both for the recurring report
    // and to ensure those calls never run on a background thread.
    private final Handler handler = new Handler(Looper.getMainLooper());

    // Guard flag so onHostResume doesn't double-attach the aggregator if called twice
    // (e.g. activity comes back from a dialog without going through onHostPause).
    private boolean isRunning = false;

    // Self-rescheduling runnable: collects the current batch, emits to JS,
    // then re-posts itself for the next interval — stops when isRunning is false.
    private final Runnable reportRunnable = new Runnable() {
        @Override
        public void run() {
            if (!isRunning) return;
            collectAndEmit();
            handler.postDelayed(this, REPORT_INTERVAL_MS);
        }
    };

    public FrameMetricsModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    @NonNull
    public String getName() {
        return NAME;
    }

    /**
     * Called once after the React bridge is ready.
     * We register as a lifecycle listener here so we know when the activity
     * moves between foreground/background states.
     */
    @Override
    public void initialize() {
        super.initialize();
        getReactApplicationContext().addLifecycleEventListener(this);
    }

    /**
     * App came to the foreground (Activity.onResume).
     * We attach the aggregator to the window now — before this point there is
     * no window to listen on, so attaching earlier would be a no-op or crash.
     */
    @Override
    public void onHostResume() {
        if (getCurrentActivity() == null || isRunning) return;

        // TOTAL_DURATION tells the aggregator to record the full end-to-end frame time
        // (layout + draw + sync + command issue). This is the same metric Play Console uses.
        // Other available flags (INPUT_DURATION, DRAW_DURATION, etc.) break the frame into
        // pipeline stages, but we only need the total to match Play's slow/frozen definitions.
        aggregator = new FrameMetricsAggregator(FrameMetricsAggregator.TOTAL_DURATION);
        aggregator.add(getCurrentActivity());

        isRunning = true;
        handler.postDelayed(reportRunnable, REPORT_INTERVAL_MS);
    }

    /**
     * App went to the background (Activity.onPause).
     * We detach the aggregator and cancel the pending report so we don't
     * collect frames while the screen is off or another app is in front.
     * Any frames already in the buffer since the last reset are discarded —
     * they would be partial and skew percentiles.
     */
    @Override
    public void onHostPause() {
        isRunning = false;
        handler.removeCallbacks(reportRunnable);
        if (aggregator != null) {
            try {
                // remove() detaches the OnFrameMetricsAvailableListener from the window.
                // It can throw if the activity is already finishing, so we swallow that.
                aggregator.remove(getCurrentActivity());
            } catch (Exception ignored) {}
            aggregator = null;
        }
    }

    /** Activity is being destroyed — treat the same as pause to clean up. */
    @Override
    public void onHostDestroy() {
        onHostPause();
    }

    /**
     * Drains the aggregator's histogram for the last interval, classifies frames,
     * computes percentiles, then fires the JS event.
     *
     * How the histogram works:
     *   FrameMetricsAggregator internally builds a SparseIntArray where:
     *     key   = frame render duration in whole milliseconds
     *     value = number of frames that took exactly that many milliseconds
     *
     *   Example entry: { 14 → 120, 17 → 8, 22 → 3, 800 → 1 }
     *   means 120 normal frames (14 ms each), 8 slow frames (17 ms), etc.
     */
    private void collectAndEmit() {
        if (aggregator == null) return;

        SparseIntArray[] metrics;
        try {
            // getMetrics() returns an array indexed by metric type.
            // We only asked for TOTAL_DURATION, so only index TOTAL_INDEX is populated.
            // This call can throw if the aggregator was removed concurrently.
            metrics = aggregator.getMetrics();
        } catch (Exception e) {
            return;
        }

        if (metrics == null) return;

        // TOTAL_INDEX = 0 — the histogram of total end-to-end frame durations.
        SparseIntArray frameTimes = metrics[FrameMetricsAggregator.TOTAL_INDEX];
        if (frameTimes == null) return;

        int totalFrames = 0;
        int slowFrames = 0;
        int frozenFrames = 0;

        // Expanded list of individual durations used for percentile calculation.
        // We expand the histogram (e.g. 120 frames at 14 ms → add 14 to the list 120 times)
        // so standard index-based percentile math works without a weighted-median algorithm.
        List<Integer> durations = new ArrayList<>();

        for (int i = 0; i < frameTimes.size(); i++) {
            int durationMs = frameTimes.keyAt(i);  // render time bucket in ms
            int count      = frameTimes.valueAt(i); // how many frames landed in that bucket

            totalFrames += count;

            // Expand bucket into individual entries for percentile sorting
            for (int j = 0; j < count; j++) {
                durations.add(durationMs);
            }

            // Classify: frozen frames are the worst subset of slow frames.
            // We check frozen first so a 900 ms frame isn't double-counted as slow.
            if (durationMs > FROZEN_FRAME_MS) {
                frozenFrames += count;
            } else if (durationMs > SLOW_FRAME_MS) {
                slowFrames += count;
            }
            // Frames <= 16 ms are normal — no counter needed.
        }

        // If nothing was rendered this window, or every frame was smooth, skip the event.
        // This avoids sending empty/clean spans to OTel during idle screens.
        if (totalFrames == 0 || (slowFrames == 0 && frozenFrames == 0)) {
            aggregator.reset();
            return;
        }

        // reset() clears the histogram so the next collection window starts fresh.
        // Must be called AFTER we've read the data — calling it before would wipe everything.
        aggregator.reset();

        // Sort ascending so index-based percentile lookup is O(1)
        Collections.sort(durations);

        WritableMap params = Arguments.createMap();
        params.putInt("totalFrames", totalFrames);
        params.putInt("slowFrames", slowFrames);
        params.putInt("frozenFrames", frozenFrames);

        // p50 / p95 / p99 let the OTel backend show both typical and tail frame latency.
        // e.g. p50=14ms (most frames fine), p99=750ms (worst-case is frozen) reveals
        // a spike invisible in the averages.
        params.putDouble("p50Ms", percentile(durations, 50));
        params.putDouble("p95Ms", percentile(durations, 95));
        params.putDouble("p99Ms", percentile(durations, 99));

        // Wall-clock time of this batch so the OTel span can be correlated with
        // other signals (screen transitions, API calls) at the same timestamp.
        params.putDouble("timestamp", System.currentTimeMillis());

        // Emit to JS via the React Native event bridge.
        // JS picks this up with NativeEventEmitter.addListener("onSlowFrames", ...)
        getReactApplicationContext()
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit(EVENT_SLOW_FRAMES, params);
    }

    /**
     * Nearest-rank percentile on a pre-sorted list.
     *
     * Formula: index = floor( (p / 100) * (n - 1) )
     *   p=50, n=100 → index 49  (median of 100 values)
     *   p=95, n=100 → index 94  (5 % of frames were worse than this)
     *   p=99, n=100 → index 98  (1 % of frames were worse than this)
     *
     * We use (n - 1) instead of n so that p=100 returns the last element,
     * not an out-of-bounds index.
     */
    private double percentile(List<Integer> sorted, int p) {
        if (sorted.isEmpty()) return 0;
        int idx = (int) Math.min((p / 100.0) * (sorted.size() - 1), sorted.size() - 1);
        return sorted.get(idx);
    }

    /**
     * Called when the React bridge is torn down (app killed or dev reload).
     * We must detach the aggregator here as well, otherwise the window listener
     * leaks and can cause a crash on the next activity start.
     */
    @Override
    public void invalidate() {
        super.invalidate();
        onHostPause();
        getReactApplicationContext().removeLifecycleEventListener(this);
    }
}
