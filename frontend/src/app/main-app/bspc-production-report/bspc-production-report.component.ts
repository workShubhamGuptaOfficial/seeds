import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import * as html2PDF from 'html2pdf.js';
import { BreederService } from 'src/app/services/breeder/breeder.service';
// import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'app-bspc-production-report',
  templateUrl: './bspc-production-report.component.html',
  styleUrls: ['./bspc-production-report.component.css']
})
export class BspcProductionReportComponent implements OnInit {
  ngForm!: FormGroup;
  dropdownSettings: IDropdownSettings = {};
  fileName = 'Bspc-production-report.xlsx';
  today = new Date();
  isCropName = false
  yearsData: any;
  seasonData: any;
  cropGroupData: any;
  cropData: any;
  submitted = false;
  userId: any;
  crop_groups: any;
  cropGroupDatasecond: any;
  selectCrop_group: any;
  cropDataSecond: any;
  dataToDisplay: any;
  userType: any;
  searchText = '';
  originalData: any = [];
  grandTotals:any = {
    // indent_quantity: 0,
    // target_quantity: 0,
    // produced_quantity: 0,
    // allocated_quantity: 0,
    // lifted_quantity: 0
  };

  constructor(private fb: FormBuilder, private productionService: ProductioncenterService,private breederService: BreederService) {
     this.createEnrollForm() 
  }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      year_of_indent: ['', [Validators.required]],
      season:['', [Validators.required]],
      crop_code: ['',[Validators.required]],
      global_search:[''],
      search_crop:['']
    });
  }

  ngOnInit(): void {
    //----------Year season and crop_code logic --------------------//
    this.getYearData();
    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['season'].patchValue("");
        this.ngForm.controls['crop_code'].patchValue("");
        this.selectedCrop='';
        this.seasonData = [];
        this.getSeasonData();
      }
    })

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_code'].patchValue("");
        this.selectedCrop='';
        this.getCrop();
      }
    })
    this.ngForm.controls['search_crop'].valueChanges.subscribe(newValue => {
      const response = this.cropDataSecond?.filter(x =>
        x.crop_name?.toLowerCase().startsWith(newValue?.toLowerCase())
      );
      this.cropData = [...response];
    });
    this.ngForm.controls['global_search']?.valueChanges.subscribe(value => {
      this.searchText = value;
      this.onSearchChange();
    });
  }



  getYearData() {
    this.productionService.getRequestCreatorNew("get-bspc-report-year").subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.yearsData = res ? res : '';
    })
  }

  getSeasonData() {
   const  year= this.ngForm.controls['year_of_indent'].value;
    this.productionService.getRequestCreatorNew(`get-bspc-report-season?year=${year}`,).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.seasonData = res ? res : '';
    })
  }
  getCrop() {
      const year=this.ngForm.controls['year_of_indent'].value;
      const season= this.ngForm.controls['season'].value;

    this.productionService.getRequestCreatorNew(`get-bspc-report-crop?year=${year}&season=${season}`,).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.cropDataSecond = res ? res : '';
      this.cropData = res ? res : '';
    })
  }
 
  getFinancialYear(year) {
    let arr = []
    arr.push(String(parseInt(year)))
    let last2Str = String(parseInt(year)).slice(-2)
    let last2StrNew = String(Number(last2Str) + 1);
    arr.push(last2StrNew)
    return arr.join("-");
  }

  onSearchChange() {
    this.filterData(this.searchText);
  }

  filterData(searchText: string) {
    if (!searchText || searchText.trim() === "") {
      this.dataToDisplay = this.originalData;
      return;
    }

    const search = searchText?.toLowerCase()?.trim();

    this.dataToDisplay = this.originalData
      .map(variety => {
        const varietyMatch = Object.values(variety).some(val =>
          val && typeof val !== 'object' &&
          val.toString().toLowerCase().includes(search)
        );
        const filteredLines = variety.lines.filter(line =>
          Object.values(line).some(val =>
            val !== null &&
            val !== undefined &&
            val.toString().toLowerCase().includes(search)
          )
        );

        if (varietyMatch || filteredLines.length > 0) {
          return {
            ...variety,
            lines: varietyMatch ? variety.lines : filteredLines
          };
        }
        return null;
      })
      .filter(Boolean);
    this.calculateGrandTotals();
  }

  onSearch() {
    this.submitted= true;
    if (this.ngForm.invalid) {
      return;
    }
    this.getData();
  }
  getData(){
     const param = {
              year: this.ngForm.controls['year_of_indent'].value,
              season: this.ngForm.controls['season'].value,
              crop_code: this.ngForm.controls['crop_code'].value,
              // user_type: this.userType
      };
      this.productionService.postRequestCreator('get-bspc-report-list', param).subscribe(data => {
        if( data?.EncryptedResponse?.status_code == 200) {
          this.originalData = data?.EncryptedResponse?.data;
          this.dataToDisplay = this.originalData;
          this.calculateGrandTotals();
        } else {
          this.dataToDisplay = null;
          // Swal.fire({
          //   title: '<p style="font-size:25px;">Data Not Found.</p>',
          //   icon: 'error',
          //   confirmButtonText: 'OK',
          //   confirmButtonColor: '#E97E15'
          // });
        }
      });
  }

  calculateGrandTotals() {

    this.grandTotals = {
      national_target: 0,
      direct_indent: 0,
      total_indent: 0,
      carry_over: 0,
      fresh_production: 0,
      total_production: 0,
      surplus_difict: 0,
      lifting: 0,
      lifting_percentage: 0
    };

    if (!this.dataToDisplay || !this.dataToDisplay.length) return;

    this.dataToDisplay.forEach(variety => {

      variety.lines.forEach(line => {

        this.grandTotals.national_target += line.national_target || 0;
        this.grandTotals.direct_indent += line.direct_indent || 0;
        this.grandTotals.total_indent += line.total_indent || 0;
        this.grandTotals.carry_over += line.carry_over || 0;
        this.grandTotals.fresh_production += line.fresh_production || 0;
        this.grandTotals.total_production += line.total_production || 0;
        this.grandTotals.surplus_difict += line.surplus_difict || 0;
        this.grandTotals.lifting += line.lifting || 0;

      });

    });

    this.grandTotals.lifting_percentage = this.grandTotals.total_production
      ? (this.grandTotals.lifting / this.grandTotals.total_production) * 100
      : 0;

    Object.keys(this.grandTotals).forEach(key => {
      this.grandTotals[key] = Number(this.grandTotals[key].toFixed(2));
    });

  }
  
  getPercentage(lifted: number, allocated: number): number {
    if (!allocated) return 0;
    return Math.min((lifted / allocated) * 100, 100);
  }

 

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  download() {
    const name = 'submit-indents-breeder-seeds';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 192,
        scale: 1,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }

  formattedDate(item: any) {
    const date = new Date(item);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate
  }




  exportexcel() {
  const element = document.getElementById('excel-table-data');
  if (!element) return;

  // ===== Convert HTML table =====
  const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
  const tableData = XLSX.utils.sheet_to_json(ws, { header: 1 });

  // ===== Summary =====
  const summaryData = [[
    `Total National Target: ${this.grandTotals?.national_target || '0'}`,
    `Total Direct Indent: ${this.grandTotals?.direct_indent || '0'}`,
    `Total Indent: ${this.grandTotals?.total_indent || '0'}`,
    `Total Carry Over: ${this.grandTotals?.carry_over || '0'}`,
    `Total Fresh Production: ${this.grandTotals?.fresh_production || '0'}`,
    `Total Total Production: ${this.grandTotals?.total_production || '0'}`,
    `Total Surplus/Deficit: ${this.grandTotals?.surplus_difict || '0'}`,
    `Total Lifting: ${this.grandTotals?.lifting || '0'}`,
    `Total Lifting Percentage: ${this.grandTotals?.lifting_percentage || '0'}%`,
    `Unit: ${(this.selectedCrop?.crop_code)?(this.selectedCrop?.crop_code?.includes('A')?'Qt':'Kg'):'-' }`,
    `As on Date: ${this.formattedDate(this.today)}`
  ]];

  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);

  // ===== Add table =====
  XLSX.utils.sheet_add_json(summaryWs, tableData, {
    skipHeader: true,
    origin: 'A3'
  });

  // ===== Find Grand Total Row =====
  const grandIndex = tableData.findIndex((row: any) =>
    row.some(cell => cell && cell.toString().includes('Grand Total'))
  );

  let excelRowIndex = -1;

  if (grandIndex !== -1) {
    excelRowIndex = grandIndex + 2;

    if (!summaryWs['!merges']) summaryWs['!merges'] = [];

    summaryWs['!merges'].push({
      s: { r: excelRowIndex, c: 0 },
      e: { r: excelRowIndex, c: 2 }
    });
  }

  // ===== Auto Width =====
  const range = XLSX.utils.decode_range(summaryWs['!ref']!);
  const colWidths: { wch: number }[] = [];

  for (let C = range.s.c; C <= range.e.c; ++C) {
    let maxWidth = 10;

    for (let R = range.s.r; R <= range.e.r; ++R) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = summaryWs[addr];

      if (cell?.v) {
        maxWidth = Math.max(maxWidth, cell.v.toString().length);
      }
    }

    colWidths.push({ wch: maxWidth + 2 });
  }

  summaryWs['!cols'] = colWidths;

  // ===== Styling =====
  const rangeData = XLSX.utils.decode_range(summaryWs['!ref']!);

  for (let R = 0; R <= rangeData.e.r; ++R) {
    for (let C = rangeData.s.c; C <= rangeData.e.c; ++C) {

      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = summaryWs[addr];
      if (!cell) continue;

      // ===== GRAND TOTAL ROW =====

      if (R === excelRowIndex) {
        for (let col = 0; col <= 2; col++) {
          const addr = XLSX.utils.encode_cell({ r: R, c: col });

          if (!summaryWs[addr]) {
            summaryWs[addr] = { t: 's', v: '' }; 
          }
        }

        cell.s = {
          alignment: {
            horizontal: C <= 2 ? 'left' : 'center',
            vertical: 'center'
          },
          font: { bold: true, sz: 12 },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: C === 0
              ? { style: 'thin', color: { rgb: '000000' } }
              : undefined,
            right: C === 2
              ? { style: 'thin', color: { rgb: '000000' } }
              : undefined
          }
        };

        continue;
      }

      // ===== NORMAL CELLS =====
      cell.s = {
        alignment: { horizontal: 'center', vertical: 'center' },
        font: { name: 'Calibri', sz: 11 },
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } }
        }
      };

      // ===== Summary Row =====
      if (R === 0) {
        cell.s = {
          ...cell.s,
          fill: { fgColor: { rgb: 'FFF3B0' } },
          font: { bold: true, sz: 12 }
        };
      }

      // ===== Header Row =====
      if (R === 2) {
        cell.s = {
          ...cell.s,
          fill: { fgColor: { rgb: 'BFDFFF' } },
          font: { bold: true, sz: 12 }
        };
      }
    }
  }

  // ===== Row Heights =====
  summaryWs['!rows'] = Array.from({ length: rangeData.e.r + 1 }, (_, i) => ({
    hpt: i === 0 || i === 2 ? 25 : 18
  }));

  // ===== Export =====
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Crop Data');

  XLSX.writeFile(wb, this.fileName);
  }




  cnClick() {
    document.getElementById('crop_code').click();
  }
   cnclick() {
    document.getElementById('crop_code').click();
  }

  parseFloat(item) {
    return parseFloat(item)
  }


  selectedCrop:any='';
  selectCrop(item: any) {
    this.selectedCrop = item;

    // if using reactive form
    this.ngForm.patchValue({
      crop_code: item.crop_code
    });
  }
   onClear() {
    this.ngForm.patchValue({
      year_of_indent:'',
      season:'',
      crop_code:''
    })
    // this.ngForm.controls['year_of_indent'].patchValue("");
    // this.ngForm.controls['season'].patchValue("");
    // this.ngForm.controls['crop_code'].patchValue("");
    this.selectedCrop='';
    this.getData();

  }

 
}
