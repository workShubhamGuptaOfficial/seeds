import { Component, OnInit, ViewChild, ElementRef, TemplateRef, Input, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import * as html2PDF from 'html2pdf.js';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'app-zsrm-finalize-data-by-sd',
  templateUrl: './zsrm-finalize-data-by-sd.component.html',
  styleUrls: ['./zsrm-finalize-data-by-sd.component.css']
})

export class ZsrmFinalizeDataBySdComponent implements OnInit {

  // Report Header Info
  @Input() pageTitle!: string;
  @Input() reportTitle!: string;
  @Input() unit!: string;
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
  inventoryYearData = [];
  inventorySeasonData = [];
  dropdownSettingsState: IDropdownSettings = {};
  dateValue: any;
  rows: any = [];
  yearData: any;
  seasonData: any;
  form_name: any;
  state: any = [];
  formNameList = [
    { form_name: 'Fs Requiredment & Availability Seed', table_name: 'zsrmReqFs' },
    { form_name: 'CS/Quality Seed Requirement & Availability', table_name: 'zsrmReqQs' },
    { form_name: 'CS Distribution (Variety-wise)', table_name: 'zsrmReqQsDistWise' },

  ]
  isShowTable = false;
  data: any = [];
  paramData: any;
  crop_code: any;
  reportType: any;
  reportColumns: any = {};
  grand_total: any;
  isSearched: boolean = false;
  isAddSelected: boolean = false;
  isFreezeData: boolean = false;
  inventoryStateNameData = [];
  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
  ) {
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

    this.createForm();
  }


  createForm() {
    this.ngForm = this.fb.group({
      year: ['', [Validators.required]],
      state_name: ['', [Validators.required]],
      form_code: ['', [Validators.required]],
      season: ['', [Validators.required]],
      crop: ['', [Validators.required]],
      variety: ['', [Validators.required]],
      req: [0, [Validators.required]],
      ssc: [0, [Validators.required]],
      doa: [0, [Validators.required]],
      nsc: [0, [Validators.required]],
      sau: [0, [Validators.required]],
      pvt: [0, [Validators.required]],
      others: [0, [Validators.required]],
      total: [{ value: 0, disabled: true }],
      shtorsub: [{ value: 0, disabled: true }],
      remarks: [''],
      crop_text: [''],
      variety_text: ['']
    });

    this.ngForm.controls['form_code'].valueChanges.subscribe((newvalue) => {
      if (newvalue) {
        this.getAllYear(newvalue)
        this.isShowTable = false;
        this.ngForm.controls['year'].reset('');
        this.ngForm.controls['season'].reset('');
        this.ngForm.controls['state_name'].reset('');

      }
    })
    this.ngForm.controls['year'].valueChanges.subscribe((newValue) => {
      const form_code = this.ngForm.controls['form_code'].value

      if (newValue) {
        this.isShowTable = false;
        this.ngForm.controls['season'].reset('');
        this.ngForm.controls['state_name'].reset('');
        this.getAllSeason(form_code, newValue)
      }
    })
    this.ngForm.controls['season'].valueChanges.subscribe((newvalue) => {
      const form_code = this.ngForm.controls['form_code'].value;
      const year = this.ngForm.controls['year'].value;
      if (newvalue) {
        // this.getCropData
        this.isShowTable = false;
        this.ngForm.controls['state_name'].reset('');
        this.getAllStateName(form_code, year, newvalue)

      }
    })

    this.ngForm.controls['state_name'].valueChanges.subscribe((newvalue) => {
      const form_code = this.ngForm.controls['form_code'].value;
      const year = this.ngForm.controls['year'].value;
      const season = this.ngForm.controls['season'].value;

      if (newvalue) {
        this.isShowTable = true;

        this.yearData = year
        this.seasonData = season
        this.form_name = form_code
        this.state = newvalue
        this.getAllFinalData()
      }
    })
  }


  ngOnInit(): void {
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    this.dateValue = dateStr;
  }

  getAllYear(form_code: any) {

    const apiUrl = `zsrm-get-all-year?model_name=${form_code}`;
    this.zsrmServiceService.getRequestCreator(apiUrl, null,).subscribe(data => {
      console.log(data)
      if (data.status === true) {
        this.inventoryYearData = data && data.data ? data.data : '';
      }
    });

  }
  getAllSeason(form_code: any, year: any) {

    const apiUrl = `zsrm-get-all-season?model_name=${form_code}&year=${year}`;
    this.zsrmServiceService.getRequestCreator(apiUrl, null,).subscribe(data => {
      console.log(data)
      if (data.status === true) {
        this.inventorySeasonData = data && data.data ? data.data : '';
      }
    });
  }
  getAllStateName(form_code: any, year: any, season: any) {
    const apiUrl = `zsrm-get-all-state-name?model_name=${form_code}&year=${year}&season=${season}`;
    this.zsrmServiceService.getRequestCreator(apiUrl, null,).subscribe(data => {
      console.log(data)
      if (data.status === true) {
        this.inventoryStateNameData = data && data.data ? data.data : '';

      }
    });

  }
  getAllFinalData() {

    const payload = {
      year: this.yearData,
      season: this.seasonData,
      state: this.state.map((item) => item.id),
      model_name: this.form_name
    }

    console.log(payload, "payload")

    const apiUrl = "zsrm-get-final-data";

    this.zsrmServiceService.postRequestCreator(apiUrl, null, payload)
      .subscribe(data => {
        this.rows = data;
        console.log(this.rows, "this.rows..........................")
        // ✅ check if any record is_finalised = true
        console.log(this.rows.years && this.rows.years[0]?.is_finalised, "this.rows && this.rows[0]?.is_finalised")
        if (this.rows.years && this.rows.years[0]?.is_finalised) {
          this.isFreezeData = true;
          console.log("true...........................")
        }
        else {
          this.isFreezeData = false;
        }


        console.log(this.isFreezeData, "isFreezedata");
      });
  }
  freezeData() {

    const payload = {
      year: this.yearData,
      season: this.seasonData,
      state: this.state.map((item) => item.id),
      model_name: this.form_name
    }
    console.log(payload, "payload")
    const apiUrl = "zsrm-get-freeze-final-data";
    this.zsrmServiceService.postRequestCreator(apiUrl, null, payload).subscribe(data => {

      console.log(data, "data..........................")
      if (data.Response.status_code === 200) {
        this.isFreezeData = true
        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Freeze.</p>',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        }).then(() => {
          this.getAllFinalData()
          this.isShowTable = true
        })


      }
    });
  }
  unFreezeData() {

    const payload = {
      year: this.yearData,
      season: this.seasonData,
      state: this.state.map((item) => item.id),
      model_name: this.form_name
    }
    console.log(payload, "payload")
    const apiUrl = "zsrm-get-unfreeze-final-data";
    this.zsrmServiceService.postRequestCreator(apiUrl, null, payload).subscribe(data => {

      console.log(data, "data..........................")
      if (data.Response.status_code === 200) {
        this.isFreezeData = false
        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully unFreeze.</p>',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        }).then(() => {
          this.getAllFinalData()
          this.isShowTable = true
        })


      }
    });
  }

  getParam(param) {
    this.paramData = param;
    this.ngForm.controls['year_of_indent'].patchValue(param?.year || "NA");
    this.ngForm.controls['season'].patchValue(param?.season || "NA");
    this.ngForm.controls['crop_code'].patchValue(param?.cropName || "NA");
  }

  grandTotal: any = {};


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