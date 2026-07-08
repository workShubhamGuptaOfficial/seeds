import { TestBed } from '@angular/core/testing';

import { NsrGuard } from './nsr.guard';

describe('NsrGuard', () => {
  let guard: NsrGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(NsrGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
