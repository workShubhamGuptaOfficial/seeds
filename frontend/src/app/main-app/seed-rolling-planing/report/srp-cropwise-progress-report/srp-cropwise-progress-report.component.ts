import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx-js-style';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service'
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { SrpVarietywiseProgressReportComponent } from '../srp-varietywise-progress-report/srp-varietywise-progress-report.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';

@Component({
  selector: 'app-srp-cropwise-progress-report',
  templateUrl: './srp-cropwise-progress-report.component.html',
  styleUrls: ['./srp-cropwise-progress-report.component.css']
})
export class SrpCropwiseProgressReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  @ViewChild(SrpVarietywiseProgressReportComponent) SrpVarietywiseProgressReportComponent: SrpVarietywiseProgressReportComponent | undefined = undefined;

  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  ngForm!: FormGroup;
  fileName = 'Seed-rolling-planing-variety-wise.xlsx';

  showGrid: boolean = false
  //========================================================== Global variable start ==================================//
  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsState: IDropdownSettings = {};
  inventoryYearData: any = [];
  seasonList: any = [];
  cropDropdownList: any = [];
  varietyData: any = [];
  enableTable: any = [];
  row: any = [];
  cropGrop: any;
  indenterList: any;
  userId: any;
  userType: any;
  searchKeyword: string = '';
  filteredTableData: any[];
  //========================================================== Global variable end ====================================//

  //========================================================== Constructor start ======================================//
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private srpServiceService: SeedRollingPlanningService,
    private http: HttpClient,
    private service: SeedServiceService
  ) {
    this.dropdownSettingsYear = {
      idField: 'year',
      textField: 'year_range',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeason = {
      idField: 'season_code',
      textField: 'season',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsCropList = {
      idField: 'group_code',
      textField: 'group_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsState = {
      singleSelection: true,
      idField: 'user_id',
      textField: 'name',
      enableCheckAll: false,
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_group: ['',],
      indetor_id: [''],
      searchKeyword:['']
    });
  }
  //========================================================== Constructor end ======================================//

  //========================================================== ngOninit start =======================================//

  ngOnInit(): void {
    this.getAllYear();
    this.getCropGroup();
    this.getIndenterList();
    const userData = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(userData);
    this.userType = data.user_type;
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year = this.ngForm.get('year_of_indent')?.value;
        this.getAllSeason(year);
      });
    this.ngForm.get('season')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year = this.ngForm.get('year_of_indent')?.value;
        // this.getAllCropBySeasonAndYear(season, year);
      });
  }
  //========================================================== ngOninit end! =======================================//

  async getIndenterList() {
    this.service
      .getRequestCreatorNew("get-indenter-list")
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
          && apiResponse.EncryptedResponse.status_code == 200) {
          this.indenterList = apiResponse.EncryptedResponse.data;
        }
      });
  }

  //========================================================== Api call start =======================================//
  getAllYear() {
    this.srpServiceService.getRequestCreatorNew('get-year-list').subscribe({
      next: ((res: any) => {
        this.inventoryYearData = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllSeason(year: any) {

    this.srpServiceService.getRequestCreatorNew('get-season-list').subscribe({
      next: ((res: any) => {
        this.seasonList = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  getCropGroup() {
    const payload = {

    }

    this.srpServiceService.postRequestCreator('get-crop-by-crop-group', null, payload).subscribe({
      next: (res => {
        this.cropGrop = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  // getAllCropBySeasonAndYear(season: any, year: any) {
  //   console.log('year======',year);
  //   console.log('year======',season);
  //   const payload = {
  //     year: year?year:'',
  //     season: season?season:''
  //   }
  //   this.ngForm.get('crop_name')?.reset();
  //   this.cropDropdownList = [];
  //   this.srpServiceService.postRequestCreator('get-crop-by-year-season', null, payload).subscribe({
  //     next: (res => {
  //       this.cropDropdownList = res.data;
  //     }),
  //     error: (err => {
  //       console.log(err)
  //     })
  //   })

  // }

  getDataByYearSeasonAndCrop() {
    // const year = this.ngForm.get('year_of_indent')?.value?.map(
    //   (x: any) => x.year
    // );

    // const season = this.ngForm.get('season')?.value?.map(
    //   (x: any) => x.season
    // );

    // const cropGroup = this.ngForm.get('crop_group')?.value?.map(
    //   (x: any) => x.group_code
    // );

    const payload = {
      "year": this.ngForm.controls['year_of_indent']?.value,
      "season": this.ngForm.controls['season']?.value,
      "crop_group": this.ngForm.controls['crop_group']?.value,
      "indentor_id": this.ngForm.controls['indentor_id']?.value?.[0]?.user_id
    };

    this.srpServiceService.postRequestCreator('get-srp-progress-report', null, payload).subscribe({
      next: (res => {
        this.row = res.EncryptedResponse.data.data;
        this.filteredTableData = [...this.row];
      }),
      error: (err => {
        console.log(err)
      })
    })
  }
  //========================================================== Api call end! ======================================//


  //========================================================== Search and clear start ==============================//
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
    if ((!this.ngForm.controls["season"].value)) {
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
      // const season = this.ngForm.controls['season']?.value;
      // const year = this.ngForm.controls['year_of_indent']?.value;
      // const crop_group = this.ngForm.get('crop_name')?.value;
      this.getDataByYearSeasonAndCrop();
    }
  }

  get isClearDisabled(): boolean {
    const { season, year_of_indent, crop_name } = this.ngForm.value;
    return !(
      this.hasValue(season) ||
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
    const season = this.ngForm.get('season')?.value;
    const year = this.ngForm.get('year_of_indent')?.value;
    const crop = this.ngForm.get('crop_name')?.value;
    this.getDataByYearSeasonAndCrop();
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }
  //========================================================== Search and clear end! =================================//

  //========================================================== Excel download start! =================================//

  exportexcel(): void {
    const element = document.getElementById('srp-download-excel-varitey-tables') as HTMLElement;
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element, { raw: true });
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: "A1" });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Seed Rolling Planing Variety Wise   |   Date: ${dateStr}`]],
      { origin: "A1" }
    );

    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({
      s: { r: 0, c: 0 },
      e: { r: 0, c: 8 }
    });

    const range = XLSX.utils.decode_range(ws['!ref']!);
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 1, c: col });
      if (ws[cellAddress]) {
        ws[cellAddress].s = {
          font: { bold: true }
        };
      }
    }

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SRP Report');
    XLSX.writeFile(wb, "SRP Crop Wise Progress Report.xls");
  }
  //========================================================== Excel download end! ===================================//

  //========================================================= PDF download start =====================================//
  download() {
    const name = 'Seed-Rolling-Planing-Variety-Wise';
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
  //========================================================= PDF download end =======================================//

  openCropDetails(crop: any) {
    console.log(crop);
    this.showGrid = true;
    let param = {
      year: this.ngForm.controls['year_of_indent']?.value,
      season: this.ngForm.controls['season']?.value,
      crop_code: crop.crop_code,
      crop_name: crop.crop_name,
      // 1. Double-check your spelling of 'indentor_id' here
      // 2. Safe-navigation through the array and object property
      indentor_id: this.ngForm.controls['indentor_id']?.value?.[0]?.user_id || null
    }

    setTimeout(() => {
      this.SrpVarietywiseProgressReportComponent
        ?.getDataByYearSeasonAndCrop(param);

    }, 0);
    // API call / modal open / navigation
  }

  getStatusClass(status: string): string {

    switch (status) {

      case 'Completed':
        return 'status-completed';

      case 'Working':
        return 'status-working';

      case 'Pending':
        return 'status-pending';

      default:
        return '';
    }
  }

  onBackToCropReport() {
    this.showGrid = false;
  }
  //  KeyWord function
  filterData() {
    console.log('searchKeyword',this.searchKeyword);
    // Agar input field khali hai, toh poora data wapas dikha do
    if (!this.ngForm.controls['searchKeyword'].value || !this.ngForm.controls['searchKeyword'].value.trim()) {
      this.filteredTableData = [...this.row];
      return;
    }

    const keyword = this.ngForm.controls['searchKeyword'].value.toLowerCase().trim();

    // Original master array se filter karke filtered array me daal rahe hain
    this.filteredTableData = this.row.filter(item => {
      return item.crop_name && item.crop_name.toLowerCase().includes(keyword);
    });
  }

  // Clear button 
  onClear() {
    this.ngForm.controls['searchKeyword'].setValue('');
    this.filteredTableData = [...this.row]; // Table firse reset ho jayegi
  }
}
