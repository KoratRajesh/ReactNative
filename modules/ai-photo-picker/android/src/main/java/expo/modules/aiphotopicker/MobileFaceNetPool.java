package schmooze.modules.aiphotopicker;

import java.io.IOException;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import android.content.Context;

public class MobileFaceNetPool {
    private final BlockingQueue<MobileFaceNet> pool;

    public MobileFaceNetPool(Context context, int poolSize) throws IOException {
        pool = new ArrayBlockingQueue<>(poolSize);
        for (int i = 0; i < poolSize; i++) {
            pool.add(new MobileFaceNet(context));
        }
    }

    public MobileFaceNet acquire() throws InterruptedException {
        return pool.take();
    }

    public void release(MobileFaceNet instance) {
        pool.offer(instance);
    }
}
