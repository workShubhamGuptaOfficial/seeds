import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VALUE } from 'angular-mydatepicker';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
@Component({
  selector: 'app-nsr-dtls-of-disposal-seed',
  templateUrl: './nsr-dtls-of-disposal-seed.component.html',
  styleUrls: ['./nsr-dtls-of-disposal-seed.component.css']
})
export class NsrDtlsOfDisposalSeedComponent implements OnInit {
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
  cityList:any=[];




  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) { 
    this.createFilterForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    this.getSeason();
    this.getIndentingList();
    this.ngForm.get('qty_aprroved_dac_supply')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        if(this.ngForm.value?.qty_aprroved_dac_supply<=this.ngForm.value?.qty_seed_storage){
          this.ngForm.patchValue({
            balance_qty_seed:this.ngForm.value?.qty_seed_storage-this.ngForm.value?.qty_aprroved_dac_supply
          })
          
        }else{
            Swal.fire({
              title: 'Error',
              text:"The approved quantity must not exceed the available seed storage quantity",
              icon: 'error'
            });
        }
    });
  }

  createFilterForm(){
      this.ngForm = this.fb.group({
        year:[null,[Validators.required]],
        seed_class:['Foundation',[Validators.required]],
        season:['K',[Validators.required]],
        crop_code:[null,[Validators.required]],
        variety_code:[null,[Validators.required]],
        storage_location_dist:[null,[Validators.required]],
        city_code:[null,[Validators.required]],
        qty_seed_storage:[null,[Validators.required]],
        indenting_agency:[null,[Validators.required]],
        qty_seed_indented:[null,[Validators.required]],
        qty_aprroved_dac_supply:[null,[Validators.required]],
        actual_qty_seed_supplied:[null,[Validators.required]],
        balance_qty_seed:[null,[Validators.required]],
        reason:[null,[Validators.required]],
        // sscid:[null,[Validators.required]],

        disposal_mode_sold:[null,[Validators.min(0), Validators.max(999999)]],
        disposal_mode_condemned:[null,[Validators.min(0), Validators.max(999999)]]

      });
  }
    limitInput(event: any, controlName: string) {
      let value = event.target.value;
      value = value.replace(/\D/g, '');
      if (value.length > 6) {
        value = value.slice(0, 6);
      }

      this.ngForm.get(controlName)?.setValue(value, { emitEvent: false });
    }

  getDacTargetFromCentreTarget(){
    const payload={
      year:this.ngForm.value.year,
      seed_class:this.ngForm.value.seed_class,
      season:this.ngForm.value.season,
      crop_code:this.ngForm.value.crop_code,
      variety_code:this.ngForm.value.variety_code
    }
    this.zsrmServiceService.postRequestCreator('get-dac-target-from-centre-target','',payload).subscribe({
      next:(res=>{
        if(res.Response.status_code==200){
          this.centertargetData=res.Response.data;
        }
      }),
      error:(err=>{
        console.log(err);
      })
    })
  }






  getFinancialYear(){
    this.zsrmServiceService.getRequestCreator('get-nsr-disposal-year','').subscribe({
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

  getSeason(){
    this.zsrmServiceService.getRequestCreator('get-nsr-season','').subscribe({
          next:(res=>{
          if(res.Response.status_code==200){
               this.seasonList=res.Response.data;

            }else{
               Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              });
            }
         
        }),
        error:(err=>{
          console.log(err)
        })
    })
  
  }

  selectYear(){
    this.ngForm.patchValue({
     
       seed_class:'Foundation',
        season:'K',
        crop_code:null,
        variety_code:null,
        storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null
    })
    this.isEdit=false;
        this.cityList=[];
        
     this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    // this.getDacTargetFromCentreTarget();
    this.getCropName();
     this.getList();
  }
  selectSeedClass(){
      this.ngForm.patchValue({
      //  seed_class:'Foundation',
        season:'K',
        crop_code:null,
        variety_code:null,
        storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null
    });
    this.isEdit=false;
      this.cityList=[];
      this.getCropName();
     this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    // this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectSeason(){
      this.ngForm.patchValue({
        crop_code:null,
        variety_code:null,
         storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null
    })
    this.isEdit=false;

    this.getCropName();
    this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
        this.cityList=[];

    // this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectCrop(event:any){
  this.ngForm.patchValue({
        variety_code:null,
        storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null
    })
    this.isEdit=false;
    this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    this.cityList=[];

    // this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectVariety(){  
    this.ngForm.patchValue({
         storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null
    })
    this.isEdit=false;
    this.cityList=[];
  
    this.getDistrictList(this.ngForm.value.year,this.ngForm.value.seed_class,
      this.ngForm.value.season,this.ngForm.value.crop_code,
      this.ngForm.value.variety_code);
    // this.getDacTargetFromCentreTarget();
     this.getList();

  }

  selectDistrict(event:any){
    this.ngForm.patchValue({
        city_code:null,
        qty_seed_storage:null
    })
    this.cityList=[];

    this.getCityList(this.ngForm.value.year,this.ngForm.value.seed_class,
      this.ngForm.value.season,this.ngForm.value.crop_code,
      this.ngForm.value.variety_code,this.ngForm.value.storage_location_dist)
  }


  selectCity(event:any){
    let data=this.cityList.find((item:any)=>item.city_code==event.target.value);
    if(data){
      this.ngForm.patchValue({
        qty_seed_storage:data?.qty_seed_storage,
        // sscid:data?.id
      })
    }
  }

 

 

  getCropName(){
    const payload={
      ...this.ngForm.value
    }
    this.zsrmServiceService.postRequestCreator(`get-nsr-disposal-crop`,'',payload).subscribe({
          next:(res=>{
           if(res.Response.status_code==200){
            this.cropNameList=res.Response.data;
            }else{
               Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              }); 
            }
        }),
        error:(err=>{
          console.log(err)
        })
    })
  }

  getVarietyList(year:any,seed_class:any,season:any,crop_code:any){
    const payload={
     year:year,
     seed_class:seed_class,
     season:season,
     crop_code:crop_code
    }
    this.zsrmServiceService.postRequestCreator(`get-nsr-disposal-variety`,'',payload).subscribe({
      next:(res=>{
          if(res.Response.status_code==200){
            this.varietyList=res.Response.data;
          }else{
             Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              }); 
          }
      })
    })
  }

   getDistrictList(year:any,seed_class:any,season:any,crop_code:any,variety_code:any){
    const payload={
     year:year,
     seed_class:seed_class,
     season:season,
     crop_code:crop_code,
     variety_code:variety_code
    }
    this.zsrmServiceService.postRequestCreator(`get-nsr-disposal-district`,'',payload).subscribe({
      next:(res=>{
          if(res.Response.status_code==200){
            this.districtList=res.Response.data;
          }else{
             Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              }); 
          }
      })
    })
  }

  getCityList(year:any,seed_class:any,season:any,crop_code:any,variety_code:any,storage_location_dist:any){
    const payload={
     year:year,
     seed_class:seed_class,
     season:season,
     variety_code:variety_code,
     crop_code:crop_code,
     storage_location_dist:storage_location_dist
    }
    this.zsrmServiceService.postRequestCreator(`get-nsr-disposal-city`,'',payload).subscribe({
      next:(res=>{
          if(res.Response.status_code==200){
            this.cityList=res.Response.data;
          }else{
             Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              }); 
          }
      })
    })
  }

  indentingList:any=[];
  getIndentingList(){
    this.zsrmServiceService.getRequestCreator(`get-nsr-indenting-agency`,'').subscribe({
      next:(res=>{
          if(res.Response.status_code==200){
            this.indentingList=res.Response.data;
          }else{
             Swal.fire({
                title: 'Error',
                text:res.Response.message,
                icon: 'error'
              }); 
          }
      })
    })
  }





  resetField(){
    this.ngForm.patchValue({
        seed_class:'Foundation',
        season:'K',
        crop_code:null,
        variety_code:null,
        storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null,
        indenting_agency:null,
        qty_seed_indented:null,
        qty_aprroved_dac_supply:null,
        actual_qty_seed_supplied:null,
        balance_qty_seed:null,
        disposal_mode_sold:null,
        disposal_mode_condemned:null,
        reason:null,
        // sscid:null
    });
    // this.cropNameList=[];
    this.varietyList=[];
    this.districtList=[];
    this.cityList=[];
    this.centertargetData={};

  }

  async onEditForm(row: any) {
    this.isEdit = true;
    this.rowId = row.id;
    this.ngForm.patchValue({
      year: row.year,
      seed_class: row.seed_class,
      season: row.season
    }, { emitEvent: false });
    await this.loadCropName();

    this.ngForm.patchValue({
      crop_code: row.crop_code
    }, { emitEvent: false });
    await this.loadVarietyList(
      row.year,
      row.seed_class,
      row.season,
      row.crop_code
    );

    this.ngForm.patchValue({
      variety_code: row.variety_code
    }, { emitEvent: false });
    await this.loadDistrictList(
      row.year,
      row.seed_class,
      row.season,
      row.crop_code,
      row.variety_code
    );

    this.ngForm.patchValue({
      storage_location_dist: row.district_code
    }, { emitEvent: false });
    await this.loadCityList(
      row.year,
      row.seed_class,
      row.season,
      row.crop_code,
      row.variety_code,
      row.district_code
    );

    this.ngForm.patchValue({
      year: row.year,
      seed_class: row.seed_class,
      season: row.season,
      crop_code: row.crop_code,
      variety_code: row.variety_code,
      storage_location_dist: row.district_code,
      city_code: row.city_code,
      qty_seed_storage: row.qty_seed_storage,
      indenting_agency: row.indenting_agency,
      qty_seed_indented: row.qty_seed_indented,
      qty_aprroved_dac_supply: row.qty_aprroved_dac_supply,
      actual_qty_seed_supplied: row.actual_qty_seed_supplied,
      balance_qty_seed: row.balance_qty_seed,
      disposal_mode_sold: row.disposal_mode_sold,
      disposal_mode_condemned: row.disposal_mode_condemned,
      reason: row.reason
    }, { emitEvent: false });

    this.selectCity({
      target: {
        value: row.city_code
      }
    });
    this.getList();
  }

  // onEditForm(row:any){
  //   this.isEdit=true;
  //   this.rowId=row.id;
  //   this.ngForm.patchValue({
  //       year:row.year,
  //       seed_class:row.seed_class,
  //       season:row.season,
  //   });
  //   this.getCropName();
  //    this.getVarietyList(row.year,row.seed_class,row.season,row.crop_code);
  //     this.getDistrictList(row.year,row.seed_class,
  //         row.season,row.crop_code,
  //         row.variety_code);
  //       this.getCityList(row.year,row.seed_class,
  //         row.season,row.crop_code,
  //         row.variety_code,row.district_code)

  //         setTimeout(()=>{
  //             this.ngForm.patchValue({
  //                 crop_code:row.crop_code,
  //                 variety_code:row.variety_code,
  //                 storage_location_dist:row.district_code,
  //                 city_code:row.city_code,
  //                 qty_seed_storage:row.qty_seed_storage,
  //                 indenting_agency:row.indenting_agency,
  //                 qty_seed_indented:row.qty_seed_indented,
  //                 qty_aprroved_dac_supply:row.qty_aprroved_dac_supply,
  //                 actual_qty_seed_supplied:row.actual_qty_seed_supplied,
  //                 disposal_mode_sold:row.disposal_mode_sold,
  //                 disposal_mode_condemned:row.disposal_mode_condemned,
  //                 reason:row.reason, 
  //                 // sscid:row.sscid,
  //             })
  //             this.selectCity({target:{value:row.city_code}});
  //         },100)

  // }

  loadCropName(): Promise<void> {
  return new Promise((resolve, reject) => {

    const payload = { ...this.ngForm.value };

    this.zsrmServiceService
      .postRequestCreator('get-nsr-disposal-crop', '', payload)
      .subscribe({
        next: (res: any) => {
          if (res.Response.status_code === 200) {
            this.cropNameList = res.Response.data;
          }
          resolve();
        },
        error: err => reject(err)
      });

  });
}

loadVarietyList(
  year: any,
  seed_class: any,
  season: any,
  crop_code: any
): Promise<void> {

  return new Promise((resolve, reject) => {

    const payload = {
      year,
      seed_class,
      season,
      crop_code
    };

    this.zsrmServiceService
      .postRequestCreator('get-nsr-disposal-variety', '', payload)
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

loadDistrictList(
  year: any,
  seed_class: any,
  season: any,
  crop_code: any,
  variety_code: any
): Promise<void> {

  return new Promise((resolve, reject) => {

    const payload = {
      year,
      seed_class,
      season,
      crop_code,
      variety_code
    };

    this.zsrmServiceService
      .postRequestCreator('get-nsr-disposal-district', '', payload)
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
  year: any,
  seed_class: any,
  season: any,
  crop_code: any,
  variety_code: any,
  storage_location_dist: any
): Promise<void> {

  return new Promise((resolve, reject) => {

    const payload = {
      year,
      seed_class,
      season,
      crop_code,
      variety_code,
      storage_location_dist
    };

    this.zsrmServiceService
      .postRequestCreator('get-nsr-disposal-city', '', payload)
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
        this.zsrmServiceService.postRequestCreator('edit-nsr-disposal-data','',{id:this.rowId,...data}).subscribe({
          next:(res=>{
            if(res.Response.status_code==200){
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
        this.zsrmServiceService.postRequestCreator('add-nsr-disposal-data','',data).subscribe({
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
    this.zsrmServiceService.getRequestCreator(`delete-nsr-disposal-data?id=${row.id}`,'').subscribe({
      next:(res=>{
         if(res.Response.status_code==200){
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

      })
    })
  }

  getList(){
    const payload={
      year:this.ngForm.value.year,
      seed_class:this.ngForm.value.seed_class,
      storage_location_dist:this.ngForm.value.storage_location_dist,
      city_code:this.ngForm.value.city_code,
      season:this.ngForm.value.season,
      variety_code:this.ngForm.value.variety_code,
      crop_code:this.ngForm.value.crop_code,
    };
    this.zsrmServiceService.postRequestCreator('get-nsr-disposal-data','',payload).subscribe({
       next:(res=>{
        this.rows=res.Response.data;
       }),
       error:(err=>{
          console.log(err);
       })
    })
  }


  districtList:any=[];
  getStorageLocationDistrictList(){
    this.zsrmServiceService.getRequestCreator('get-storage-location-district','').subscribe({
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

  resetForm(){
    this.ngForm.patchValue({
       year:null,
        seed_class:'Foundation',
        season:'K',
        crop_code:null,
        variety_code:null,
        storage_location_dist:null,
        city_code:null,
        qty_seed_storage:null,
        indenting_agency:null,
        qty_seed_indented:null,
        qty_aprroved_dac_supply:null,
        actual_qty_seed_supplied:null,
        balance_qty_seed:null,
        disposal_mode_sold:null,
        disposal_mode_condemned:null,
        reason:null,
        // sscid:null
    })
    this.cropNameList=[];
    this.varietyList=[];
    this.districtList=[];
    this.cityList=[];
    this.centertargetData={};
     this.rows=[];
  }


}
