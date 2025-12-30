/**
 * ModalQueueManager
 *
 * Global singleton that manages a queue of BottomModal instances to prevent
 * multiple modals from appearing simultaneously. All BottomModal components
 * automatically integrate with this manager.
 */

interface QueuedModal {
  id: string;
  presentFn: () => void;
}

class ModalQueueManagerClass {
  private currentModal: QueuedModal | null = null;
  private queue: QueuedModal[] = [];

  /**
   * Request to present a modal. If no modal is currently open, presents immediately.
   * Otherwise, adds to queue and will present when current modal is dismissed.
   *
   * @param id - Unique identifier for this modal instance
   * @param presentFn - Function to call to actually present the modal
   */
  requestPresent(id: string, presentFn: () => void): void {
    if (!this.currentModal) {
      // No modal is open, present immediately
      this.currentModal = { id, presentFn };
      presentFn();
    } else {
      // A modal is already open, add to queue
      // Check for duplicates to prevent the same modal being queued multiple times
      const alreadyQueued = this.queue.find((item) => item.id === id);
      if (!alreadyQueued && this.currentModal.id !== id) {
        this.queue.push({ id, presentFn });
      }
    }
  }

  /**
   * Notify that a modal has been dismissed. If there are queued modals,
   * the next one will be presented automatically after a short delay.
   *
   * @param id - ID of the modal being dismissed
   */
  notifyDismiss(id: string): void {
    // Only process if this was the currently open modal
    if (this.currentModal?.id === id) {
      this.currentModal = null;

      // Present next modal in queue if any exist
      if (this.queue.length > 0) {
        const next = this.queue.shift()!;

        // Small delay for smooth transition between modals
        setTimeout(() => {
          this.currentModal = next;
          next.presentFn();
        }, 300);
      }
    } else {
      // If not the current modal, remove from queue if present
      this.queue = this.queue.filter((item) => item.id !== id);
    }
  }

  /**
   * Clear all queued modals. Useful for cleanup scenarios.
   * Does not affect the currently open modal.
   */
  clearQueue(): void {
    this.queue = [];
  }

  /**
   * Get the current queue length (for debugging/testing)
   */
  getQueueLength(): number {
    return this.queue.length;
  }

  /**
   * Check if a modal is currently open
   */
  isModalOpen(): boolean {
    return this.currentModal !== null;
  }
}

// Export singleton instance
export const ModalQueueManager = new ModalQueueManagerClass();
