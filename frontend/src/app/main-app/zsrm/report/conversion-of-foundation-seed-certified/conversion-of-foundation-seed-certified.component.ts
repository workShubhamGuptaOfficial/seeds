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
import { ConversionOfFoundationSeedCertifiedCropWiseComponent } from '../conversion-of-foundation-seed-certified-crop-wise/conversion-of-foundation-seed-certified-crop-wise.component';

@Component({
  selector: 'app-conversion-of-foundation-seed-certified',
  templateUrl: './conversion-of-foundation-seed-certified.component.html',
  styleUrls: ['./conversion-of-foundation-seed-certified.component.css']
})
export class ConversionOfFoundationSeedCertifiedComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  // start dynamic code for crop wise report
  @ViewChild(ConversionOfFoundationSeedCertifiedCropWiseComponent)
  childComponent!: ConversionOfFoundationSeedCertifiedCropWiseComponent;
  // start dynamic code for crop wise report

  ngForm!: FormGroup;
  fileName = 'Conversion of Foundation Seed into Certified Seed.xlsx';

  yearsData: any;
  seasonData: any;
  cropGroupData: any;
  cropData: any;
  crop_groups;
  cropListData
  selectCrop_group;
  crop_name_list = []
  dropdownSettings: IDropdownSettings = {};
  dropdownSettings1: IDropdownSettings = {};
  dropdownSettingsCrop: IDropdownSettings = {};
  dropdownSettingsCrop1: IDropdownSettings = {};
  varietyData: any;
  totalIndentedQuantity: any;
  totalProduction: any;
  totalSurplus: any;
  spa_names

  selectedYear: any;
  selectedCropGroup: any;
  selectedCropName: any;
  today = new Date();

  indentData: any;
  cropGroupDataSecond: any;
  selectCrop_name: any;
  isCropName = false;
  cropDataSecond: any;
  inventoryYearData: any = [];
  seasonList: any = [];
  cropGroupList: any;
  cropTypeList: any;
  cropVarietList: any;
  state_cultivation: any;
  cropGroupListArr = [];
  dataArr = [];
  finalData: any[];
  sumData: any[];
  selectCrop_variety: any;
  variety_names: any;
  enableTable = false;
  spaName: any;
  cropList = [];
  cropDataList: any[];
  cropVarietListSecond: any;
  cropNameArr: any;
  spa_namesArr: any;
  totalData: any;
  rows: any = [];
  data = [
    {
      "state_code": 9,
      "crop_data": [
        {
          "crop_code": "A0107",
          "crop_name": "Wheat",
          "spa_data": [
            {
              "spa_code": 1001,
              "spa_name": "xyz",
              "spa_sector": "sec1",
              "FS_used": 100,
              "CS_prod_from_FS": 1000,
              "CS_to_CS_prod": 5000,
              "carry_over_CS": 100,
              "total_avl_CS": 6100
            },
            {
              "spa_code": 1002,
              "spa_name": "xyz1",
              "spa_sector": "sec2",
              "FS_used": 100,
              "CS_prod_from_FS": 1000,
              "CS_to_CS_prod": 5000,
              "carry_over_CS": 100,
              "total_avl_CS": 6100
            }]
        }
      ]

    }
  ]

  // start dynamic code for crop wise report
  showReport: boolean = false;
  selectedCrop: any;
  dateValue: any;
  filterInfo: any;
  unit: any = "Quintal";
  pageTitle: any;
  columns = [
    { key: 'FS_used', label: 'FS Used' },
    { key: 'CS_prod_from_FS', label: 'CS Produced from FS' },
    { key: 'smrAchived', label: 'SMR Achived' },
    { key: 'CS_to_CS_prod', label: 'CS to CS Production' },
    { key: 'total', label: 'Total CS Produced' },
  ];
  selectedSeason: any;
  reportTitle: any = "Conversion of Foundation Seed into Certified Seed"
  // end dynamic code for crop wise report
  isSearched: boolean = false;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
  ) {
    this.createForm();
  }


  createForm() {
    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required]
    });

    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['season'].setValue('');
        this.isSearched = false;
        this.variety_names = ''
      }
    });
    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isSearched = false;
      }
    });
  }


  ngOnInit(): void {
    this.getYear();
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    this.dateValue = dateStr;
  }

  getYear() {
    const api = "get-year";
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.inventoryYearData = res.data;
        } else {
          this.inventoryYearData = [];
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  getSeason() {
    const year = this.ngForm.value.year_of_indent;
    const api = `get-season?year=${year}`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.seasonList = res.data;
        } else {
          this.seasonList = [];
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  getList() {
    const year = this.ngForm.value.year_of_indent;
    const season = this.ngForm.value.season;
    if (!year || !season) {
      return;
    }
    const api = `get-state-cropWise-conv-fdn-to-cert-seed?year=${year}&season=${season}`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        this.rows = res?.data?.[0]?.crop_data || [];
        // this.rows = this.data?.[0]?.crop_data || [];
        // console.log(this.rows);
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }


  getSeasonLabel(season: string, year: string): string {
    if (!season || !year) return '';

    const s = season.toLowerCase().trim();

    // "2025-26" → 2025, 2026
    let startYear: number;
    let endYear: number;
    let part: number;
    if (year.includes('-')) {
      const parts = year.split('-');
      startYear = Number(parts[0]);
      endYear = Number('20' + parts[1]);
      part = Number(parts[1])
    } else {
      startYear = Number(year);
      endYear = startYear + 1;
    }

    if (s === "kharif") {
      return `KHARIF (${startYear})`;
    }

    if (s === "rabi") {
      return `RABI (${startYear}-${part})`;
    }

    if (s === "zaid") {
      return `ZAID (${endYear})`;
    }

    return '';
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
      this.getList();
      this.isSearched = true;
    }
  }

  clear() {
     this.isSearched = false;
    this.ngForm.controls['year_of_indent'].patchValue("");
    this.ngForm.controls['season'].patchValue("");
    this.ngForm.controls['crop_group'].patchValue("");
    this.ngForm.controls['crop_name'].patchValue("");
    this.ngForm.controls['variety_name'].setValue('');
    this.ngForm.controls['crop_type'].setValue('');
    this.ngForm.controls['spa_name'].setValue('');
    // this.seasonList = [];
    this.cropNameArr = '';
    this.spa_namesArr = []
    this.selectCrop_group = '';
    this.cropVarietList = []



    this.spa_names = ''
    this.variety_names = '';
    this.enableTable = false;

    this.isCropName = false;

    this.varietyData = []
    this.selectedYear = '';
    this.selectedCropGroup = '';
    this.selectedCropName = '';
    this.finalData = [];
    this.totalData = []
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }


  exportexcel(): void {
    const element = document.getElementById('fs-download-excel-tables');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Conversion of Foundation Seed into Certified Seed | Date: ${this.dateValue} | Unit:Quintal`]],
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

    const name = 'Crop-wise-srp-report';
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

  cnclick() {
    document.getElementById('crop_name').click();
  }

  crop_name(item: any) {
    this.selectCrop_group = item && item.crop_name ? item.crop_name : '';
    this.ngForm.controls['crop_name'].setValue(item && item.id ? item.id : '')
    console.log(this.ngForm.controls['crop_name'].value, 'item', item)
  }

  getTotal(data: any[], key: string): number {
    return data?.reduce((sum, item) => sum + (Number(item[key]) || 0), 0) || 0;
  }
  getGrandTotal(key: string): number {
    return this.rows?.reduce((cropSum, crop) => {
      const spaTotal = crop?.spa_data?.reduce((sum, spa) => {
        return sum + (Number(spa[key]) || 0);
      }, 0) || 0;

      return cropSum + spaTotal;
    }, 0) || 0;
  }

  // start dynamic code for crop wise report
  openReport(crop: any, cropName: any) {
    this.showReport = true;
    setTimeout(() => {
      this.childComponent?.getParam({
        "year": this.ngForm.value.year_of_indent,
        "season": this.ngForm.value.season,
        "cropCode": crop,
        "cropName": cropName,
        "endpoint": "getStateCropWiseConvOfFdnToCertSeed",
        "reportType": "fundation"
      });
      this.childComponent?.getList();
    });
  }

  onBack() {
    this.showReport = false;
    this.selectedCrop = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // end dynamic code for crop wise report
}
