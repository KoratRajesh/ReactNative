import { describe, expect, it } from '@jest/globals';

import { Queue } from './Queue';

describe('UTILS: Queue data structure', () => {
  it('can be created from input array with same length', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    expect(queue).toHaveLength(data.length);
  });

  it('can iterate over inserted elements', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    queue.forEach((item, index) => {
      expect(item).toEqual(expect.anything());
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThanOrEqual(data.length);
    });
  });

  it('can be created from input array with elements in same order', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    queue.forEach((item, index) => {
      expect(item).toBe(data[index]);
    });
  });

  it('returns the correct first value', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    expect(queue.first).toBe(1);
  });

  it('can insert new element to the beginning', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);
    queue.addFirst(0);
    expect(queue.first).toBe(0);
  });

  it('can remove first element from the list', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    const first = queue.removeFirst();
    expect(first).toEqual(data[0]);
    expect(queue).toHaveLength(data.length - 1);
  });

  it('returns the correct last value', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    expect(queue.last).toBe(4);
  });

  it('can append new element to the end', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);
    queue.addLast(5);
    expect(queue.last).toBe(5);
  });

  it('can append list of elements to the end', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    const newData = [5, 6, 7];
    queue.addItems(newData);

    queue.forEach((item, index) => {
      if (index >= data.length) {
        expect(item).toBe(newData[index - data.length]);
      }
    });
  });

  it('can remove last element from the list', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    const first = queue.removeLast();
    expect(first).toEqual(data[data.length - 1]);
    expect(queue).toHaveLength(data.length - 1);
  });

  it('can map inserted values into array of anything', () => {
    const data = [1, 2, 3, 4];
    const dataDoubled = data.map((item) => item * 2);

    const queue = new Queue(data);
    const mappedData = queue.map((item, index) => {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThanOrEqual(data.length);

      return item * 2;
    });

    expect(mappedData).toEqual(dataDoubled);
  });

  it('can return inserted values as an array', () => {
    const data = [1, 2, 3, 4];
    const queue = new Queue(data);

    const arrayFromQueue = queue.toArray();

    expect(arrayFromQueue).toEqual(data);
  });
});
