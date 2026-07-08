import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-centre-target',
  templateUrl: './centre-target.component.html',
  styleUrls: ['./centre-target.component.css']
})
export class CentreTargetComponent implements OnInit {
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


  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) { 
    this.createForm();
  }

  ngOnInit(): void {
    this.getFinancialYear();
    this.getImplementingAgency();
    this.getSeason();
    this.getCropGroup();
  }

  createForm(){
      this.ngForm = this.fb.group({
        year:[null,[Validators.required]],
        implementing_agency:[null,[Validators.required]],
        seed_class:['Foundation',[Validators.required]],
        season:['K',[Validators.required]],
        crop_group:[null,[Validators.required]],
        crop_code:[null,[Validators.required]],
        variety_code:[null,[Validators.required]],
        qty_target:[null,[Validators.required]]
      });
  }
  resetField(){
    this.ngForm.patchValue({
      qty_target:null,
      variety_code:null
    });
    // this.cropNameList=[];
    // this.varietyList=[];
  }

  selectYear(){
     this.ngForm.patchValue({
      implementing_agency:null,
      crop_group:null,
      crop_code:null,
        variety_code:null
    });
    this.isEdit=false;
    this.getList()
  }

  selectImpementingAgency(){
     this.ngForm.patchValue({
        crop_group:null,
        crop_code:null,
        variety_code:null
    });
    this.getList()

  }

    selectSeedClass(){
      this.ngForm.patchValue({
        crop_group:null,
        crop_code:null,
        variety_code:null
      });
      this.getList()
    }

     selectSeason(){
      this.ngForm.patchValue({
        crop_group:null,
        crop_code:null,
        variety_code:null
      });
      this.getList()
    }
     selectCropGroup(event:any){
      this.ngForm.patchValue({
        crop_code:null,
        crop_name:null,
        variety_code:null,
        variety_name:null
      });
      this.getCropName(event.target.value,this.ngForm.value.season);
      this.getList();

    }
  selectCropData(event:any){
    this.ngForm.patchValue({
      variety_code:null,
      variety_name:null
    });
    this.getVarietyName(event.target.value);
    this.getList();
  }


  async onEditForm(row: any) {
    this.rowId = row.id;
    this.isEdit = true;
    this.ngForm.patchValue({
      year: row.year,
      implementing_agency: row.implementing_agency,
      seed_class: row.seed_class,
      season: row.season,
      crop_group: row.crop_group
    });
    await this.loadCropName(
      row.crop_group,
      row.season
    );
    this.ngForm.patchValue({
      crop_code: row.crop_code
    });
    await this.loadVarietyName(
      row.crop_code
    );
    this.ngForm.patchValue({
       year: row.year,
      implementing_agency: row.implementing_agency,
      seed_class: row.seed_class,
      season: row.season,
      crop_group: row.crop_group,
        crop_code: row.crop_code,
      variety_code: row.variety_code,
      qty_target: row.qty_target
    });
    // this.getList();
  }

loadCropName(
  crop_group: any,
  season_code: any
): Promise<void> {

  return new Promise((resolve, reject) => {

    this.zsrmServiceService
      .getRequestCreator(
        `get-centre-target-crop-name?crop_group=${crop_group}&&season_code=${season_code}`,
        ''
      )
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


loadVarietyName(
  crop_code: any
): Promise<void> {

  return new Promise((resolve, reject) => {

    this.zsrmServiceService
      .getRequestCreator(
        `get-centre-target-variety-name?crop_code=${crop_code}`,
        ''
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




  onSubmitForm(){
    if(this.isEdit==true){
       const data= this.ngForm.value;
      this.zsrmServiceService.postRequestCreator('edit-centre-target-data','',{id:this.rowId,...data}).subscribe({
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
      this.zsrmServiceService.postRequestCreator('add-centre-target-data','',data).subscribe({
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


  getList(){
    const payload={
      year:this.ngForm.value.year,
      seed_class:this.ngForm.value.seed_class,
      season:this.ngForm.value.season,
      crop_code:this.ngForm.value.crop_code,
      variety_code:this.ngForm.value.variety_code,

      crop_group:this.ngForm.value.crop_group,
      implementing_agency:this.ngForm.value.implementing_agency
      
    }
    this.zsrmServiceService.postRequestCreator('get-centre-target-data','',payload).subscribe({
          next:(res=>{
            if(res.Response.status_code==200){
             this.rows=res.Response.data;
             if(this.rows.length==0){
               this.isEdit=false;
             }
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

  onDeleteForm(row:any){
    this.zsrmServiceService.getRequestCreator(`delete-centre-target-data?id=${row.id}`,'').subscribe({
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
          console.log(err)
        })
    })
  }

  getFinancialYear(){
    this.zsrmServiceService.getRequestCreator('get-nsr-year','').subscribe({
          next:(res=>{
            if(res.Response.status_code==200){
              console.log("Y")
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

  getImplementingAgency(){
    this.zsrmServiceService.getRequestCreator('get-centre-target-implementing-agency','').subscribe({
          next:(res=>{
            if(res.Response.status_code==200){
              console.log("IM")
              this.implementingAgencyList=res.Response.data;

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

  
  getSeason(){
    this.zsrmServiceService.getRequestCreator('get-nsr-season','').subscribe({
          next:(res=>{
          // this.cropDropdownList=res.data;
          if(res.Response.status_code==200){
            console.log("Seas")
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

    
  getCropGroup(){
    this.zsrmServiceService.getRequestCreator('get-nsr-crop-group','').subscribe({
          next:(res=>{
          // this.cropDropdownList=res.data;
            if(res.Response.status_code==200){
              console.log("Crop_group")
              this.cropgroupList=res.Response.data;
              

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

 

  getCropName(crop_group:any,season_code:any){
    this.zsrmServiceService.getRequestCreator(`get-centre-target-crop-name?crop_group=${crop_group}&&season_code=${season_code}`,'').subscribe({
          next:(res=>{
          // this.cropDropdownList=res.data;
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


  getVarietyName(crop_code:any){
    this.zsrmServiceService.getRequestCreator(`get-centre-target-variety-name?crop_code=${crop_code}`,'').subscribe({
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
          // this.cropDropdownList=res.data;
        }),
        error:(err=>{
          console.log(err)
        })
    })

  }

  resetForm(){
    this.ngForm.patchValue({
         year:null,
        implementing_agency:null,
        seed_class:'Foundation',
        season:'K',
        crop_group:null,
        crop_code:null,
        variety_code:null,
        qty_target:null
    })
    this.cropNameList=[];
    this.varietyList=[];
    // this.getList();
    this.rows=[];
  }



}
