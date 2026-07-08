import { TestBed } from '@angular/core/testing';

import { BreederBrGuard } from './breeder-br.guard';

describe('BreederBrGuard', () => {
  let guard: BreederBrGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(BreederBrGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
