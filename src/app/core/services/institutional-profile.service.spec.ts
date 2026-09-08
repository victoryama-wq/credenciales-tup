import { TestBed } from '@angular/core/testing';
import {
  InstitutionalProfileService,
  INSTITUTIONAL_PROFILE_READER,
} from './institutional-profile.service';

describe('Current profile reads for printing', () => {
  const readCurrentProfile = vi.fn();
  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: INSTITUTIONAL_PROFILE_READER, useValue: readCurrentProfile }],
    });
  });
  afterEach(() => vi.useRealTimers());
  const service = () => TestBed.inject(InstitutionalProfileService);
  const snapshot = (data: unknown) => ({ exists: () => !!data, data: () => data, id: 'test' });

  it('normalizes the lookup and fetches fresh server data on every print', async () => {
    readCurrentProfile.mockResolvedValue(snapshot({ career: 'Derecho' }));
    expect((await service().getProfileForPrint(' TUP9999@tecplayacar.edu.mx '))?.career).toBe(
      'Derecho',
    );
    expect(readCurrentProfile).toHaveBeenCalledWith('tup9999@tecplayacar.edu.mx');
    readCurrentProfile.mockResolvedValue(snapshot({ career: 'Turismo' }));
    expect((await service().getProfileForPrint('tup9999@tecplayacar.edu.mx'))?.career).toBe(
      'Turismo',
    );
    expect(readCurrentProfile).toHaveBeenCalledTimes(2);
  });

  it('distinguishes a missing profile from failure instead of silently using stale data', async () => {
    readCurrentProfile.mockResolvedValue(snapshot(null));
    expect(await service().getProfileForPrint('tup9999@tecplayacar.edu.mx')).toBeNull();
    readCurrentProfile.mockRejectedValue(new Error('Sin conexión'));
    await expect(service().getProfileForPrint('tup9999@tecplayacar.edu.mx')).rejects.toThrow(
      'Sin conexión',
    );
  });

  it('bounds a stalled lookup to 15 seconds and cleans up its timer', async () => {
    vi.useFakeTimers();
    readCurrentProfile.mockImplementation(() => new Promise(() => {}));
    const pending = expect(
      service().getProfileForPrint('tup9999@tecplayacar.edu.mx'),
    ).rejects.toThrow('Revisa la conexión');
    await vi.advanceTimersByTimeAsync(15000);
    await pending;
    expect(vi.getTimerCount()).toBe(0);
  });
});
