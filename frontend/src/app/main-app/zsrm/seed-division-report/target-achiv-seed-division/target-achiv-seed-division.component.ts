import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-target-achiv-seed-division',
  templateUrl: './target-achiv-seed-division.component.html',
  styleUrls: ['./target-achiv-seed-division.component.css']
})
export class TargetAchivSeedDivisionComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'Targets & Achievements of Seed Replacement Rate by State.xlsx';
  srrArray: any = []

  //========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
    dropdownSettingsState:IDropdownSettings={};
  inventoryYearData: any = [];
  seasonList: any = [];
  cropDropdownList: any = [];
  varietyData: any = [];
  enableTable: any = [];
  row: any = [];
  stateList:any=[];                                                                       



  //========================================================== Global variable end ====================================================//


  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) {


    this.dropdownSettingsYear = {
      idField: 'year',
      textField: 'year',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeason = {
      idField: 'id',
      textField: 'season_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

      this.dropdownSettingsState = {
      idField: 'id',
      textField: 'state_name',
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

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      state_name:['',Validators.required],
      season: [''],
      crop_name: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.getAllYear();
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year = this.ngForm.get('year_of_indent')?.value;
        this.getAllStateByYear(year);
      });
    this.ngForm.get('state_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year = this.ngForm.get('year_of_indent')?.value;
        const state = this.ngForm.get('state_name')?.value;
        // this.getAllStateByYear(year);
        this.getAllCropByStateAndYear(year,state);
      });

  } 


  getAllYear() {
    this.zsrmServiceService.getRequestCreator('get-target-year-data-seed-division').subscribe({
      next: (res => {
        this.inventoryYearData = res.Response.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllStateByYear(year:any){
    const payload={
      year: year ? year.map((item: any) => item.year) : []
    }

    this.ngForm.get('state_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-target-year-data-seed-division-state-data', null, payload).subscribe({
      next: (res => {
        this.stateList   = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }


  getAllSeason(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : []
    }
    this.ngForm.get('season')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-season-by-year', null, payload).subscribe({
      next: (res => {
        this.seasonList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllCropByStateAndYear(year: any,state:any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : [],
      state:state?state.map((item:any)=>item.id) :[]
    }
    this.ngForm.get('crop_name')?.reset();
    this.cropDropdownList = [];

    this.zsrmServiceService.postRequestCreator('get-target-year-data-seed-division-crop-data', null, payload).subscribe({
      next: (res => {
        this.cropDropdownList = res.Response.data;
      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  getDataByYearStateAndCrop(year: any,state:any, crop: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : [],
      state: state ? state.map((item: any) => item.id) : [],
      crop: crop ? crop.map((item: any) => item.crop_code) : []
    }

    this.zsrmServiceService.postRequestCreator('get-zsrm-seed-division-target-and-achivement-report', null, payload).subscribe({
      next: (res => {
        if (res.Response.status_code == 200) {
          this.srrArray = res.Response.data;
          this.row = this.srrArray
        }
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  onSearch() {
    if ((!this.ngForm.controls["year_of_indent"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    else {
      const year = this.ngForm.get('year_of_indent')?.value;
      const state = this.ngForm.get('state_name')?.value;
      const crop = this.ngForm.get('crop_name')?.value;

      this.getDataByYearStateAndCrop(year,state, crop);
    }
  }
  get isClearDisabled(): boolean {
    const { season, year_of_indent, crop_name } = this.ngForm.value;

    return !(
      this.hasValue(year_of_indent) ||
      this.hasValue(crop_name)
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
    const year = this.ngForm.get('year_of_indent')?.value;
      const state = this.ngForm.get('state')?.value;
      const crop = this.ngForm.get('crop_name')?.value;
    this.row = [];
    this.getDataByYearStateAndCrop(year,state, crop);
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
    const element = document.getElementById('fs-download-target-achiv-excel-tables');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Targets & Achievements of Seed Replacement Rate by State | Date: ${dateStr}`]],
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

  // download() {
  //   const name = 'Crop-wise-srp-report';
  //   const element = document.getElementById('excel-table');
  //   const options = {
  //     filename: `${name}.pdf`,
  //     margin: [10, 3, 3, 3],

  //     image: { type: 'jpeg', quality: 1 },
  //     html2canvas: {
  //       dpi: 300,
  //       scale: 2,
  //       // width:50px,
  //       letterRendering: true,
  //       useCORS: true
  //     },
  //     jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
  //   };
  //   html2PDF().set(options).from(element).toPdf().save();
  // }

  //============== cropRow Span  =========================//
  getCropRowSpan(crop: any): number {
    return Object.keys(crop.seed_types || {}).length;
  }
  getYearRowSpan(year: any): number {
    let count = 0;
    year.states?.forEach((state: any) => {
      state.crops?.forEach((crop: any) => {
        count += crop.seed_types?.length || 0;
      });
    });
    return count;
  } 
  getStateRowSpan(state: any): number {
    let count = 0;
    state.crops?.forEach((crop: any) => {
      count += crop.seed_types?.length || 0;
    });
    return count;
  }


}
