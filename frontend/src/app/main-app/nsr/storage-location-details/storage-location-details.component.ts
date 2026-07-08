import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VALUE } from 'angular-mydatepicker';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-storage-location-details',
  templateUrl: './storage-location-details.component.html',
  styleUrls: ['./storage-location-details.component.css']
})
export class StorageLocationDetailsComponent implements OnInit {
  ngForm!: FormGroup;
  rows:any=[];
  financialYear:any=[];
  implementingAgencyList:any=[];
  seasonList:any=[];
  cropgroupList:any=[];
  cropNameList:any=[];
  varietyList:any=[];
  isEdit:Boolean=false;
  rowId:any='';
  centertargetData:any={};



  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) { 
    this.createFilterForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    // this.getSeason();
    // this.getCropName();
    // this.getList();
    this.getStateList();
    this.getList();
    this.getDeginationList();
  }

  createFilterForm(){
      this.ngForm = this.fb.group({
         year:[null,[Validators.required]],
         state_code:[null,[Validators.required]],
         district_code:[null,[Validators.required]],
         city_code:[null,[Validators.required]],
         address:[null,[Validators.required]],
         owner:[null,[Validators.required]],
         storage_capacity:[null,[Validators.required]],
         maintenance_status:[null],
         cut_off_date_adherence:[null,[Validators.required]],

         incharge_office_name:[null,[Validators.required]],
         incharge_office_designation:[null,[Validators.required]],
         incharge_office_contact:[null,[Validators.required,Validators.pattern(/^[0-9]{10}$/)]]
      });
  }

  limitInput(event: any, controlName: string) {
      let value = event.target.value;
      value = value.replace(/\D/g, '');
      if (value.length > 10) {
        value = value.slice(0, 10);
      }

      this.ngForm.get(controlName)?.setValue(value, { emitEvent: false });
    }
  selectYear(){
    this.ngForm.patchValue({
      state_code:null,
      district_code:null,
      city_code:null,
    });
     this.districtList=[];
     this.cityList=[];
    this.getList();
  }

  selectState(event:any){
     this.ngForm.patchValue({
      district_code:null,
      city_code:null,
    })
    this.getDistrictList(event.target.value);
     this.cityList=[];
    this.getList();
  }

  selectDistrict(event:any){
      this.ngForm.patchValue({
      city_code:null,
    })
    this.getCityList(this.ngForm.value.state_code,event.target.value);
    this.getList();
  }
  selectCity(){
    this.getList();
  }

   getFinancialYear(){
      this.zsrmServiceService.getRequestCreator('get-nsr-year','').subscribe({
            next:(res=>{
              if(res.Response.status_code==200){
                this.financialYear=res.Response.data;
  
              }else{
                 Swal.fire({
                  title: 'Error',
                  text:res.Response.data.message,
                  icon: 'error'
                });
              }
          }),
          error:(err=>{
            console.log(err)  
          })
      })
  
    }

  stateList:any=[];
  getStateList(){
    this.zsrmServiceService.getRequestCreator('get-state-list','').subscribe({
      
      next:(res=>{
         if(res.Response.status_code==200){
           this.stateList=res.Response.data;
         }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }

  deginationList:any=[];
   getDeginationList(){
    this.zsrmServiceService.getRequestCreator('get-degination-list','').subscribe({
      
      next:(res=>{
         if(res.Response.status_code==200){
           this.deginationList=res.Response.data;
         }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }


  districtList:any=[];
  getDistrictList(state_code:any){
    this.zsrmServiceService.getRequestCreator(`get-district-by-state?state_code=${state_code}`,'').subscribe({
      next:(res=>{
          if(res.Response.status_code==200){
            this.districtList=res.Response.data;
         }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }

  cityList:any=[];
  getCityList(state_code:any,district_code:any){
    this.zsrmServiceService.getRequestCreator(`get-city-by-district?state_code=${state_code}&&district_code=${district_code}`,'').subscribe({
      next:(res=>{
         if(res.Response.status_code==200){
            this.cityList=res.Response.data;
         }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }



resetField(){
  this.ngForm.patchValue({
      address:null,
      owner:null,
      storage_capacity:null,
      incharge_office_name:null,
      incharge_office_designation:null,
      incharge_office_contact:null,
      maintenance_status:null,
      cut_off_date_adherence:null,
  })
}



  // onEditForm(row: any) {
  //   this.isEdit = true;
  //   this.rowId = row.id;

  //   this.ngForm.patchValue({
  //     year: row.year,
  //     state_code: row.state_code,
  //     address: row.address,
  //     owner: row.owner,
  //     storage_capacity: row.storage_capacity,
  //     maintenance_status: row.maintenance_status,
  //     cut_off_date_adherence: row.cut_off_date_adherence,
  //     incharge_office_name: row.incharge_office_name,
  //     incharge_office_designation: row.incharge_office_designation,
  //     incharge_office_contact: row.incharge_office_contact
  //   });

  //   this.getDistrictList(row.state_code);
  //   this.getCityList(row.state_code, row.district_code);
  //   this.ngForm.patchValue({
  //     district_code: row.district_code,
  //     city_code: row.city_code
  //   });
  //   this.getList();
  // }

  async onEditForm(row: any) {
    this.isEdit = true;
    this.rowId = row.id;
    this.ngForm.patchValue({
      year: row.year,
      state_code: row.state_code
    });
    await this.loadDistrictList(
      row.state_code
    );

    this.ngForm.patchValue({
      district_code: row.district_code
    });
    await this.loadCityList(
      row.state_code,
      row.district_code
    );

    this.ngForm.patchValue({
       year: row.year,
      state_code: row.state_code,
       district_code: row.district_code,
      city_code: row.city_code,
      address: row.address,
      owner: row.owner,
      storage_capacity: row.storage_capacity,
      maintenance_status:
        row.maintenance_status,
      cut_off_date_adherence:
        row.cut_off_date_adherence,
      incharge_office_name:
        row.incharge_office_name,
      incharge_office_designation:
        row.incharge_office_designation,
      incharge_office_contact:
        row.incharge_office_contact
    });

  }

  loadDistrictList(state_code: any): Promise<void> {
    return new Promise((resolve, reject) => {

      this.zsrmServiceService
        .getRequestCreator(
          `get-district-by-state?state_code=${state_code}`,
          ''
        )
        .subscribe({
          next: (res: any) => {

            if (res.Response.status_code === 200) {
              this.districtList = res.Response.data;
            }

            resolve();
          },
          error: err => reject(err)
        });

    });
  }

  loadCityList(
    state_code: any,
    district_code: any
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      this.zsrmServiceService
        .getRequestCreator(
          `get-city-by-district?state_code=${state_code}&&district_code=${district_code}`,
          ''
        )
        .subscribe({
          next: (res: any) => {

            if (res.Response.status_code === 200) {
              this.cityList = res.Response.data;
            }
            resolve();
          },
          error: err => reject(err)
        });

    });
  }

  onSubmitForm(){
     if(this.isEdit==true){
        const data= this.ngForm.value;
        this.zsrmServiceService.postRequestCreator('edit-storage-location-data','',{id:this.rowId,...data}).subscribe({
          next:(res=>{
            if(res.Response.status_code==201){
                Swal.fire({
                title: 'Success',
                text: 'Data update successfully',
                icon: 'success'
              });
              //  this.ngForm.reset();
              this.resetField();
                this.isEdit=!this.isEdit;
                this.getList();
            }else{
                Swal.fire({
                  title: 'Error',
                  text:res.Response.data.message,
                  icon: 'error'
                });
              
            }
          }),
          error:(err=>{
              console.log(err)
          })
        })
  
      }else{
        const data= this.ngForm.value;
        this.zsrmServiceService.postRequestCreator('add-storage-location-data','',data).subscribe({
          next:(res=>{
            if(res.Response.status_code==201){
              Swal.fire({
                title: 'Success',
                text: 'Data saved successfully',
                icon: 'success'
              });
              //  this.ngForm.reset();
              this.resetField();
                this.isEdit=false;
                  this.getList();
            }else{
                  Swal.fire({
                  title: 'Error',
                  text:res.Response.data.message,
                  icon: 'error'
                });
              
            }
          }),
          error:(err=>{
              console.log(err)
          })
        })
  
      }
  }

  onDeleteForm(row:any){
    this.zsrmServiceService.getRequestCreator(`delete-storage-location-data?id=${row.id}`,'').subscribe({
      next:(res=>{
         if(res.Response.status_code==200){
            this.getList();
          }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }

  getList(){
    const payload={
      year:this.ngForm.value.year,
      state_code:this.ngForm.value.state_code,
      district_code:this.ngForm.value.district_code,
      city_code:this.ngForm.value.city_code,
    };
    this.zsrmServiceService.postRequestCreator('get-storage-location-list','',payload).subscribe({
       next:(res=>{
         if(res.Response.status_code==200){
            this.rows=res.Response.data;
         }else{
            Swal.fire({
              title: 'Error',
              text:res.Response.data.message,
              icon: 'error'
            });
          }
       }),
       error:(err=>{
          console.log(err);
       })
    })
  }

  resetForm(){
      this.ngForm.reset();
      this.rows=[];
  }
}
