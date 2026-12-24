/** Cache Storage in memory: jsdom has none. Only what the app uses. */
class MemoryCache {
  private readonly entries = new Map<string, Response>();
  constructor(private readonly onPut: (url: string) => void) {}
  private readonly keyOf = (request: RequestInfo | URL) =>
    new URL(request instanceof Request ? request.url : String(request), window.location.origin).href;
  match(request: RequestInfo | URL) {
    return Promise.resolve(this.entries.get(this.keyOf(request))?.clone());
  }
  async put(request: RequestInfo | URL, response: Response) {
    const url = this.keyOf(request);
    this.onPut(url);
    this.entries.set(url, new Response(await response.text(), response));
  }
  delete(request: RequestInfo | URL) {
    return Promise.resolve(this.entries.delete(this.keyOf(request)));
  }
  keys() {
    return Promise.resolve([...this.entries.keys()].map((url) => new Request(url)));
  }
}

/** `onPut` can throw, as a full phone does. */
export function memoryCaches(onPut: (url: string) => void = () => undefined) {
  const all = new Map<string, MemoryCache>();
  return {
    open: (name: string) => {
      const cache = all.get(name) ?? new MemoryCache(onPut);
      all.set(name, cache);
      return Promise.resolve(cache);
    },
    delete: (name: string) => Promise.resolve(all.delete(name)),
    keys: () => Promise.resolve([...all.keys()]),
  };
}
