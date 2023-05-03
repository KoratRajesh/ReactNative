class Node<T> {
  private _value: T;
  public get value() {
    return this._value;
  }
  public set value(newValue: T) {
    this._value = newValue;
  }

  private _prev: Node<T> | null = null;
  public get prev() {
    return this._prev;
  }
  public set prev(newPrev: Node<T> | null) {
    this._prev = newPrev;
  }

  private _next: Node<T> | null = null;
  public get next() {
    return this._next;
  }
  public set next(newNext: Node<T> | null) {
    this._next = newNext;
  }

  constructor(
    data: T,
    nodes?: {
      prev?: Node<T> | null;
      next?: Node<T> | null;
    }
  ) {
    this._value = data;
    if (nodes) {
      this._prev = nodes.prev ?? null;
      this._next = nodes.next ?? null;
    }
  }
}

class Queue<T> {
  private _first: Node<T> | null = null;
  public get first() {
    return this._first?.value;
  }
  public get firstNode() {
    return this._first;
  }

  private _last: Node<T> | null = null;
  public get last() {
    return this._last?.value;
  }
  public get lastNode() {
    return this._last;
  }

  private _length = 0;
  public get length() {
    return this._length;
  }

  constructor(data?: Array<T> | Queue<T>) {
    if (data) {
      if (Array.isArray(data)) {
        this.addItems.bind(this)(data);
      } else {
        data.forEach((item) => {
          this.addLast.bind(this)(item);
        });
      }
    }
  }

  public addItems(data: Array<T>) {
    data.forEach((item) => {
      this.addLast.bind(this)(item);
    });
  }

  public addFirst(item: T) {
    const node = new Node(item);
    if (this._first) {
      node.next = this._first;
      this._first.prev = node;
    } else {
      this._last = node;
    }

    this._first = node;
    this._length += 1;
  }

  public addLast(item: T) {
    const node = new Node(item);
    if (this._last) {
      node.prev = this._last;
      this._last.next = node;
    } else {
      this._first = node;
    }

    this._last = node;
    this._length += 1;
  }

  public removeFirst() {
    const first = this._first;
    if (!first) {
      return;
    }

    if (!first.next && !first.prev) {
      this._first = null;
      this._last = null;
    } else {
      const next = first.next;
      next!.prev = null;
      first.next = null;
      this._first = next;
    }

    this._length -= 1;
    return first.value;
  }

  public removeLast() {
    const last = this._last;
    if (!last) {
      return;
    }

    if (!last.next && !last.prev) {
      this._first = null;
      this._last = null;
    } else {
      const prev = last.prev;
      prev!.next = null;
      last.next = null;
      this._last = prev;
    }

    this._length -= 1;
    return last.value;
  }

  public find(callback: (item: T, index: number) => boolean) {
    let iterator = this._first;
    if (!iterator) {
      return;
    }

    let index = 0;
    while (iterator) {
      const isTarget = callback(iterator.value, index);
      if (isTarget) {
        return iterator.value;
      }

      ++index;
      iterator = iterator.next;
    }

    return;
  }

  public forEach(callback: (item: T, index: number) => void) {
    let iterator = this._first;
    if (!iterator) {
      return;
    }

    let index = 0;
    while (iterator) {
      callback(iterator.value, index);
      ++index;
      iterator = iterator.next;
    }
  }

  public map<O>(callback: (item: T, index: number) => O) {
    const results: O[] = [];

    this.forEach.bind(this)((item, index) => {
      const outputItem = callback(item, index);
      results.push(outputItem);
    });

    return results;
  }

  public toArray() {
    const array = this.map.bind(this)((item) => item);
    return array;
  }
}

export default Queue;
