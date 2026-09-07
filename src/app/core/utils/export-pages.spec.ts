import { readExportPages, exportPageSize } from './export-pages';

describe('Paginated import exports', () => {
  it('fetches all pages with the last document as cursor', async () => {
    const first = Array.from({ length: exportPageSize }, (_, id) => ({ id }));
    const load = vi
      .fn()
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce([{ id: 500 }]);
    const result = await readExportPages(load);
    expect(result).toHaveLength(501);
    expect(load).toHaveBeenNthCalledWith(1, undefined);
    expect(load).toHaveBeenNthCalledWith(2, first[499]);
    expect(result[500]).toEqual({ id: 500 });
  });
  it('handles empty and exact-page-sized collections', async () => {
    const empty = vi.fn().mockResolvedValue([]);
    expect(await readExportPages(empty)).toEqual([]);
    const load = vi
      .fn()
      .mockResolvedValueOnce(Array.from({ length: 500 }, (_, i) => i))
      .mockResolvedValueOnce([]);
    expect(await readExportPages(load)).toHaveLength(500);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('rejects a later-page failure instead of returning a partial export', async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce(Array.from({ length: 500 }, (_, i) => i))
      .mockRejectedValueOnce(new Error('unavailable'));
    await expect(readExportPages(load)).rejects.toThrow('unavailable');
  });
});
