import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';

import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
// import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service'
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-seed-rolling-planing-crop-wise-report-master',
  templateUrl: './seed-rolling-planing-crop-wise-report-master.component.html',
  styleUrls: ['./seed-rolling-planing-crop-wise-report-master.component.css']
})
export class SeedRollingPlaningCropWiseReportMasterComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'Seed-rolling-planing-crop-wise.xlsx';





  //========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsCropGroupList: IDropdownSettings = {};
  inventoryYearData: any = [];
  seasonList: any = [];
  cropDropdownList: any = [];
  varietyData: any = [];
  enableTable: any = [];
  row: any = [];
  cropGroupDropdownList: any;



  //========================================================== Global variable end ====================================================//


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private srpServiceService: SeedRollingPlanningService,
    private http: HttpClient
  ) {


    this.dropdownSettingsYear = {
      idField: 'id',
      textField: 'year_name',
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

    this.dropdownSettingsCropList = {
      idField: 'id',
      textField: 'crop_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsCropGroupList = {
      idField: 'group_code',
      textField: 'group_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_name: [''],
      group_code: ['']
    });
  }

  ngOnInit(): void {
    this.getAllYear();
    // this.getAllSeason();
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
        this.getAllGroup(year);
        this.getAllCropBySeasonAndYear(season, year);
      });

    this.ngForm.get('group_code')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year = this.ngForm.get('year_of_indent')?.value;
        this.getAllCropBySeasonAndYear(season, year);
      });
  }


  getAllYear() {
    this.srpServiceService.getRequestCreatorNew('get-year').subscribe({
      next: ((res: any) => {
        this.inventoryYearData = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllSeason(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : []
    }
    this.ngForm.get('season')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.srpServiceService.postRequestCreator('get-season-by-year', null, payload).subscribe({
      next: (res => {
        this.seasonList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllGroup(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : [],
      season: this.ngForm.get('season')?.value ? this.ngForm.get('season')?.value.map((item: any) => item.id) : []
    }

    this.srpServiceService.postRequestCreator('get-crop-by-crop-group', null, payload).subscribe({
      next: (res => {
        this.cropGroupDropdownList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllCropBySeasonAndYear(season: any, year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : [],
      season: season ? season.map((item: any) => item.id) : []
    }
    this.ngForm.get('crop_name')?.reset();
    this.cropDropdownList = [];

    this.srpServiceService.postRequestCreator('get-crop-by-year-season', null, payload).subscribe({
      next: (res => {
        this.cropDropdownList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  getDataByYearSeasonAndCrop(season: any, year: any, crop: any) {
    const payload = {
      season: season ? season.map((item: any) => item.id) : [],
      year: year ? year.map((item: any) => item.id) : [],
      crop: crop ? crop.map((item: any) => item.id) : [],
      group_code: this.ngForm.get('group_code').value ? this.ngForm.get('group_code').value.map((item: any) => item.group_code) : []
    }

    this.srpServiceService.postRequestCreator('get-Data-by-year-season-crop-master', null, payload).subscribe({
      next: (res => {
        this.row = res;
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
      const season = this.ngForm.get('season')?.value;
      const year = this.ngForm.get('year_of_indent')?.value;
      const crop = this.ngForm.get('crop_name')?.value;
      this.getDataByYearSeasonAndCrop(season, year, crop);
    }
  }

  get isClearDisabled(): boolean {
    const { season, year_of_indent } = this.ngForm.value;

    return !(
      this.hasValue(season) ||
      this.hasValue(year_of_indent)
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
    this.getDataByYearSeasonAndCrop(season, year, crop);
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {

    // ============================================
    // DATE
    // ============================================

    const today = new Date();

    const dateStr =
      today.toLocaleDateString('en-GB');

    // ============================================
    // DATA ARRAY
    // ============================================

    const data: any[] = [];

    // ============================================
    // TITLE
    // ============================================

    data.push([
      `Seed Rolling Planing Crop Wise Report | Date: ${dateStr}`
    ]);

    data.push([]);

    // ============================================
    // HEADER
    // ============================================

    data.push([

      'Year',
      'Season',
      'Crop',
      'Indentor',
      'Total Area (in Ha)',
      'Seed Rate (Qt./Ha)',
      'SRR',
      'Breeder Seed (Qt.)',
      'Foundation Seed (Qt.)',
      'Certified Seed (Qt.)'

    ]);

    // ============================================
    // MAIN DATA
    // ============================================

    this.row?.years?.forEach((year: any) => {

      year?.seasons?.forEach((season: any) => {

        season?.crops?.forEach((crop: any) => {

          crop?.indentors?.forEach((indentor: any, i: number) => {

            data.push([

              i === 0 ? year.year : '',

              i === 0 ? season.season : '',

              i === 0 ? crop.crop_name : '',

              indentor.indentor_name,

              indentor.total_area,

              indentor.seed_rate,

              indentor.srr,

              indentor.breeder_seed,

              indentor.foundation_seed,

              indentor.total_required

            ]);

          });

          // ======================================
          // CROP TOTAL
          // ======================================

          data.push([

            '',
            '',
            '',
            'Crop Total',

            crop?.totals?.total_area || 0,

            crop?.totals?.seed_rate || 0,

            crop?.totals?.srr || 0,

            crop?.totals?.breeder_seed || 0,

            crop?.totals?.foundation_seed || 0,

            crop?.totals?.total_required || 0

          ]);

        });

        // ========================================
        // SEASON TOTAL
        // ========================================

        data.push([

          '',
          '',
          '',
          'Season Total',

          season?.totals?.total_area || 0,

          season?.totals?.seed_rate || 0,

          season?.totals?.srr || 0,

          season?.totals?.breeder_seed || 0,

          season?.totals?.foundation_seed || 0,

          season?.totals?.total_required || 0

        ]);

      });

      // ==========================================
      // YEAR TOTAL
      // ==========================================

      data.push([

        '',
        '',
        '',
        'Year Total',

        year?.totals?.total_area || 0,

        year?.totals?.seed_rate || 0,

        year?.totals?.srr || 0,

        year?.totals?.breeder_seed || 0,

        year?.totals?.foundation_seed || 0,

        year?.totals?.total_required || 0

      ]);

    });

    // ============================================
    // GRAND TOTAL
    // ============================================

    data.push([

      '',
      '',
      '',
      'Grand Total',

      this.row?.grandTotals?.total_area || 0,

      this.row?.grandTotals?.seed_rate || 0,

      this.row?.grandTotals?.srr || 0,

      this.row?.grandTotals?.breeder_seed || 0,

      this.row?.grandTotals?.foundation_seed || 0,

      this.row?.grandTotals?.total_required || 0

    ]);

    // ============================================
    // CREATE SHEET
    // ============================================

    const ws: XLSX.WorkSheet =
      XLSX.utils.aoa_to_sheet(data);

    // ============================================
    // MERGE TITLE
    // ============================================

    ws['!merges'] = [

      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: 9 }
      }

    ];

    // ============================================
    // COLUMN WIDTH
    // ============================================

    ws['!cols'] = [

      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
      { wch: 22 },
      { wch: 18 },
      { wch: 18 },
      { wch: 12 },
      { wch: 20 },
      { wch: 22 },
      { wch: 22 }

    ];

    // ============================================
    // STYLE
    // ============================================

    const range =
      XLSX.utils.decode_range(ws['!ref']!);

    for (let row = 0; row <= range.e.r; row++) {

      for (let col = 0; col <= range.e.c; col++) {

        const cellAddress =
          XLSX.utils.encode_cell({
            r: row,
            c: col
          });

        if (!ws[cellAddress]) continue;

        const cellValue =
          ws[cellAddress].v;

        const isTitleRow =
          row === 0;

        const isHeaderRow =
          row === 2;

        const isTotalRow =
          cellValue === 'Crop Total' ||
          cellValue === 'Season Total' ||
          cellValue === 'Year Total' ||
          cellValue === 'Grand Total';

        // ========================================
        // TITLE STYLE
        // ========================================

        if (isTitleRow) {

          ws[cellAddress].s = {

            font: {

              bold: true,
              sz: 18,
              color: { rgb: "FFFFFF" }

            },

            alignment: {

              horizontal: "center",
              vertical: "center"

            },

            fill: {

              fgColor: { rgb: "A63D14" }

            },

            border: {

              top: {
                style: "medium",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "medium",
                color: { rgb: "000000" }
              },

              left: {
                style: "medium",
                color: { rgb: "000000" }
              },

              right: {
                style: "medium",
                color: { rgb: "000000" }
              }

            }

          };

        }

        // ========================================
        // HEADER STYLE
        // ========================================

        else if (isHeaderRow) {

          ws[cellAddress].s = {

            font: {

              bold: true,
              color: { rgb: "FFFFFF" }

            },

            alignment: {

              horizontal: "center",
              vertical: "center",
              wrapText: true

            },

            fill: {

              fgColor: { rgb: "F28C13" }

            },

            border: {

              top: {
                style: "medium",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "medium",
                color: { rgb: "000000" }
              },

              left: {
                style: "medium",
                color: { rgb: "000000" }
              },

              right: {
                style: "medium",
                color: { rgb: "000000" }
              }

            }

          };

        }

        // ========================================
        // TOTAL STYLE
        // ========================================

        else if (isTotalRow) {

          ws[cellAddress].s = {

            font: {

              bold: true,
              color: { rgb: "000000" }

            },

            alignment: {

              horizontal: "center",
              vertical: "center",
              wrapText: true

            },

            fill: {

              fgColor: { rgb: "F3E5DC" }

            },

            border: {

              top: {
                style: "medium",
                color: { rgb: "BFBFBF" }
              },

              bottom: {
                style: "medium",
                color: { rgb: "BFBFBF" }
              },

              left: {
                style: "medium",
                color: { rgb: "BFBFBF" }
              },

              right: {
                style: "medium",
                color: { rgb: "BFBFBF" }
              }

            }

          };

        }

        // ========================================
        // NORMAL STYLE
        // ========================================

        else {

          ws[cellAddress].s = {

            alignment: {

              horizontal: "center",
              vertical: "center",
              wrapText: true

            },

            border: {

              top: {
                style: "thin",
                color: { rgb: "D9D9D9" }
              },

              bottom: {
                style: "thin",
                color: { rgb: "D9D9D9" }
              },

              left: {
                style: "thin",
                color: { rgb: "D9D9D9" }
              },

              right: {
                style: "thin",
                color: { rgb: "D9D9D9" }
              }

            }

          };

        }

      }

    }

    // ============================================
    // WORKBOOK
    // ============================================

    const wb: XLSX.WorkBook =
      XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      'SRP Report'
    );

    // ============================================
    // EXPORT
    // ============================================

    XLSX.writeFile(
      wb,
      'Seed_Rolling_Planing_Crop_Wise_Report.xlsx'
    );

  }
  
  download() {
    const name = 'Seed-Rolling-Planing-Crop-Wise';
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


  // table merge code
  getSeasonRowSpan(season: any): number {

    let total = 0;

    season?.crops?.forEach((crop: any) => {

      total += crop.indentors.length;

      total += 1; // crop total row

    });

    return total;

  }

  getYearRowSpan(year: any): number {

    let total = 0;

    year?.seasons?.forEach((season: any) => {

      season?.crops?.forEach((crop: any) => {

        total += crop.indentors.length;

        total += 1; // crop total row

      });

      total += 1; // season total row

    });

    return total;

  }

  isFirstYearRow(
    year: any,
    season: any,
    crop: any,
    iIndex: number
  ): boolean {

    return (
      year.seasons[0] === season &&
      season.crops[0] === crop &&
      iIndex === 0
    );

  }


  isFirstSeasonRow(
    season: any,
    crop: any,
    iIndex: number
  ): boolean {

    return (
      season.crops[0] === crop &&
      iIndex === 0
    );

  }
}
