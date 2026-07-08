
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-quarterly-released-smsp',
  templateUrl: './quarterly-released-smsp.component.html',
  styleUrls: ['./quarterly-released-smsp.component.css']
})

export class QuarterlyReleasedSmspComponent implements OnInit {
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

  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
    private seedServiceService: SeedServiceService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    this.getList();
  }

  createForm() {
    this.ngForm = this.fb.group({
      year: [null, [Validators.required]],
      quater_1: [0, [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      quater_2: [0, [Validators.pattern(/^\d{2}$/), Validators.required]],
      quater_3: [0, [Validators.pattern(/^\d{2}$/), Validators.required]],
      quater_4: [0, [Validators.pattern(/^\d{2}$/), Validators.required]],
    });
  }

  resetField() {
    this.ngForm.patchValue({
      quater_1: 0,
      quater_2: 0,
      quater_3: 0,
      quater_4: 0
    });
  }

  selectYear() {
    this.ngForm.patchValue({
      quater_1: 0,
      quater_2: 0,
      quater_3: 0,
      quater_4: 0
    });
    this.isEdit = false;
    this.getList()
  }

  async onEditForm(row: any) {

    this.rowId = row.id;
    this.isEdit = true;
    this.ngForm.patchValue({
      year: row.year,
      quater_1: row.quater_1,
      quater_2: row.quater_2,
      quater_3: row.quater_3,
      quater_4: row.quater_4,
    });
    this.ngForm.get('year')?.disable();
  }

  onSubmitForm() {
    if (!this.ngForm.value.year) {
      Swal.fire({
        title: 'Please select all fields',

        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });

      return;
    }
    const data = this.ngForm.value;
    const api = this.isEdit
      ? `update-seed-avl-quaterly-wise?id=${this.rowId}`
      : 'add-seed-avl-quaterly-wise';

    const payload = this.isEdit
      ? { id: this.rowId, ...data }
      : data;

    this.seedServiceService
      .postRequestCreator(api, '', payload)
      .subscribe({
        next: (res) => {
          const status = res?.EncryptedResponse?.status_code;

          if (status === 201) {
            Swal.fire({
              title: 'Success',
              text: this.isEdit
                ? 'Data updated successfully'
                : 'Data saved successfully',
              icon: 'success'
            });

            this.resetField();
            this.isEdit = false;
            this.getList();
          }
          else if (status === 204) {
            Swal.fire({
              title: 'Already Exists',
              text: 'Data already exists.',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
          }
          else {
            Swal.fire({
              title: 'Error',
              text: 'Something went wrong.',
              icon: 'error',
              confirmButtonColor: '#E97E15'
            });
          }
        },

        error: (err) => {
          Swal.fire({
            title: 'Error',
            text:
              err?.error?.message ||
              err?.Response?.data?.message ||
              'Server error occurred',
            icon: 'error'
          });

          console.error(err);
        }
      });
  }

  getList() {

    const payload = {
      year: this.ngForm.value.year,
    }
    this.seedServiceService.postRequestCreator('get-seed-avl-quaterly-wise', '', payload).subscribe({
      next: (res => {

        if (res.EncryptedResponse
          .status_code == 200) {
          this.rows = res.EncryptedResponse.data;

          if (this.rows.length == 0) {
            this.isEdit = false;
          }
        } else {
          Swal.fire({
            title: 'Error',
            text: res.EncryptedResponse
              .data.message,
            icon: 'error'
          });
        }

      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  onDeleteForm(row: any) {
    this.seedServiceService.getRequestCreator(`delete-seed-avl-quaterly-wise?id=${row.id}`, '').subscribe({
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
          this.getList();
        } else {
          Swal.fire({
            title: 'Error',
            text: res.EncryptedResponse.data.message,
            icon: 'error'
          });
        }
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getFinancialYear() {
    this.zsrmServiceService.getRequestCreator('get-nsr-year', '').subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {

          this.financialYear = res.Response.data;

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

  resetForm() {
    this.ngForm.patchValue({
      year: null,
      quater_1: 0,
      quater_2: 0,
      quater_3: 0,
      quater_4: 0
    })
    this.ngForm.get('year')?.enable();
    this.getList();
    this.rows = [];
  }
  
  validateDecimal(event: any): void {

    const input = event.target as HTMLInputElement;
    const regex = /^[0-9]+(\.[0-9]{0,2})?$/;

    const newValue = input.value + event.key;
    if (!regex.test(newValue) || (event.key === '.' && input.value.includes('.'))) {
      event.preventDefault();
    }
  }

}


