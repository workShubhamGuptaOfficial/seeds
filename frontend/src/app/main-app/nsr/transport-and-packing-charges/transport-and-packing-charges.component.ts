import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-transport-and-packing-charges',
  templateUrl: './transport-and-packing-charges.component.html',
  styleUrls: ['./transport-and-packing-charges.component.css']
})
export class TransportAndPackingChargesComponent implements OnInit {

   ngForm!: FormGroup;
   rows:any=[];
   financialYear:any=[];
   isEdit:Boolean=false;
   rowId:any='';

  constructor(private fb: FormBuilder, private zsrmServiceService: ZsrmServiceService,) {
    this.createFilterForm();
   }

  ngOnInit(): void {  
    this.getFinancialYear();
    // this.getList();
  }

  createFilterForm(){
    this.ngForm = this.fb.group({
        year:[null,[Validators.required]],
        transportation_charges:[null,[Validators.required]],
        packing_charges:[null,[Validators.required]]
    });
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

  selectYear(){
     this.getList();
  }

  onEditForm(row:any){
    this.isEdit=true;
    this.rowId=row.id;
    this.ngForm.patchValue({
      year:row.year,
      transportation_charges:row.transportation_charges,
      packing_charges:row.packing_charges 
    })
    this.getList(); 
  }
  onDeleteForm(row:any){
    this.zsrmServiceService.getRequestCreator(`delete-transport-and-packing-charges?id=${row.id}`,'').subscribe({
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
            console.log(err);
          })
        })
  }

  resetField(){
    this.ngForm.patchValue({
       transportation_charges:null,
      packing_charges:null
    })
  }

  onSubmitForm(){
      if(this.isEdit==true){
        const data= this.ngForm.value;
        this.zsrmServiceService.postRequestCreator('edit-transport-and-packing-charges','',{id:this.rowId,...data}).subscribe({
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
        this.zsrmServiceService.postRequestCreator('add-transport-and-packing-charges','',data).subscribe({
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
      year:this.ngForm.value.year
    };
    this.zsrmServiceService.postRequestCreator('get-transport-and-packing-charges','',payload).subscribe({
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

  limitDecimal(event: any) {
    let value = event.target.value;

    if (value.includes('.')) {
      const parts = value.split('.');
      parts[1] = parts[1].slice(0, 2); // allow only 2 digits
      event.target.value = parts.join('.');
    }
  }

  resetForm(){
    this.ngForm.reset();
    this.rows=[];
  }

}
