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
import { SeedDivisionService } from 'src/app/services/seed-division/seed-division.service';
import { SeedAllDataMergeReportBspcComponent } from '../seed-all-data-merge-report-bspc/seed-all-data-merge-report-bspc.component';

@Component({
  selector: 'app-seed-all-data-merge-report-variety',
  templateUrl: './seed-all-data-merge-report-variety.component.html',
  styleUrls: ['./seed-all-data-merge-report-variety.component.css']
})
export class SeedAllDataMergeReportVarietyComponent implements OnInit {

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
  // start dynamic code for crop wise report
  @ViewChild(SeedAllDataMergeReportBspcComponent)
  childComponent!: SeedAllDataMergeReportBspcComponent;
  // start dynamic code for crop wise report
  originalRows: any;
  metricKeys = [
    { key: 'indent_by_indenter', label: 'Indent' },
    { key: 'forwarded_by_seed_div', label: 'Forwarded (Seed Div)' },
    { key: 'forwarded_by_icar', label: 'Forwarded (ICAR)' },
    { key: 'target_assigned_by_pdpc', label: 'Target Assigned' },
    { key: 'bsp_two', label: 'BSP Two' },
    { key: 'inspection_bsp_three', label: 'Inspection' },
    { key: 'harvesting', label: 'Harvesting' },
    { key: 'intake_register', label: 'Intake Register' },
    { key: 'seed_processing_register', label: 'Seed Processing' },
    { key: 'testing_by_stl', label: 'Testing STL' },
    { key: 'stl_report_status_approved', label: 'STL Approved' },
    { key: 'stl_report_status_rejected', label: 'STL Rejected' },
    { key: 'availability_of_seeds', label: 'Availability' },
    { key: 'tag_generation', label: 'Tag Generation' },
    { key: 'allocation_of_seed_by_seed_div', label: 'Allocation (Seed Div)' },
    { key: 'allocation_of_seed_by_state', label: 'Allocation (State)' },
    { key: 'lifting_of_breeder_seed', label: 'Lifting' }
  ];

  goBack() {
    this.back.emit();
  }
  ngForm!: FormGroup;
  fileName = this.reportTitle + '.xlsx';


  today = new Date();


  dateValue: any;
  rows: any = [];

  data: any = [];
  paramData: any;
  crop_code: any;
  reportType: any;
  reportColumns: any = {};
  grand_total: any;
  isSearched: boolean = false;
  title: any = 'Seed Quantity Status';
  showReport: boolean = false;
  selectedCrop: any;
  grandTotalData: any;
  grandTotal: any = {};
  searchText: string = '';

  constructor(
    private fb: FormBuilder,
    private seedDivisionService: SeedDivisionService
  ) {
    this.createForm();
  }


  createForm() {

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_code: [''],
      year_range: [''],
      season_name: [''],
      searchText: [''],
      crop_name: ['']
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
  }


  getParam(param) {
    this.paramData = param;
    this.ngForm.controls['year_of_indent'].patchValue(param?.year || "NA");
    this.ngForm.controls['season'].patchValue(param?.season || "NA");
    this.ngForm.controls['year_range'].patchValue(param?.year_range || "NA");
    this.ngForm.controls['season'].patchValue(param?.season || "NA");
    this.ngForm.controls['season_name'].patchValue(param?.season_name || "NA");
    this.ngForm.controls['crop_name'].patchValue(param?.cropName || "NA");
    this.ngForm.controls['crop_code'].patchValue(param?.cropCode || "NA");
  }


  getList() {
    const year = this.ngForm.controls['year_of_indent'].value;
    const season = this.ngForm.controls['season'].value;
    const crop_code = this.ngForm.controls['crop_code'].value;
    if (!year || !season || !crop_code) {
      return;
    }
    const api = 'get-seed-seprate-report-variety-data';
    this.seedDivisionService.postRequestCreator(api, {
      "year": year,
      "season": season,
      "crop_code": crop_code
    }, null).subscribe({
      next: (res: any) => {
        this.originalRows = res?.EncryptedResponse?.data?.data || [];
        this.rows = [...this.originalRows];
        this.grandTotalData = res?.EncryptedResponse?.data?.grand_total || [];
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

  setReportColumns(reportType: string) {

    if (reportType === 'area') {
      this.reportColumns = {
        keys: ['FS_Area', 'FS_Quantity', 'CS_Area', 'CS_Quantity'],
        totalKey: 'total'
      };
    }

    else if (reportType === 'fs') {
      this.reportColumns = {
        keys: ['BS_used', 'FS_prod_from_BS', 'smrAchived', 'FS_to_FS_prod'],
        totalKey: 'total'
      };
    }

    else if (reportType === 'fundation') {
      this.reportColumns = {
        keys: ['FS_used', 'CS_prod_from_FS', 'smrAchived', 'CS_to_CS_prod'],
        totalKey: 'total'
      };
    }
  }


  getTotal(data: any[], key: string): number {
    return data?.reduce((sum, item) => {
      return sum + (Number(item[key]) || 0);
    }, 0) || 0;
  }
  // start dynamic code for crop wise report
  openReport(variety: any, varietyName: any) {
    this.showReport = true;
    const year = this.ngForm.value.year_of_indent;
    const season = this.ngForm.value.season;

    //  year_range logic
    const year_range = `${year}-${(parseInt(year) + 1).toString().slice(-2)}`;

    //  season_name mapping
    const seasonMap: any = {
      K: "Kharif",
      R: "Rabi",
      Z: "Zaid",
      O: "Other"
    };

    const season_name = seasonMap[season] || season;
    setTimeout(() => {
      this.childComponent?.getParam({
        "year": this.ngForm.value.year_of_indent,
        "year_range": year_range,
        "season": this.ngForm.value.season,
        "season_name": season_name,
        "cropCode": this.ngForm.controls['crop_code'].value,
        "cropName": this.ngForm.controls['crop_name'].value,
        "variety_code":variety,
        "variety_name":varietyName

      });
      this.childComponent?.getList();
    });
  }

  onBack() {
    this.showReport = false;
    this.selectedCrop = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  // FILTER FUNCTION
  // FORMAT KEY (search ke liye)
  formatKey(key: string) {
    return key.replace(/_/g, ' ').toLowerCase();
  }

  applyFilter() {
    const search = this.ngForm.controls['searchText'].value.toLowerCase();

    if (!search) {
      this.rows = [...this.originalRows];
      return;
    }

    this.rows = this.originalRows.filter(item => {

      // ✅ variety match
      const varietyMatch = item.variety_name
        ?.toLowerCase()
        .includes(search);

      // ✅ metric match (same as before)
      const metricMatch = Object.keys(item.metric_data).some(key => {
        const value = item.metric_data[key];

        return (
          this.formatKey(key).includes(search) ||
          String(value).includes(search)
        );
      });
      return varietyMatch || metricMatch;
    });
  }
  // SHOW ROW (important)
  showRow(data: any, m: any): boolean {
    if (!this.searchText) return true;

    const search = this.searchText.toLowerCase();

    const labelMatch = m.label.toLowerCase().includes(search);
    const valueMatch = String(data.metric_data?.[m.key] || 0).includes(search);

    return labelMatch || valueMatch;
  }


  // VISIBLE METRICS (rowspan fix)
  getVisibleMetrics(data: any) {
    if (!this.searchText) return this.metricKeys;

    const search = this.searchText.toLowerCase();

    return this.metricKeys.filter(m => {

      const labelMatch = m.label.toLowerCase().includes(search);

      const value = data.metric_data?.[m.key] || 0;
      const valueMatch = String(value).includes(search);

      return labelMatch || valueMatch;
    });
  }

}
