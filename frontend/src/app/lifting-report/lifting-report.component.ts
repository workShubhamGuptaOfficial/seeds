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
  selector: 'app-lifting-report',
  templateUrl: './lifting-report.component.html',
  styleUrls: ['./lifting-report.component.css']
})
export class LiftingReportComponent implements OnInit {
  ngForm!: FormGroup;
  dropdownSettings: IDropdownSettings = {};
  fileName = 'lifting-report.xlsx';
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
  grandTotals = {
    indent_quantity: 0,
    target_quantity: 0,
    produced_quantity: 0,
    allocated_quantity: 0,
    lifted_quantity: 0
  };

  constructor(private fb: FormBuilder, private productionService: ProductioncenterService,private breederService: BreederService) {
     this.createEnrollForm() 
  }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      year_of_indent: new FormControl('', [Validators.required]),
      season: new FormControl('', [Validators.required]),
      crop_type: new FormControl('', [Validators.required]),
      crop_group: new FormControl(''),
      crop_text: new FormControl('',),
      crop_name: new FormControl('',),
      name_text: new FormControl('',),
      global_search: new FormControl('',),

    });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue && this.cropData && this.cropData.length) {
        this.cropData = this.cropDataSecond;
        let response = this.cropData.filter(x => x.value.toLowerCase().startsWith(newValue.toLowerCase()))
        this.cropData = response;
      }
    });
    this.ngForm.controls['global_search']?.valueChanges.subscribe(value => {
      this.searchText = value;
      this.onSearchChange();
    });
  }

  ngOnInit(): void {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.userId = data.id;
    this.userType = data && data.user_type ? data.user_type : ''

    this.dropdownSettings = {
      idField: 'value',
      textField: 'display_text',
      enableCheckAll: false,
      allowSearchFilter: true,
      singleSelection: true,
      closeDropDownOnSelection: true,
      limitSelection: -1,
    };
    this.getYearData()

    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.ngForm.controls['season'].patchValue("");
        this.ngForm.controls['crop_type'].patchValue("");
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.seasonData = [];
        this.getSeasonData();
        this.cropDataSecond=[];
      }
    })

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_type'].patchValue("");
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.getCropGroup()
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.cropDataSecond=[];
      }
    })
    this.ngForm.controls['crop_type'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.getCropGroup()
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.cropDataSecond=[];
      }
    })

    this.ngForm.controls['crop_group'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = true
        this.selectCrop_group = '';
        this.ngForm.controls['crop_name'].patchValue("");
        this.getCrop();
      }
    });

    // this.ngForm.controls['crop_group'].valueChanges.subscribe(value => {
    //   if (value) {
    //     this.dataToDisplay= null;
    //     this.getCrop();
    //   }
    // })
  }

  getcropGroup(newValue) {
    let object = {
      "year": Number(this.ngForm.controls['year_of_indent'].value),
      "season": newValue,
      user_type: this.userType
    }
    this.cropGroupData = []
    this.breederService.postRequestCreator("getCropGroupDataProductionSecond", null, object).subscribe((data: any) => {
      if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
        data.EncryptedResponse.data.forEach(element => {
          this.cropGroupData.push({
            value: element['group_code'],
            name: element['m_crop.m_crop_group.group_name']
          })
        });
        this.cropGroupDatasecond = this.cropGroupData
      }
    })
  }

  getYearData() {
    const param={
      search:{
        user_type: this.userType
      }
    }
    this.productionService.postRequestCreator("get-year-of-bsp-four-report", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.yearsData = res ? res : '';
    })
  }

  getSeasonData() {
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        user_type: this.userType
      }
    }
    this.productionService.postRequestCreator("get-season-of-bsp-four-report", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.seasonData = res ? res : '';
    })
  }

  getCropGroup() {
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        crop_type: this.ngForm.controls['crop_type'].value,
        user_type: this.userType
      }
    }
    this.productionService.postRequestCreator("get-lifting-report-crop-group-list", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.cropGroupData = res;
    })
  }

  getCrop() {
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        crop_group: this.ngForm.controls['crop_group'].value,
        user_type: this.userType
      }
    }
    this.productionService.postRequestCreator("get-lifting-report-crop-list", param).subscribe((data: any) => {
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
      this.dataToDisplay = this.originalData; // show all
      return;
    }

    const search = searchText.toLowerCase();
    const filtered = {
      crops: []
    };

    this.originalData.crops.forEach(crop => {
      const cropMatch =
        crop.crop_code?.toLowerCase().includes(search) ||
        crop.crop_name?.toLowerCase().includes(search);

      const matchedVarieties = crop.varieties.filter(v =>
        Object.values(v).some(val =>
          val?.toString().toLowerCase().includes(search)
        )
      );

      if (cropMatch || matchedVarieties.length > 0) {
        filtered.crops.push({
          ...crop,
          varieties: cropMatch ? crop.varieties : matchedVarieties
        });
      }
    });
    this.dataToDisplay = filtered;
    this.calculateGrandTotals();
  }

  onSearch() {
    this.submitted= true;
    if (this.ngForm.invalid) {
      return;
    }

    const param = {
        search: {
          year: this.ngForm.controls['year_of_indent'].value,
          season: this.ngForm.controls['season'].value,
          crop_type: this.ngForm.controls['crop_type'].value,
          crop_group: this.ngForm.controls['crop_group'].value,
          crop_code: this.ngForm.controls['crop_name'].value,
          user_type: this.userType
        }
   };
      this.productionService.postRequestCreator('get-lifting-report', param).subscribe(data => {
        if( data?.EncryptedResponse?.status_code == 200) {
          this.originalData = data?.EncryptedResponse?.data;
          this.dataToDisplay = this.originalData;
          this.calculateGrandTotals();
        } else {
          this.dataToDisplay = null;
          Swal.fire({
            title: '<p style="font-size:25px;">Data Not Found.</p>',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });
        }
      });
  }

  calculateGrandTotals() {
    this.grandTotals = {
      indent_quantity: 0,
      target_quantity: 0,
      produced_quantity: 0,
      allocated_quantity: 0,
      lifted_quantity: 0
    };

    if (!this.dataToDisplay?.crops) return;

    this.dataToDisplay.crops.forEach(crop => {
      crop.varieties.forEach(v => {

        this.grandTotals.indent_quantity += v.indent_quantity || 0;
        this.grandTotals.target_quantity += v.target_quantity || 0;
        this.grandTotals.produced_quantity += v.produced_quantity || 0;
        this.grandTotals.allocated_quantity += v.allocated_quantity || 0;
        this.grandTotals.lifted_quantity += v.lifted_quantity || 0;
      });
    });

    // Round to 2 decimals
    this.grandTotals.indent_quantity = Number( this.grandTotals.indent_quantity.toFixed(2));
    this.grandTotals.target_quantity = Number( this.grandTotals.target_quantity.toFixed(2));
    this.grandTotals.produced_quantity = Number(this.grandTotals.produced_quantity.toFixed(2));
    this.grandTotals.allocated_quantity = Number(this.grandTotals.allocated_quantity.toFixed(2));
    this.grandTotals.lifted_quantity =Number( this.grandTotals.lifted_quantity.toFixed(2));
  }
  
  getPercentage(lifted: number, allocated: number): number {
    if (!allocated) return 0;
    return Math.min((lifted / allocated) * 100, 100);
  }

  onClear() {
    this.ngForm.controls['year_of_indent'].patchValue("");
    this.ngForm.controls['season'].patchValue("");
    this.ngForm.controls['crop_group'].patchValue("");
    this.ngForm.controls['crop_name'].patchValue("");
    this.selectCrop_group = '';
    this.crop_groups = '';
    this.dataToDisplay = null;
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

    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const range = XLSX.utils.decode_range(ws['!ref']!);

    // ===== Add summary info before table =====
    const summaryData = [
      [
        `Total Indent Quantity: ${this.grandTotals?.indent_quantity || '0'}`,
        `Total Target Quantity: ${this.grandTotals?.target_quantity || '0'}`,
        `Total Produced Quantity: ${this.grandTotals?.produced_quantity || '0'}`,
        `Total Allocation for Lifting: ${this.grandTotals?.allocated_quantity || '0'}`,
        `Total Lifted Quantity: ${this.grandTotals?.lifted_quantity || '0'}`,
        `As on Date: ${ this.formattedDate(this.today) }`
      ]
    ];

    // Convert summary data to a worksheet
    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);

    // Append table data below summary
    XLSX.utils.sheet_add_json(summaryWs, XLSX.utils.sheet_to_json(ws, { header: 1 }), {
      skipHeader: true,
      origin: 'A3'
    });

    // Update sheet reference range
    const newRange = XLSX.utils.decode_range(summaryWs['!ref']!);

    // ===== Auto column width =====
    const colWidths: { wch: number }[] = [];
    for (let C = newRange.s.c; C <= newRange.e.c; ++C) {
      let maxWidth = 10;
      for (let R = newRange.s.r; R <= newRange.e.r; ++R) {
        const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = summaryWs[cellAddr];
        if (cell && cell.v) {
          const len = cell.v.toString().length;
          if (len > maxWidth) maxWidth = len;
        }
      }
      colWidths.push({ wch: maxWidth + 2 });
    }
    summaryWs['!cols'] = colWidths;

    // ===== Style summary row =====
    const summaryRow = 0;
    for (let C = newRange.s.c; C <= newRange.e.c; ++C) {
      const cellAddr = XLSX.utils.encode_cell({ r: summaryRow, c: C });
      const cell = summaryWs[cellAddr];
      if (cell) {
        cell.s = {
          alignment: { horizontal: 'center', vertical: 'center' },
          fill: { fgColor: { rgb: 'FFF3B0' } }, // light yellow background
          font: { bold: true, sz: 12 },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
        };
      }
    }

    // ===== Style data rows (like before) =====
    const rangeData = XLSX.utils.decode_range(summaryWs['!ref']!);
    for (let R = 2; R <= rangeData.e.r; ++R) { // start after summary + blank row
      for (let C = rangeData.s.c; C <= rangeData.e.c; ++C) {
        const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = summaryWs[cellAddr];
        if (!cell) continue;

        cell.s = {
          alignment: { horizontal: 'center', vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
          font: { name: 'Calibri', sz: 11 },
        };

        // Header style
        if (R === 2) {
          cell.s = {
            ...cell.s,
            fill: { fgColor: { rgb: 'BFDFFF' } },
            font: { bold: true, sz: 12, color: { rgb: '000000' } },
          };
        }
      }
    }

    // Row heights
    const rowHeights = [];
    for (let R = rangeData.s.r; R <= rangeData.e.r; ++R) {
      rowHeights.push({ hpt: R === 0 ? 25 : R === 2 ? 25 : 18 });
    }
    summaryWs['!rows'] = rowHeights;

    // ===== Create workbook & export =====
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Crop Data');
    XLSX.writeFile(wb, this.fileName);
  }

  cropGroup(item: any) {
    this.cropGroupData = this.cropGroupDatasecond;
    this.ngForm.controls['crop_text'].setValue('', { emitEvent: false })
    this.crop_groups = item && item.name ? item.name : '';
    this.ngForm.controls['crop_group'].setValue(item && item.value ? item.value : '');
  }

  cgClick() {
    document.getElementById('crop_group').click();
  }

  cnClick() {
    document.getElementById('crop_name').click();
  }

  crop_name(item: any) {
    this.selectCrop_group = item && item.display_text ? item.display_text : '';
    this.ngForm.controls["name_text"].setValue("");
    this.ngForm.controls['crop_name'].setValue(item && item.value ? item.value : '')
  }

  cnclick() {
    document.getElementById('crop_name').click();
  }

  parseFloat(item) {
    return parseFloat(item)
  }
}