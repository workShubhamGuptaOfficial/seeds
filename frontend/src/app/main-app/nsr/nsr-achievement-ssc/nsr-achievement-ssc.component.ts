import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VALUE } from 'angular-mydatepicker';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-nsr-achievement-ssc',
  templateUrl: './nsr-achievement-ssc.component.html',
  styleUrls: ['./nsr-achievement-ssc.component.css']
})
export class NsrAchievementSscComponent implements OnInit {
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
    // this.getCropName();
    // this.getList();
    this.getStorageLocationDistrictList();
  }

  createFilterForm(){
      this.ngForm = this.fb.group({
         year:[null,[Validators.required]],
        seed_class:['Foundation',[Validators.required]],
        season:['K',[Validators.required]],
        crop_code:[null,[Validators.required]],
        variety_code:[null,[Validators.required]],
        storage_location:[null,[Validators.required]],
        city_code:[null,[Validators.required]],
        qty_seed_storage:[null,[Validators.required]],
        duration:[null],
        reason:[null],
        qty_reversed_saar:[null,[Validators.required]],
      });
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
    this.zsrmServiceService.getRequestCreator('get-nsr-achievement-year','').subscribe({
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
        storage_location:null,
        city_code:null,
    })
    this.isEdit=false;
        this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
     this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    this.getDacTargetFromCentreTarget();
    this.getCropName();
     this.getList();
  }
  selectSeedClass(){
      this.ngForm.patchValue({
      //  seed_class:'Foundation',
        season:'K',
        crop_code:null,
        variety_code:null,
        storage_location:null,
        city_code:null,
    });
    this.isEdit=false;
      this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
     this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectSeason(){
      this.ngForm.patchValue({
        crop_code:null,
        variety_code:null,
        storage_location:null,
        city_code:null,
    })
    this.isEdit=false;

    this.getCropName();
    this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
        this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
    this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectCrop(event:any){
  this.ngForm.patchValue({
        variety_code:null,
        storage_location:null,
        city_code:null,
    })
    this.isEdit=false;
    this.getVarietyList(this.ngForm.value.year,this.ngForm.value.seed_class,this.ngForm.value.season,this.ngForm.value.crop_code);
    this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
    this.getDacTargetFromCentreTarget();
     this.getList();
  }
  selectVariety(){
    this.ngForm.patchValue({
        storage_location:null,
        city_code:null,
    })
    this.isEdit=false;
    this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
    this.getDacTargetFromCentreTarget();
     this.getList();

  }

  selectDistrict(event:any){
    this.ngForm.patchValue({
        city_code:null,
    })
    this.cityList=[];
    this.cityDetails={
      owner:'',
      address:''
    };
    this.getCityListByDistrict(event.target.value);
  }

  cityDetails:any={
    owner:'',
    address:''
  };
  selectCity(event:any){
    let data=this.cityList.find((item:any)=>item.city_code==event.target.value);
    this.cityDetails={
      owner:'',
      address:''
    };
    if(data){
      this.cityDetails=data;
    }
  }

 

 

  getCropName(){
    const payload={
      ...this.ngForm.value
    }
    this.zsrmServiceService.postRequestCreator(`get-crop-by-season`,'',payload).subscribe({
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
    this.zsrmServiceService.postRequestCreator(`get-nsr-achievement-variety-list`,'',payload).subscribe({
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

  resetField(){
    this.ngForm.patchValue({
      storage_location:null,
      city_code:null,
      qty_seed_storage:null,
      duration:null,
      reason:null,
      qty_reversed_saar:null,
      variety_code:''
    });
    // this.varietyList=[];
    this.cityList=[];
    this.centertargetData={};
    this.cityDetails={
      owner:'',
      address:''
    }

  }



  
  async onEditForm(row:any) {
    this.isEdit = true;
    this.rowId = row.id;
    await this.loadVarietyList(
      row.year,
      row.seed_class,
      row.season,
      row.crop_code
    );
    await this.loadCityList(
      row.storage_location
    );
    this.ngForm.patchValue({
      year: row.year,
      seed_class: row.seed_class,
      season: row.season,
      crop_code: row.crop_code,
      variety_code: row.variety_code,
      storage_location: row.storage_location,
      city_code: row.city_code,
      qty_seed_storage: row.qty_seed_storage,
      duration: row.duration,
      reason: row.reason,
      qty_reversed_saar: row.qty_reversed_saar
    });

    this.selectCity({
      target:{
        value: row.city_code
      }
    });

    this.getDacTargetFromCentreTarget();
       this.getList();
  }

  loadCityList(district_code:any): Promise<void> {

      return new Promise((resolve,reject)=>{

        this.zsrmServiceService
          .getRequestCreator(
            `get-city-list-by-district?district_code=${district_code}`,
            ''
          )
          .subscribe({
            next:(res:any)=>{

              if(res.Response.status_code===200){
                this.cityList = res.Response.data;
              }

              resolve();
            },
            error:(err)=>{
              reject(err);
            }
          });

      });

    }
    loadVarietyList(
      year:any,
      seed_class:any,
      season:any,
      crop_code:any
    ): Promise<void> {

      return new Promise((resolve,reject)=>{

        const payload = {
          year,
          seed_class,
          season,
          crop_code
        };

        this.zsrmServiceService
          .postRequestCreator(
            'get-nsr-achievement-variety-list',
            '',
            payload
          )
          .subscribe({
            next:(res:any)=>{
              if(res.Response.status_code===200){
                this.varietyList = res.Response.data;
              }
              resolve();
            },
            error:(err)=>{
              reject(err);
            }
          });

      });

    }

  // onEditForm(row:any){
  //   this.isEdit=true;
  //   this.rowId=row.id;
  //   this.getVarietyList(row.year,row.seed_class,row.season,row.crop_code);
  //   this.getCityListByDistrict(row.storage_location);
    
  //   setTimeout(()=>{
  //         this.ngForm.patchValue({
  //             year:row.year,
  //             seed_class:row.seed_class,
  //             season:row.season,
  //             crop_code:row.crop_code,
  //             variety_code:row.variety_code,
  //             storage_location:row.storage_location,
  //             city_code:row.city_code,
  //             qty_seed_storage:row.qty_seed_storage,
  //             duration:row.duration,
  //             reason:row.reason,
  //             qty_reversed_saar:row.qty_reversed_saar,
  //         })
  //         this.getDacTargetFromCentreTarget()
  //         this.selectCity({target:{value:row.city_code}});
  //         this.getList();
  //   },100)
  // }

  onSubmitForm(){
     if(this.isEdit==true){
        const data= this.ngForm.value;
        this.zsrmServiceService.postRequestCreator('edit-nsr-achievement-data','',{id:this.rowId,...data}).subscribe({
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
        this.zsrmServiceService.postRequestCreator('add-nsr-achievement-data','',data).subscribe({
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
    this.zsrmServiceService.getRequestCreator(`delete-nsr-achievement-data?id=${row.id}`,'').subscribe({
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
      season:this.ngForm.value.season,
      variety_code:this.ngForm.value.variety_code,
      crop_code:this.ngForm.value.crop_code,
    };
    this.zsrmServiceService.postRequestCreator('get-nsr-achievement-list','',payload).subscribe({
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


  getCityListByDistrict(district_code:any){
    this.zsrmServiceService.getRequestCreator(`get-city-list-by-district?district_code=${district_code}`,'').subscribe({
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
        console.log(err)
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
        storage_location:null,
        city_code:null,
        qty_seed_storage:null,
        duration:null,
        reason:null,
        qty_reversed_saar:null,
      });
      this.cropNameList=[];
      this.cityList=[];
      this.centertargetData={};
      this.cityDetails={
        owner:'',
        address:''
      }
      this.rows=[];
  }
}
