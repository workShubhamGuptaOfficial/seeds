import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';

@Component({
  selector: 'app-conversion-of-foundation-seed-certified-crop-wise',
  templateUrl: './conversion-of-foundation-seed-certified-crop-wise.component.html',
  styleUrls: ['./conversion-of-foundation-seed-certified-crop-wise.component.css']
})
export class ConversionOfFoundationSeedCertifiedCropWiseComponent implements OnInit {

  // Report Header Info
  @Input() pageTitle!: string;
  @Input() reportTitle!: string;
  @Input() unit!: string;

  // Filters
  @Input() year!: string;
  @Input() season!: string;

  // Selected Crop
  @Input() cropData!: any;

  // Dynamic Columns
  @Input() columns!: { key: string; label: string }[];

  // Back Event
  @Output() back = new EventEmitter<void>();

  goBack() {
    this.back.emit();
  }
  ngForm!: FormGroup;
  fileName = this.reportTitle + '.xlsx';


  today = new Date();


  dateValue: any;
  rows: any = [];
  // data: any = [
  //   {

  //     "state_code": 9,
  //     "variety_data": [
  //       {
  //         "variety_code": "A010723232",
  //         "variety_name": "Wheat232",
  //         "spa_data": [
  //           {
  //             "spa_code": 1001,
  //             "spa_name": "xyz",
  //             "spa_sector": "sec1",
  //             "FS_used": 100,
  //             "CS_prod_from_FS": 1000,
  //             "CS_to_CS_prod": 5000,
  //             "carry_over_CS": 100,
  //             "total_avl_CS": 6100
  //           },
  //           {
  //             "spa_code": 1002,
  //             "spa_name": "xyz1",
  //             "spa_sector": "sec2",
  //             "FS_used": 100,
  //             "CS_prod_from_FS": 1000,
  //             "CS_to_CS_prod": 5000,
  //             "carry_over_CS": 100,
  //             "total_avl_CS": 6100
  //           }
  //         ]
  //       }
  //     ]
  //   },
  // ]
  data: any=[];
  paramData: any;
  crop_code: any;
  reportType: any;
  reportColumns: any = {};
  grand_total: any;
   isSearched:boolean = false;
  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) {
    this.createForm();
  }


  createForm() {
    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_code: [''],
    });
     this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['season'].setValue('');
        this.isSearched = false;
      }
    });
      this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {       
        this.isSearched = false;
      }
    });
  }


  ngOnInit(): void {
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    this.dateValue = dateStr;
    console.log('this.reportTitle', this.reportTitle);
  }


  getParam(param) {
    this.paramData = param;
    this.ngForm.controls['year_of_indent'].patchValue(param?.year || "NA");
    this.ngForm.controls['season'].patchValue(param?.season || "NA");
    this.ngForm.controls['crop_code'].patchValue(param?.cropName || "NA");
  }

  grandTotal:any={};
  getList() {
    this.rows = this.data?.[0]?.variety_data || [];
    const route = 'get-variety-data';
    let param = {
      "endpoint": this.paramData.endpoint,
      "year": this.paramData.year,
      "season": this.paramData.season,
      "cropCode": this.paramData.cropCode,
      "reportType": this.paramData.reportType
    }
    this.zsrmServiceService.postRequestCreator(route, null, param).subscribe({
      next: (res: any) => {
        this.rows = res?.data?.[0]?.varieties || [];
        this.grandTotal= res?.data?.[0]?.grand_total || []
        this.setReportColumns(this.paramData.reportType);
        this.generateGrandTotal();
        // this.rows = this.data?.[0]?.variety_data || [];
        console.log(this.rows);
      },
      error: (err: any) => {
        console.log(err);
      }
    });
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
      [[`${this.reportTitle} | Date: ${this.dateValue} | Unit: Quintal`]],
      { origin: 'A1' }
    );
    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({
      s: { r: 0, c: 0 },
      e: { r: 0, c: 21 }
    });
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, this.reportTitle + '.xlsx');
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


  //  getTotal(data: any[], key: string): number {
  //    return data?.reduce((sum, item) => sum + (Number(item[key]) || 0), 0) || 0;
  //  }
  //  getGrandTotal(key: string): number {
  //    return this.rows?.reduce((cropSum, crop) => {
  //      const spaTotal = crop?.spa_data?.reduce((sum, spa) => {
  //        return sum + (Number(spa[key]) || 0);
  //      }, 0) || 0;

  //      return cropSum + spaTotal;
  //    }, 0) || 0;
  //  }

  setReportColumns(reportType: string) {

    if (reportType === 'area') {
      this.reportColumns = {
        keys: ['FS_Area', 'FS_Quantity', 'CS_Area', 'CS_Quantity'],
        totalKey: 'total'
      };
    }

    else if (reportType === 'fs') {
      this.reportColumns = {
        keys: ['BS_used', 'FS_prod_from_BS','smrAchived','FS_to_FS_prod'],
        totalKey: 'total'
      };
    }

    else if (reportType === 'fundation') {
      this.reportColumns = {
        keys: ['FS_used', 'CS_prod_from_FS','smrAchived','CS_to_CS_prod'],
        totalKey: 'total'
      };
    }
  }


  getTotal(data: any[], key: string): number {
    return data?.reduce((sum, item) => {
      return sum + (Number(item[key]) || 0);
    }, 0) || 0;
  }
  generateGrandTotal() {

    const totals: any = {};

    this.reportColumns.keys.forEach(key => {

      totals[key] = this.rows.reduce((sum, variety) => {

        const varietyTotal = variety?.spa_data?.reduce((subSum, spa) => {
          return subSum + (Number(spa[key]) || 0);
        }, 0) || 0;

        return sum + varietyTotal;

      }, 0);

    });

    // Total column
    totals[this.reportColumns.totalKey] =
      this.reportColumns.keys.reduce((sum, key) => {
        return sum + (totals[key] || 0);
      }, 0);

    this.grand_total = totals;
  }
}
