import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsrDtlsOfDisposalSeedComponent } from './nsr-dtls-of-disposal-seed.component';

describe('NsrDtlsOfDisposalSeedComponent', () => {
  let component: NsrDtlsOfDisposalSeedComponent;
  let fixture: ComponentFixture<NsrDtlsOfDisposalSeedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NsrDtlsOfDisposalSeedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NsrDtlsOfDisposalSeedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
