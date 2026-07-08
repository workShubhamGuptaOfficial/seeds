import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-maintenance-claim',
  templateUrl: './maintenance-claim.component.html',
  styleUrls: ['./maintenance-claim.component.css']
})
export class MaintenanceClaimComponent implements OnInit {
  ngForm!: FormGroup;
  rows: any = [];
  financialYear: any = [];
  seasonList: any = [];
  cropNameList: any = [];
  varietyList: any = [];
  isEdit: Boolean = false;
  rowId: any = '';

  ObjtoShowData: any = {
    qty_target: '',
    packaging_data: null,  
    qty_seed_storage: '',
  };

  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) {
    this.createFilterForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    this.getSeason();
    // this.getList();

    this.ngForm.get('maintenance_cost_claim')?.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        if (!this.ObjtoShowData['packaging_data']) return;
        this.ngForm.patchValue({
            transportation_processing_charges:
              this.ngForm.value.maintenance_cost_claim *
              this.ObjtoShowData['packaging_data'].transportation_charges,
            packing_charges:this.ngForm.value.maintenance_cost_claim *
              this.ObjtoShowData['packaging_data'].packing_charges,
                storage_losses:
              this.ngForm.value.sale_price *
                this.ngForm.value.maintenance_cost_claim* 0.0025,
          insurance_of_seed_storage:
            this.ngForm.value.sale_price *
            this.ngForm.value.maintenance_cost_claim * 0.005,

        });
      });
  }

  createFilterForm() {
    this.ngForm = this.fb.group({
      year: [null, [Validators.required]],
      crop_code: [null, [Validators.required]],
      season: ['K', [Validators.required]],
      seed_class: ['Foundation', [Validators.required]],
      variety_code: [null, [Validators.required]],
      period_of_storage: [null, [Validators.required]],
      sale_price: [null, [Validators.required]],
      maintenance_cost_claim: [null, [Validators.required]],
      transportation_processing_charges: [null, [Validators.required]],
      storage_losses: [null, [Validators.required]],
      insurance_of_seed_storage: [null, [Validators.required]],
      packing_charges:[null, [Validators.required]]
    });
  }

  getSeason() {
    this.zsrmServiceService.getRequestCreator('get-nsr-season', '').subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.seasonList = res.Response.data;
        } else {
          Swal.fire({ title: 'Error', text: res.Response.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  getCropName() {
    const payload = {
      year: this.ngForm.value.year,
      season: this.ngForm.value.season,
      seed_class: this.ngForm.value.seed_class
    };
    this.zsrmServiceService.postRequestCreator('get-crop-by-year-season-seedclass', '', payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.cropNameList = res.Response.data;
        } else {
          Swal.fire({ title: 'Error', text: res.Response.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  getVarietyName() {
    const payload = {
      year: this.ngForm.value.year,
      season: this.ngForm.value.season,
      seed_class: this.ngForm.value.seed_class,
      crop_code: this.ngForm.value.crop_code
    };
    this.zsrmServiceService.postRequestCreator('get-varieties-list-by-crop', '', payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.varietyList = res.Response.data;
        } else {
          Swal.fire({ title: 'Error', text: res.Response.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  selectYear() {
     this.isEdit = false;
      this.ngForm.patchValue({
          crop_code:null,
          variety_code: null,
          period_of_storage:null,
          sale_price:null,
          maintenance_cost_claim: null,
          transportation_processing_charges: null,
          storage_losses: null,
          insurance_of_seed_storage: null,
          packing_charges:null
      })
        this.ObjtoShowData = {
            qty_target: '',
            packaging_data: null,  
            qty_seed_storage: '',
          };
         this.getCropName();
     this.getList();
   }
  selectSeason() {
     this.isEdit = false;
      this.ngForm.patchValue({
          crop_code:null,
          variety_code: null,
          period_of_storage:null,
          sale_price:null,
          maintenance_cost_claim: null,
          transportation_processing_charges: null,
          storage_losses: null,
          insurance_of_seed_storage: null,
          packing_charges:null
      })
      this.ObjtoShowData = {
            qty_target: '',
            packaging_data: null,  
            qty_seed_storage: '',
          };
        this.getCropName();
     this.getList();

 }
  selectSeedClass() { 
     this.isEdit = false;
   
      this.ngForm.patchValue({
          crop_code:null,
          variety_code: null,
          period_of_storage:null,
          sale_price:null,
          maintenance_cost_claim: null,
          transportation_processing_charges: null,
          storage_losses: null,
          insurance_of_seed_storage: null,
          packing_charges:null
      })
      this.ObjtoShowData = {
            qty_target: '',
            packaging_data: null,  
            qty_seed_storage: '',
          };
       this.getCropName(); 
     this.getList();

  }

  selectCrop(event: any) {

     this.isEdit = false;
    this.ngForm.patchValue({
      variety_code: null,
      period_of_storage:null,
      sale_price:null,
      maintenance_cost_claim: null,
      transportation_processing_charges: null,
      storage_losses: null,
      insurance_of_seed_storage: null,
      packing_charges:null
    });
    this.ObjtoShowData = {
            qty_target: '',
            packaging_data: null,  
            qty_seed_storage: '',
          };
    this.getVarietyName();
    this.getList();

  }

  selectVariety(event: any) {
     this.isEdit = false;
     this.ObjtoShowData = {
             qty_target: '',
             packaging_data: null,  
             qty_seed_storage: '',
           };
    const data = this.varietyList.find((item: any) => item.variety_code == event.target.value);
    if (data) {
      this.ObjtoShowData['qty_seed_storage'] = data.qty_seed_storage;
    }
     this.ngForm.patchValue({
          period_of_storage:null,
          sale_price:null,
          maintenance_cost_claim: null,
          transportation_processing_charges: null,
          storage_losses: null,
          insurance_of_seed_storage: null,
          packing_charges:null
      })
       this.getList();
    this.getTargetQty();
    
  }

  getTargetQty() {
    const payload = {
      year: this.ngForm.value.year,
      season: this.ngForm.value.season,
      seed_class: this.ngForm.value.seed_class,
      crop_code: this.ngForm.value.crop_code,
      variety_code: this.ngForm.value.variety_code
    };
    this.zsrmServiceService.postRequestCreator('get-target-qty', '', payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          const data = res.Response.data;
          this.ObjtoShowData['qty_target'] = data['qty_target'];
          this.ObjtoShowData['tranportation_charge'] = data['tranportation_charge'];
          this.ObjtoShowData['packaging_data'] = data['packaging_data'];
          this.ObjtoShowData['qty_seed_storage']=data['qty_seed_storage']
        } else {
          Swal.fire({ title: 'Error', text: res.Response.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  getFinancialYear() {
    this.zsrmServiceService.getRequestCreator('get-nsr-maintenence-claim-year', '').subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.financialYear = res.Response.data;
        } else {
          Swal.fire({ title: 'Error', text: res.Response.data.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  resetField() {
    this.ngForm.patchValue({
      variety_code: null,
      period_of_storage: null,
      sale_price: null,
      maintenance_cost_claim: null,
      transportation_processing_charges: null,
      storage_losses: null,
      insurance_of_seed_storage: null,
      packing_charges:null
    });
    this.ObjtoShowData = { qty_target: '', packaging_data: null, qty_seed_storage: '' };
        this.getList();
  }



  async onEditForm(row: any) {
      this.isEdit = true;
      this.rowId = row.id;
      this.ObjtoShowData = {
        qty_target: '',
        packaging_data: null,
        qty_seed_storage: ''
      };

      this.ngForm.patchValue({
        year: row.year,
        season: row.season,
        seed_class: row.seed_class
      });
  
      await this.loadCropName();
      this.ngForm.patchValue({
        crop_code: row.crop_code
      });

      await this.loadVarietyName();
      this.ngForm.patchValue({
        variety_code: row.variety_code
      });
      await this.loadTargetQty();
      this.ngForm.patchValue({
        year: row.year,
        crop_code: row.crop_code,
        season: row.season,
        seed_class: row.seed_class,
        variety_code: row.variety_code,
        period_of_storage: row.period_of_storage,
        sale_price: row.sale_price,
        maintenance_cost_claim: row.maintenance_cost_claim,
      });

      this.getList();
    }

    loadCropName(): Promise<void> {
      return new Promise((resolve, reject) => {
        const payload = {
          year: this.ngForm.value.year,
          season: this.ngForm.value.season,
          seed_class: this.ngForm.value.seed_class
        };
        this.zsrmServiceService
          .postRequestCreator(
            'get-crop-by-year-season-seedclass',
            '',
            payload
          )
          .subscribe({
            next: (res: any) => {
              if (res.Response.status_code === 200) {
                this.cropNameList = res.Response.data;
              }
              resolve();
            },
            error: err => {
              reject(err);
            }
          });
      });
  }

  loadVarietyName(): Promise<void> {
      return new Promise((resolve, reject) => {

        const payload = {
          year: this.ngForm.value.year,
          season: this.ngForm.value.season,
          seed_class: this.ngForm.value.seed_class,
          crop_code: this.ngForm.value.crop_code
        };
        this.zsrmServiceService
          .postRequestCreator(
            'get-varieties-list-by-crop',
            '',
            payload
          )
          .subscribe({
            next: (res: any) => {
              if (res.Response.status_code === 200) {
                this.varietyList = res.Response.data;
              }
              resolve();
            },
            error: err => reject(err)
          });
      });
    }

    loadTargetQty(): Promise<void> {
      return new Promise((resolve, reject) => {

        const payload = {
          year: this.ngForm.value.year,
          season: this.ngForm.value.season,
          seed_class: this.ngForm.value.seed_class,
          crop_code: this.ngForm.value.crop_code,
          variety_code: this.ngForm.value.variety_code
        };
        this.zsrmServiceService
          .postRequestCreator(
            'get-target-qty',
            '',
            payload
          )
          .subscribe({
            next: (res: any) => {

              if (res.Response.status_code === 200) {

                const data = res.Response.data;

                this.ObjtoShowData = {
                  qty_target: data.qty_target,
                  tranportation_charge:
                    data.tranportation_charge,
                  packaging_data:
                    data.packaging_data,
                  qty_seed_storage:
                    data.qty_seed_storage
                };
              }

              resolve();
            },
            error: err => reject(err)
          });
      });
    }



  onSubmitForm() {
    if (this.ngForm.invalid) {
      this.ngForm.markAllAsTouched();
      return;
    }

    const data = this.ngForm.value;
    const endpoint = this.isEdit ? 'edit-maintenance-claim' : 'add-maintenance-claim';
    const payload = this.isEdit ? { id: this.rowId, ...data } : data;
    const successMessage = this.isEdit ? 'Data updated successfully' : 'Data saved successfully';

    this.zsrmServiceService.postRequestCreator(endpoint, '', payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 201) {
          Swal.fire({ title: 'Success', text: successMessage, icon: 'success' });
          this.resetField();
          this.isEdit = false;
          this.rowId = '';
          this.getList();
        } else {
          Swal.fire({ title: 'Error', text: res.Response.data.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  onDeleteForm(row: any) {
    this.zsrmServiceService.getRequestCreator(`delete-maintenance-claim?id=${row.id}`, '').subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.getList();
        } else {
          Swal.fire({ title: 'Error', text: res.Response.data.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  getList() {
    const payload = {
      year: this.ngForm.value.year,
      season: this.ngForm.value.season,
      crop_code: this.ngForm.value.crop_code,
      seed_class: this.ngForm.value.seed_class,
      variety_code: this.ngForm.value.variety_code
    };
    this.zsrmServiceService.postRequestCreator('get-maintenance-claim', '', payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.rows = res.Response.data;
        } else {
          Swal.fire({ title: 'Error', text: res.Response.data.message, icon: 'error' });
        }
      }),
      error: (err => console.log(err))
    });
  }

  resetForm() {
    this.ngForm.reset({
      season: 'K',
      seed_class: 'Foundation'
    });
    this.isEdit = false;
    this.rowId = '';
    this.rows = [];
    this.cropNameList = [];
    this.varietyList = [];
    this.ObjtoShowData = { qty_target: '', packaging_data: null, qty_seed_storage: '' };
  }

  get totalAmount(): number {
  return (
    Number(this.ngForm?.value?.transportation_processing_charges || 0) +
    Number(this.ngForm?.value?.packing_charges || 0) +
    Number(this.ngForm?.value?.storage_losses || 0) +
    Number(this.ngForm?.value?.insurance_of_seed_storage || 0)
  );
}
}