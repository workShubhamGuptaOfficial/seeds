import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2'

@Component({
  selector: 'app-seed-enforce-details',
  templateUrl: './seed-enforce-details.component.html',
  styleUrls: ['./seed-enforce-details.component.css']
})
export class SeedEnforceDetailsComponent implements OnInit {
  ngForm!: FormGroup;
  disableUpperSection;
  is_update: boolean;
  isShowForm: boolean = false;
  inventoryYearData = [
     {
      value: "2027",
      year: "2027-28",

    },
    {
      value: "2026",
      year: "2026-27",

    },
    {
      value: "2025",
      year: "2025-26",

    },
  ];
  
  isChangeMessage;
  submitted;

  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService
  ) {
    this.creatform()
  }
  creatform() {
    this.ngForm = this.fb.group({
      id: [],
      financialYear: ['', Validators.required],

      inspectorsSeedsAct1966: ['', Validators.required],
      inspectorsSeedsControlOrder1983: ['', Validators.required],
      inspectorsTotal: [0],

      newLicensesIssued: ['', Validators.required],
      licensesCancelled: ['', Validators.required],
      licensesSuspended: ['', Validators.required],
      totalLicensesAtYearEnd: ['', Validators.required],
      totalLicenses: [0],

      samplesDrawn: ['', Validators.required],
      samplesSubStandard: ['', Validators.required],
      dealersSubStandardSeed: ['', Validators.required],

      warningIssued: ['', Validators.required],
      stopSaleOrders: ['', Validators.required],
      casesFiledInCourt: ['', Validators.required],
      // totalWarning: [0, Validators.required],

      fine: ['', Validators.required],
      imprisonment: ['', Validators.required],
      convictionTotal: [0],

      casesSubJudice: ['', Validators.required],
      casesForfeiture: ['', Validators.required],
    });

    this.ngForm.controls['financialYear'].valueChanges.subscribe((newValue) => {
      if (newValue) {
        this.fetchAndData()
        this.revertDataCancelationRefresh();
        this.isShowForm = true;
      }
    });

  }
  ngOnInit(): void {
  }
  fetchAndData() {
    let data;
    let route = 'get-zsrm-enfornment-details';
    const financialYear = this.ngForm.get('financialYear')?.value;
    this.zsrmServiceService.getRequestCreator(`${route}?financial_year=${financialYear}`).subscribe((res => {
      console.log(res.Response.status_code);
      if (res.Response.status_code == 200) {
        this.is_update = true;
        data = res.Response.data[0];
        this.ngForm.patchValue({
          id: data.id,
          inspectorsSeedsAct1966: data.inspectors_seeds_act_1966,
          inspectorsSeedsControlOrder1983: data.inspectors_seeds_control_order_1983,
          inspectorsTotal: data.inspectors_total,

          newLicensesIssued: data.new_licenses_issued,
          licensesCancelled: data.licenses_cancelled,
          licensesSuspended: data.licenses_suspended ?? 0,   // payload me nahi hai
          totalLicensesAtYearEnd: data.total_licenses_at_year_end,
          totalLicenses: data.total_licenses,

          samplesDrawn: data.samples_drawn,
          samplesSubStandard: data.samples_sub_standard,
          dealersSubStandardSeed: data.dealers_sub_standard_seed,
          warningIssued: data.warning_issued,
          stopSaleOrders: data.stop_sale_orders,
          casesFiledInCourt: data.cases_filed_in_court,
          totalWarning: data.warning_issued ?? 0, // agar totalWarning same maana ja raha
          fine: data.fine,
          imprisonment: data.imprisonment,
          convictionTotal: data.conviction_total,
          casesSubJudice: data.cases_sub_judice,
          casesForfeiture: data.cases_forfeiture,
        });
      }
      if (res.Response.status_code == 201) {
        this.is_update = false
      }
    }));

  }
  num(v: any) {
    return v === null || v === undefined || v === '' ? 0 : Number(v);
  }

  mapFormToPayload(f: any) {
    return {
      id: parseInt(f.id) || '',
      financial_year: f.financialYear,
      inspectors_seeds_act_1966: this.num(f.inspectorsSeedsAct1966),
      inspectors_seeds_control_order_1983: this.num(f.inspectorsSeedsControlOrder1983),
      inspectors_total: this.num(f.inspectorsTotal),

      new_licenses_issued: this.num(f.newLicensesIssued),
      licenses_cancelled: this.num(f.licensesCancelled),
      licenses_suspended: this.num(f.licensesSuspended),
      total_licenses_at_year_end: this.num(f.totalLicensesAtYearEnd),
      total_licenses: this.num(f.totalLicenses),

      samples_drawn: this.num(f.samplesDrawn),
      samples_sub_standard: this.num(f.samplesSubStandard),
      dealers_sub_standard_seed: this.num(f.dealersSubStandardSeed),
      warning_issued: this.num(f.warningIssued),
      stop_sale_orders: this.num(f.stopSaleOrders),
      cases_filed_in_court: this.num(f.casesFiledInCourt),
      fine: this.num(f.fine),
      imprisonment: this.num(f.imprisonment),
      conviction_total: this.num(f.convictionTotal),
      cases_sub_judice: this.num(f.casesSubJudice),
      cases_forfeiture: this.num(f.casesForfeiture)
    };
  }

  sumFields(target: string, ...sources: string[]) {
    let total = 0;

    sources.forEach(key => {
      const rawVal = this.ngForm.get(key)?.value;

      // ✅ SAFE conversion
      const val = parseFloat(rawVal);

      if (!isNaN(val)) {
        total += val;
      }
    });

    // ✅ round ONLY if valid number
    const roundedTotal = Number(total.toFixed(2));

    this.ngForm.get(target)?.setValue(
      roundedTotal === 0 ? '' : roundedTotal,
      { emitEvent: false }
    );
  }

  addEnfromentData() {
    this.submitted = true;
    if (this.ngForm.invalid) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please fill form correctly</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    let route = 'modify-zsrm-enfornment-details';
    const payload = {
      enforDetailsData: this.mapFormToPayload(this.ngForm.value)
    };
    this.zsrmServiceService.postRequestCreator(route, null, payload).subscribe((res => {
      console.log(res.Response.status_code);
      if (res.Response.status_code == 200) {
        if (this.is_update) {

          Swal.fire({
            title: '<p style="font-size:25px;">Data Update Successfully</p>',
            icon: 'success',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
        } else {
          Swal.fire({
            title: '<p style="font-size:25px;">Data Save Successfully</p>',
            icon: 'success',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
        }
        this.revertDataCancelation();
      }
      if (res.Response.status_code == 201) {
        Swal.fire({
          title: '<p style="font-size:25px;">Data Already Exist</p>',
          icon: 'warning',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        })
      }
      if (res.Response.status_code == 400) {

        Swal.fire({
          title: '<p style="font-size:25px;">validation error</p>',
          icon: 'error',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        })
      }
    }));
  }

  revertDataCancelation() {
    this.isShowForm = false;
    // 1️⃣ Enable all controls (important if some are disabled)
    Object.keys(this.ngForm.controls).forEach(key => {
      this.ngForm.get(key)?.enable({ emitEvent: false });
    });

    // 2️⃣ Reset with EMPTY STRING
    this.ngForm.reset({
      id: '',
      financialYear: '',
      inspectorsSeedsAct1966: '',
      inspectorsSeedsControlOrder1983: '',
      inspectorsTotal: '',
      newLicensesIssued: '',
      licensesCancelled: '',
      licensesSuspended: '',
      totalLicensesAtYearEnd: '',
      totalLicenses: '',
      samplesDrawn: '',
      samplesSubStandard: '',
      dealersSubStandardSeed: '',
      warningIssued: '',
      stopSaleOrders: '',
      casesFiledInCourt: '',
      // totalWarning: '',
      fine: '',
      imprisonment: '',
      convictionTotal: '',
      casesSubJudice: '',
      casesForfeiture: '',
      remarks: ''
    }, { emitEvent: false });

    // 3️⃣ Hide validation errors
    this.ngForm.markAsPristine();
    this.ngForm.markAsUntouched();

    // 4️⃣ Re-disable calculated fields (if any)
    this.ngForm.get('inspectorsTotal')?.disable({ emitEvent: false });
    this.ngForm.get('totalLicenses')?.disable({ emitEvent: false });
    this.ngForm.get('convictionTotal')?.disable({ emitEvent: false });


  }

  revertDataCancelationRefresh() {
    const year = this.ngForm.get('financialYear')?.value;
    this.ngForm.reset({}, { emitEvent: false });
    this.ngForm.get('financialYear')?.setValue(year, { emitEvent: false });
  }


  validateDecimal(event: any): void {
    const input = event.target as HTMLInputElement;
    const regex = /^[0-9]+(\.[0-9]{0,2})?$/;

    const newValue = input.value + event.key;
    if (!regex.test(newValue) || (event.key === '.' && input.value.includes('.'))) {
      event.preventDefault();
    }
  }
  allowOnlyInteger(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];

    if (allowedKeys.includes(event.key)) {
      return;
    }

    // allow only 0–9
    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
    }
  }
  blockNonIntegerPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';

    if (!/^[0-9]+$/.test(pastedText)) {
      event.preventDefault();
    }
  }

  formatDecimal(controlName: string) {
    let value = this.ngForm.get(controlName)?.value;
    if (value === null || value === '') {
      return;
    }
    // remove invalid characters (allow digits + one dot)
    value = value.toString().replace(/[^0-9.]/g, '');
    // allow only one dot
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts[1];
    }
    // limit decimal to 2 places
    if (parts[1]?.length > 2) {
      value = parts[0] + '.' + parts[1].substring(0, 2);
    }
    // max limit check
    const numericValue = Number(value);
    if (numericValue > 9999999999.99) {
      value = '9999999999.99';
    }
    this.ngForm.get(controlName)?.setValue(value, { emitEvent: false });
  }

}

