package schmooze.modules.aiphotopicker;
import java.io.IOException;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import android.content.res.AssetManager;

public class MobileFaceNetPool {
    private final BlockingQueue<MobileFaceNet> pool;

    public MobileFaceNetPool(AssetManager assetManager, int poolSize) throws IOException {
        pool = new ArrayBlockingQueue<>(poolSize);
        for (int i = 0; i < poolSize; i++) {
            pool.add(new MobileFaceNet(assetManager));
        }
    }

    public MobileFaceNet acquire() throws InterruptedException {
        return pool.take();
    }

    public void release(MobileFaceNet instance) {
        pool.offer(instance);
    }
} 
