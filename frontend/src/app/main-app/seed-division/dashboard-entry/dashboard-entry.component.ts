import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-dashboard-entry',
  templateUrl: './dashboard-entry.component.html',
  styleUrls: ['./dashboard-entry.component.css']
})

export class DashboardEntryComponent implements OnInit {
  ngForm!: FormGroup;
  rows: any = [];
  financialYear: any = [];
  implementingAgencyList: any = [];
  seasonList: any = [];
  cropgroupList: any = [];
  cropNameList: any = [];
  varietyList: any = [];
  isEdit: Boolean = false;
  rowId: any = '';
  stateList: any;
  dataList: any = []
  isResetting: any = []

  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
    private seedServiceService: SeedServiceService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    this.getAllState();
    this.getSeason();
    this.getpageData();
    this.ngForm.get('year')?.valueChanges.subscribe(() => {
      this.getpageData();
    });

    this.ngForm.get('season')?.valueChanges.subscribe(() => {
      this.getpageData();
    });

    this.ngForm.get('state_code')?.valueChanges.subscribe(() => {
      this.getpageData();
    });
  }

  setupFormListeners() {

    this.ngForm.get('year')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((prev, curr) =>
          JSON.stringify(prev) === JSON.stringify(curr)
        ),
        filter(() => !this.isResetting) // skip if reset is in progress
      )
      .subscribe((value) => {
        if (value && value.length > 0) {
          this.getpageData();
        }
      });


  }

  createForm() {
    this.ngForm = this.fb.group({
      year: [null, [Validators.required]],
      season: ['K', [Validators.required]],
      state_code: [null, [Validators.required]],
      aval: [0, [Validators.required]],
      req: [0, [Validators.required]]
    });
  }

  resetField() {
    this.ngForm.patchValue({
      req: 0,
      aval: 0,
      state_code: null,
      year: null
    });
    this.ngForm.get('year')?.enable();
    this.ngForm.get('season')?.enable();
    this.ngForm.get('state_code')?.enable();

  }

  selectYear() {
    this.ngForm.patchValue({
      season: 'K',
      state_code: null,
      req: 0,
      aval: 0,
    });
    this.isEdit = false;

  }

  selectSeason() {
    this.ngForm.patchValue({
      state_code: null,
      req: 0,
      aval: 0,
    });

  }

  async onEditForm(row: any) {
    this.rowId = row.id;
    this.isEdit = true;

    this.ngForm.patchValue({
      year: row.year,
      state_code: row.state_code,
      req: row.req,
      season: row.season_code,
      aval: row.aval
    });
    this.ngForm.get('year')?.disable();
    this.ngForm.get('season')?.disable();
    this.ngForm.get('state_code')?.disable();

  }

  validateDecimal(event: any): void {

    const input = event.target as HTMLInputElement;
    const regex = /^[0-9]+(\.[0-9]{0,2})?$/;

    const newValue = input.value + event.key;
    if (!regex.test(newValue) || (event.key === '.' && input.value.includes('.'))) {
      event.preventDefault();
    }
  }

  onSubmitForm() {
    if (!this.ngForm.value.year || !this.ngForm.value.season || !this.ngForm.value.state_code) {
      Swal.fire({
        title: 'Please select all fields',

        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });

      return;
    }
    const data = {
      year: this.ngForm.value.year,
      season: this.ngForm.value.season,
      state_code: this.ngForm.value.state_code,
      req: this.ngForm.value.req,
      aval: this.ngForm.value.aval
    };

    const apiUrl = this.isEdit
      ? `update-seed-avl-state-wise?id=${this.rowId}`
      : 'add-seed-avl-state-wise';

    this.seedServiceService.postRequestCreator(apiUrl, '', data).subscribe({
      next: (res) => {


        if (res.EncryptedResponse.status_code === 201) {
          Swal.fire({
            title: `<p style="font-size:25px;">
            ${this.isEdit ? 'Data updated successfully.' : 'Data saved successfully.'}
          </p>`,
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });

          this.getpageData()
          this.resetField();
          this.isEdit = false;
        } else {

          if (res.EncryptedResponse.status_code === 204) {
            Swal.fire({
              title: 'Already Exists',
              text: 'Data already exists.',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
          } else {
            Swal.fire({
              title: 'Error',
              text: 'Something went wrong.',
              icon: 'error',
              confirmButtonColor: '#E97E15'
            });
          }
        }
      },
      error: (err) => {
        console.error(err);
        Swal.fire({
          title: 'Error',
          text: 'Something went wrong',
          icon: 'error'
        });
      }
    });
  }

  onDeleteForm(row: any) {
    this.seedServiceService.getRequestCreator(`delete-seed-avl-state-wise?id=${row.id}`, '').subscribe({
      next: (res => {

        if (res.EncryptedResponse.status_code == 200) {
          Swal.fire({
            title: `<p style="font-size:25px;">
            Data Delete Successfully
          </p>`,
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });
          this.getpageData()
        } else {
          Swal.fire({
            title: 'Error',
            text: res.Response.data.message,
            icon: 'error'
          });
        }
      }),
      error: (err => {
        console.log(err)
        Swal.fire({
          title: 'Error',
          text: 'Something went wrong',
          icon: 'error'
        });
      })
    })
  }

  getFinancialYear() {
    this.zsrmServiceService.getRequestCreator('get-nsr-year', '').subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          console.log("Y")
          this.financialYear = res.Response.data;
          this.getpageData()

        } else {
          Swal.fire({
            title: 'Error',
            text: res.Response.data.message,
            icon: 'error'
          });
        }
      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  getSeason() {
    this.zsrmServiceService.getRequestCreator('get-nsr-season', '').subscribe({
      next: (res => {
        // this.cropDropdownList=res.data;
        if (res.Response.status_code == 200) {
          console.log("Seas")
          this.seasonList = res.Response.data;


        } else {
          Swal.fire({
            title: 'Error',
            text: res.Response.message,
            icon: 'error'
          });
        }

      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  getAllState() {
    this.zsrmServiceService.getRequestCreator('get-all-state-name-report').subscribe({
      next: (res => {
        this.stateList = res.data;
        this.getpageData()
      }),

      error: (err => {
        console.log(err)
      })
    })
  }

  resetForm() {
    this.ngForm.patchValue({
      year: null,
      state_code: null,
      season: 'K',

    })
    this.cropNameList = [];
    this.varietyList = [];
    // this.getList();
    this.rows = [];
  }

  getpageData() {
    const payload = {
      year: this.ngForm.get('year')?.value,
      season: this.ngForm.get('season')?.value,
      state_code: this.ngForm.get('state_code')?.value,
    };

    this.seedServiceService.getPlansInfo('get-seed-avl-state-wise', '', payload)
      .then((res: any) => {
        console.log(res, 'response');

        if (res?.EncryptedResponse?.status_code === 200) {
          this.rows = res.EncryptedResponse.data || [];
        } else {
          this.rows = [];

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: res?.EncryptedResponse?.message || 'Failed to load data.'
          });
        }
      })
      .catch((err: any) => {
        console.error(err);

        this.rows = [];

        Swal.fire({
          icon: 'error',
          title: 'Server Error',
          text: 'Something went wrong. Please try again.'
        });
      });
  }

}
