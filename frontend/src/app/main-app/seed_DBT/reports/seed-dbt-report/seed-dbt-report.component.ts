

import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
@Component({
  selector: 'app-seed-dbt-report',
  templateUrl: './seed-dbt-report.component.html',
  styleUrls: ['./seed-dbt-report.component.css'],
  
})
export class SeedDbtReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'seed-dbt-report.xlsx';





  //========================================================== Global variable start ====================================================//
showGrid = false;
  dropdownSettingsStateList: IDropdownSettings = {};
  dropdownSettingsDistrictList: IDropdownSettings = {};
  dropdownSettingsSubDistrictList: IDropdownSettings = {};
  dropdownSettingsBlockList: IDropdownSettings = {};
  dropdownSettingsVillageList: IDropdownSettings = {};
  stateList: any = [];
  districtList: any = [];
  blockDropdownList: any = [];
  subDistrictDropdownList: any = [];
  villageDropdownList: any = [];
  varietyData: any = [];
  enableTable: any = [];
  row: any = [];



  //========================================================== Global variable end ====================================================//


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
    private http: HttpClient
  ) {


    this.dropdownSettingsStateList = {
      idField: 'state_code',
      textField: 'state_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsDistrictList = {
      idField: 'district_code',
      textField: 'district_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };



    this.dropdownSettingsBlockList = {
      idField: 'block_code',
      textField: 'block_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSubDistrictList = {
      idField: 'sub_district_code',
      textField: 'sub_district_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.dropdownSettingsVillageList = {
      idField: 'village_code',
      textField: 'village_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.ngForm = this.fb.group({
      district_name: ['', Validators.required],
      state_name: ['', Validators.required],
      sub_district_name: ['', Validators.required],
      village_name: ['', Validators.required],
      block_name: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.getAllState();
    // this.getAllSeason();
    this.ngForm.get('state_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const state = this.ngForm.get('state_name')?.value;
        console.log(state, "state...........................")
        this.getAllDistrict(state);
        // this.getAllCropBySeasonAndYear(season, year);
      });


    this.ngForm.get('district_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const district = this.ngForm.get('district_name')?.value;
        this.getAllBlockData(district);
        this.getAllSubDistrictData(district);
      });
    this.ngForm.get('sub_district_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const sub_district_name = this.ngForm.get('sub_district_name')?.value;


        this.getAllVillageData(sub_district_name)
      });

  }

  //======================================year=========================================
  getAllState() {
    this.zsrmServiceService.getRequestCreator('get-all-state-name-report').subscribe({
      next: (res => {
        this.stateList = res.data;
        console.log(this.stateList, ' this.inventoryYearData')
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  //===================================season==========================================
  getAllDistrict(year: any) {
    console.log(year, "year")
    const payload = {
      state_code: year ? year.map((item: any) => item.state_code) : []
    }
    this.ngForm.get('district_name')?.reset();
    this.ngForm.get('block_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-district-name-report', null, payload).subscribe({
      next: (res => {
        this.districtList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  //========================================state name==========================================

  getAllBlockData(district_code: any) {
    const payload = {
      district_code: district_code ? district_code.map((item: any) => item.district_code) : [],

    }

    this.ngForm.get('block_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-block-name-report', null, payload).subscribe({
      next: (res => {
        this.blockDropdownList = res.data;
        console.log(this.blockDropdownList, "this.stateDropdownList ")
      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  //crop name
  getAllSubDistrictData(district_code: any) {
    const payload = {
      district_code: district_code ? district_code.map((item: any) => item.district_code) : [],

    }

    this.ngForm.get('sub_district_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-sub-district-name-report', null, payload).subscribe({
      next: (res => {
        this.subDistrictDropdownList = res.data;

      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  getAllVillageData(sub_district_code: any) {
    const payload = {
      sub_district_code: sub_district_code ? sub_district_code.map((item: any) => item.sub_district_code) : [],

    }
   
    this.ngForm.get('village_name')?.reset();

    this.zsrmServiceService.postRequestCreator('get-all-village-name-report', null, payload).subscribe({
      next: (res => {
        this.villageDropdownList = res.data;

      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  getDataByYearSeasonStateAndCrop(state_code: any, district_code: any, sub_district_code: any, Village_code: any,block_code:any) {
    const payload = {
      state_code: state_code ? state_code.map((item: any) => item.state_code) : [],
      district_code: district_code ? district_code.map((item: any) => item.district_code) : [],
      sub_district_code: sub_district_code ? sub_district_code.map((item: any) => item.sub_district_code) : [],
      Village_code: Village_code ? Village_code.map((item: any) => item.Village_code) : [],
      block_code:block_code?block_code.map((item:any)=>item.block_code):[]
    }

    this.zsrmServiceService.postRequestCreator('get-all-seed-dbt-benfinicary-report', null, payload).subscribe({
      next: (res => {
        console.log(res, "res")
        this.row = res.data;
        console.log(this.row, "row");

      }),
      error: (err => {
        console.log(err)
      })
    })



  }
  onSearch() {
     const state = this.ngForm.get('state_name')?.value;
  const district = this.ngForm.get('district_name')?.value;

  if (state && district) {
    this.showGrid = true;
    
  } else {
    this.showGrid = false;
  }
    if ((!this.ngForm.controls["state_name"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }
    if ((!this.ngForm.controls["district_name"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Season.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }

  
    else {
     
       const state = this.ngForm.get('state_name')?.value;
    const block = this.ngForm.get('block_name')?.value;
    const sub_district = this.ngForm.get('sub_district_name')?.value;
    const district = this.ngForm.get('district_name')?.value;
    const village = this.ngForm.get('village_name')?.value;
    console.log(block,"block")
    this.getDataByYearSeasonStateAndCrop(state,district,sub_district,village,block)
      if (state && district ) {
        this.getDataByYearSeasonStateAndCrop(state,district,sub_district?sub_district:null,village?village:null,block?block:null)
      
      }
    }
  }
  get isSearchDisabled(): boolean {
    const { state_name,district_name,} = this.ngForm.value;

    return !(state_name && district_name);
  }


  get isClearDisabled(): boolean {
     const { state_name,district_name,} = this.ngForm.value;

    return !(
      this.hasValue(state_name) ||
      this.hasValue(district_name) 

    );
  }

  private hasValue(value: any): boolean {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  }

  clear() {
    this.ngForm.reset();
    const state = this.ngForm.get('state_name')?.value;
    const block = this.ngForm.get('block_name')?.value;
    const sub_district = this.ngForm.get('sub_district_name')?.value;
    const district = this.ngForm.get('district_name')?.value;
    const village = this.ngForm.get('village_name')?.value;
    this.getDataByYearSeasonStateAndCrop(state,block,sub_district,district,village);
    this.showGrid=false
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
    const element = document.getElementById('seed-dbt-beneficiary download-excel-tables');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Seed-DBT-Beneficiary| Date: ${dateStr}| Unit:Quintal`]],
      { origin: 'A1' }
    );
    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({
      s: { r: 0, c: 0 },
      e: { r: 0, c: 21 }
    });
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, this.fileName);
  }

  download() {
    const name = 'Seed-DBT-Beneficiary';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      margin: [10, 3, 3, 3],

      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 300,
        scale: 2,
        // width:50px,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }

}

