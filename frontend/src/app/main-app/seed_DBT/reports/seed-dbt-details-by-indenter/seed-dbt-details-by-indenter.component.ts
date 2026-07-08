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
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';
@Component({
  selector: 'app-seed-dbt-details-by-indenter',
  templateUrl: './seed-dbt-details-by-indenter.component.html',
  styleUrls: ['./seed-dbt-details-by-indenter.component.css']
})
export class SeedDbtDetailsByIndenterComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'seed-dbt-details-report.xlsx';





  //========================================================== Global variable start ====================================================//
  showGrid = false;
  dropdownSettingsYearList: IDropdownSettings = {};
  dropdownSettingsSeasonList: IDropdownSettings = {};
  dropdownSettingsCropGrpList: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsVarietyList: IDropdownSettings = {};
  yearList: any = [];
  seasonList: any = [];
  cropGrpList: any = [];
  cropDropdownList: any = [];
  vareityDropdownList: any = [];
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


    this.dropdownSettingsYearList = {
      idField: 'year',
      textField: 'fin_year',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeasonList = {
      idField: 'season_code',
      textField: 'season_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsCropGrpList = {
      idField: 'group_code',
      textField: 'group_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsCropList = {
      idField: 'crop_code',
      textField: 'crop_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.dropdownSettingsVarietyList = {
      idField: 'variety_code',
      textField: 'variety_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.ngForm = this.fb.group({
      fin_year: ['', Validators.required],
      season_name: ['', Validators.required],
      group_name: [[], Validators.required],
      crop_name: ['', Validators.required],
      variety_name: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.getAllYear();
    this.setupFormListeners()
    // this.getAllSeason();
    // this.ngForm.get('fin_year')?.valueChanges
    //   .pipe(debounceTime(300))
    //   .subscribe(() => {
    //     this.getAllSeason();
    //   });


    // this.ngForm.get('season_name')?.valueChanges
    //   .pipe(debounceTime(300))
    //   .subscribe(() => {
    //     this.getAllCropGroup();

    //   });
    // this.ngForm.get('group_name')?.valueChanges
    //   .pipe(debounceTime(300))
    //   .subscribe(() => {
    //     const group_name = this.ngForm.get('group_name')?.value;
    //     this.getAllCrop(group_name)
    //   });

    // this.ngForm.get('crop_name')?.valueChanges
    //   .pipe(debounceTime(300))
    //   .subscribe(() => {
    //     const variety_code = this.ngForm.get('crop_name')?.value;
    //     this.getAllVariety(variety_code)
    //   });
  }
  private isResetting = false; 

resetFields(fields: string[]) {
  this.isResetting = true; 
  fields.forEach(field => {
    this.ngForm.get(field)?.setValue([], { emitEvent: false });
  });
  this.isResetting = false; 
}
  setupFormListeners() {

  this.ngForm.get('fin_year')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) =>
        JSON.stringify(prev) === JSON.stringify(curr)
      ),
      filter(() => !this.isResetting) // skip if reset is in progress
    )
    .subscribe((value) => {
      if (value && value.length > 0) {
        this.resetFields(['season_name', 'group_name', 'crop_name', 'variety_name']);
        this.getAllSeason();
      } else {
    
        this.resetFields(['season_name', 'group_name', 'crop_name', 'variety_name']);
      }
    });

  this.ngForm.get('season_name')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) =>
        JSON.stringify(prev) === JSON.stringify(curr)
      ),
      filter(() => !this.isResetting) 
    )
    .subscribe((value) => {
      if (value && value.length > 0) {
        this.resetFields(['group_name', 'crop_name', 'variety_name']);
        this.getAllCropGroup();
      } else {
        this.resetFields(['group_name', 'crop_name', 'variety_name']);
      }
    });

  this.ngForm.get('group_name')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) =>
        JSON.stringify(prev) === JSON.stringify(curr)
      ),
      filter(() => !this.isResetting) 
    )
    .subscribe((value) => {
      if (value && value.length > 0) {
        this.resetFields(['crop_name', 'variety_name']);
        this.getAllCrop(value);
      } else {
        this.resetFields(['crop_name', 'variety_name']);
      }
    });

  this.ngForm.get('crop_name')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) =>
        JSON.stringify(prev) === JSON.stringify(curr)
      ),
      filter(() => !this.isResetting) 
    )
    .subscribe((value) => {
      if (value && value.length > 0) {
        this.resetFields(['variety_name']);
        this.getAllVariety(value);
      } else {
        this.resetFields(['variety_name']); 
      }
    });
}

  getAllYear() {
    this.zsrmServiceService.getRequestCreator('get-all-year-details-in').subscribe({
      next: (res => {
        this.yearList = Array.isArray(res.data) ? res.data : [res.data];
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllSeason() {
    this.ngForm.get('season_name')?.reset();
    this.ngForm.get('group_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.ngForm.get('variety_name')?.reset();
    this.zsrmServiceService.getRequestCreator('get-all-season-details-in').subscribe({
      next: (res => {
        this.seasonList = Array.isArray(res.data) ? res.data : [res.data];
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  //========================================state name==========================================

  getAllCropGroup() {

    this.ngForm.get('group_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.ngForm.get('variety_name')?.reset();
    this.zsrmServiceService.getRequestCreator('get-all-crop-grp-details-in').subscribe({
      next: (res => {
        this.cropGrpList = Array.isArray(res.data) ? res.data : [res.data];
        console.log(this.cropGrpList, "this.stateDropdownList ")
      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  //crop name
  getAllCrop(group_name: any) {
    const payload = {
      group_code: group_name ? group_name.map((item: any) => item.group_code) : [],
    }

    this.ngForm.get('crop_name')?.reset();
    this.ngForm.get('variety_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-crop-details-in', null, payload).subscribe({
      next: (res => {
        this.cropDropdownList = Array.isArray(res.data) ? res.data : [res.data];
      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  //variety name
  getAllVariety(variety_name: any) {
    const payload = {
      crop_code: variety_name ? variety_name.map((item: any) => item.crop_code) : [],
    }
    this.ngForm.get('variety_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-variety-details-in', null, payload).subscribe({
      next: (res => {
        this.vareityDropdownList = Array.isArray(res.data) ? res.data : [res.data];
      }),
      error: (err => {
        console.log(err)
      })
    })

  }
  //all data
  getDataByYearSeasonStateAndCrop(year: any, season: any, group_code: any, crop_code: any,variety_code: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : [],
      season_code: season ? season.map((item: any) => item.season_code) : [],
      group_code: group_code ? group_code.map((item: any) => item.group_code) : [],
      crop_code: crop_code ? crop_code.map((item: any) => item.crop_code) : [],
      variety_code: variety_code ? variety_code.map((item: any) => item.variety_code) : []
    }
    this.zsrmServiceService.postRequestCreator('get-all-seed-dbt-details-in', null, payload).subscribe({
      next: (res => {
        this.row = res.data;

      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  onSearchDBT() {
    const state = this.ngForm.get('fin_year')?.value;
    const district = this.ngForm.get('season_name')?.value;

    if (state && district) {
      this.showGrid = true;
    } else {
      this.showGrid = false;
    }
    if ((!this.ngForm.controls["fin_year"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }
    if ((!this.ngForm.controls["season_name"].value)) {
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
      const year = this.ngForm.get('fin_year')?.value;
      const season = this.ngForm.get('season_name')?.value;
      const group_code = this.ngForm.get('group_name')?.value;
      const crop_code = this.ngForm.get('crop_name')?.value;
      const variety_code = this.ngForm.get('variety_name')?.value;
  
      // this.getDataByYearSeasonStateAndCrop(year, season, group_code, crop_code, variety_code)
      if (year && season) {
        this.getDataByYearSeasonStateAndCrop(year,season,  group_code ? group_code : null, crop_code ?crop_code : null, variety_code? variety_code : null)

      }
    }
  }
  get isSearchDisabled(): boolean {
    const { state_name, district_name } = this.ngForm.value;

    return !(state_name && district_name);
  }


  get isClearDisabled(): boolean {
    const { fin_year, season_name } = this.ngForm.value;

    return !(
      this.hasValue(fin_year) ||
      this.hasValue(season_name)

    );
  }

  private hasValue(value: any): boolean {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  }

  clear() {
    this.showGrid = false;
    this.ngForm.reset();
    const year = this.ngForm.get('fin_year')?.value;
    const season = this.ngForm.get('season_name')?.value;
    const crop = this.ngForm.get('crop_name')?.value;
    const group = this.ngForm.get('group_name')?.value;
    const variety = this.ngForm.get('variety_name')?.value;
    this.getDataByYearSeasonStateAndCrop(year, season, group, crop, variety);
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
    const element = document.getElementById('seed-dbt-details download-excel-tables');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Seed-DBT-Details | Date: ${dateStr}| Unit:Quintal`]],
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
    const name = 'Seed-DBT-Details';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      margin: [10, 3, 3, 3],

      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 300,
        scale: 2,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }

}

