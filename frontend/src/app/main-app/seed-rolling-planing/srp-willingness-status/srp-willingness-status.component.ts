import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { Router } from '@angular/router';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { MasterService } from 'src/app/services/master/master.service';
import { environment } from 'src/environments/environment';
import { checkDecimalValue, checkLength } from 'src/app/_helpers/utility';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service';

@Component({
  selector: 'app-srp-willingness-status',
  templateUrl: './srp-willingness-status.component.html',
  styleUrls: ['./srp-willingness-status.component.css']
})
export class SrpWillingnessStatusComponent implements OnInit {
//===================== Global Variable Start=================================//
  ngForm!: FormGroup;
  inventoryYearData:any=[];
  inventorySeasonData:any=[];
  inventoryCropData:any=[];
    autoSearchTimeout: any;
//===================== Global Variable End=================================//
  constructor( private srpService: SeedRollingPlanningService,private fb: FormBuilder) { }
  ngOnInit(): void {
    this.createForm();
    this.loadYear();
    this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
      if(this.ngForm.value.year!='' && this.ngForm.value.season!='' && this.ngForm.value.crop_code!=''){
        this.triggerAutoSearch();

      }
    })
  }

    async triggerAutoSearch() {
    clearTimeout(this.autoSearchTimeout);

    this.autoSearchTimeout = setTimeout(() => {
         if(this.is_toggle=='state'){
          this.getDataList()
         }else if(this.is_toggle=='additional'){
          this.getAdditionalQuantityList();
         }
    }, 400); 
  }

  createForm(){
    this.ngForm=this.fb.group({
      year:['',Validators.required],
      season:['',Validators.required],
      crop_code:['',Validators.required],
       global_search: ['']
    })
    
  }


  loadYear(){
    const apiUrl = 'willingness-status-year';
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next:(res:any)=>{
        if(res.status){
          this.inventoryYearData=res.data;
        }else{
          this.inventoryYearData=[];
        }
      },
      error:(err)=>{
        console.log(err.message);
      }
    })

  }

  loadSeason(){
 const year=this.ngForm.controls['year']?.value
   this.ngForm.patchValue({
       season:'',
      crop_code:''
    })
    const apiUrl = 'willingness-status-season-by-year';
    this.srpService.postRequestCreator(apiUrl, null, {year:year}).subscribe({
      next:(res:any)=>{
        if(res.status){
          this.inventorySeasonData=res.data;
        }else{
          this.inventorySeasonData=[];
        }

      },
      error:(err)=>{
        console.log(err.message);
      }
    })

  }

  loadCrop(){
    const year=this.ngForm.controls['year']?.value
    const season=this.ngForm.controls['season']?.value;
    this.ngForm.patchValue({
      crop_code:''
    })
    const apiUrl = 'willingness-status-crop-by-season-year';
    this.srpService.postRequestCreator(apiUrl, null, {year:year,season:season}).subscribe({
      next:(res:any)=>{
        if(res.status){
          this.inventoryCropData=res.data;
        }else{
          this.inventoryCropData=[];
        }

      },
      error:(err)=>{
        console.log(err.message);
      }
    })

  }


  rows:any=[];
  getDataList(){
    const payload={
      year:this.ngForm.controls['year']?.value,
      season:this.ngForm.controls['season']?.value,
      crop:this.ngForm.controls['crop_code']?.value
    }
      const searchKeyword = String(
                this.ngForm.get('global_search')?.value || ''
              ).trim().toLowerCase();
    const apiUrl="willingness-status-data-by-year-season-crop";
    this.srpService.postRequestCreator(apiUrl, null,payload).subscribe({
      next:(res:any)=>{
        if (!res.status) {
          this.rows = [];
          return;
        }

          let originalData = res.data;
          if (searchKeyword && searchKeyword.trim() !== '') {
            const keyword = searchKeyword.toLowerCase();
            this.rows = originalData.filter((row: any) => {
              if (row?.m_variety?.variety_name?.toLowerCase().includes(keyword)) {
                return true;
              }
              return row?.srp_assign_crop_bspc_mappings?.some((mapping: any) => {
                if (mapping?.agency_details?.agency_name?.toLowerCase().includes(keyword)) {
                  return true;
                }
                return mapping?.willingness?.some((will: any) => {
                  if (String(will?.quantity || '').includes(keyword)) {
                    return true;
                  }
                  return will?.seed_rolling_plan_willingness_replaces?.some((rep: any) =>
                    rep?.m_crop_variety?.variety_name?.toLowerCase().includes(keyword)
                  );
                });

              });

            });

          } else {
            this.rows = originalData;
          }

      },
      error:(err)=>{
        console.log(err.message);
      }
    })


  }

  is_toggle:any='state';
  additionalQuantityRows=[];
  getAdditionalQuantityList(){
    const payload={
      year:this.ngForm.controls['year']?.value,
      season:this.ngForm.controls['season']?.value,
      crop:this.ngForm.controls['crop_code']?.value
    }
    const searchKeyword = String(this.ngForm.get('global_search')?.value || '').trim().toLowerCase();
    const apiUrl="get-additional-willingness-status-by-year-season-crop";
    this.srpService.postRequestCreator(apiUrl, null,payload).subscribe({
      next:(res:any)=>{
        if (!res.status) {
          this.additionalQuantityRows = [];
          return;
        }
        let originalData=res.data;
        this.additionalQuantityRows = originalData
      .map((agency: any) => {
        const filteredRecords = agency.records.filter((record: any) => {
          return (
            agency.agency_name?.toLowerCase().includes(searchKeyword) ||
            record.variety_name?.toLowerCase().includes(searchKeyword) ||
            String(record.quantity).includes(searchKeyword) ||
            record.remarks?.toLowerCase().includes(searchKeyword)
          );

        });
        if (filteredRecords.length > 0) {
          return {
            ...agency,
            records: filteredRecords
          };
        }
        return null;

      })
      .filter((agency: any) => agency !== null);

        // if(res.status){
        //   this.additionalQuantityRows=res.data;
        // }else{
        //   this.additionalQuantityRows=[];
        // }
      },
      error:(err)=>{
        console.log(err.message);
      }
    })
  }
  onToggleChange(value:any) {
    this.is_toggle=value;
    this.ngForm.patchValue({
      // year:'',
      // season:'',
      // crop_code:'',
      global_search:''
    })
    this.rows=[];
    this.additionalQuantityRows=[];
  }

  onClickSearchButtion(){
    if(this.is_toggle=='state'){
      this.getDataList();

    }else if(this.is_toggle=='additional'){
      this.getAdditionalQuantityList()
    }
  }


openReplacementRow(will: any) {
  will.showReplace = !will.showReplace;
}

getTotalRows(data: any): number {
  let total = 0;

  data?.srp_assign_crop_bspc_mappings?.forEach((mapping: any) => {
    total += this.getMappingRows(mapping);
  });

  return total || 1;
}

getMappingRows(mapping: any): number {
  let total = 0;

  mapping?.willingness?.forEach((will: any) => {

    if (will?.willingness === true) {
      total += 1;
    } else {
      const repCount = will?.seed_rolling_plan_willingness_replaces?.length;
      total += repCount && repCount > 0 ? repCount : 1;
    }

  });
  return total || 1;
}



}
