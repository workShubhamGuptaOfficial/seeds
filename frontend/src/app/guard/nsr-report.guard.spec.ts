import { TestBed } from '@angular/core/testing';

import { NsrReportGuard } from './nsr-report.guard';

describe('NsrReportGuard', () => {
  let guard: NsrReportGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(NsrReportGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
