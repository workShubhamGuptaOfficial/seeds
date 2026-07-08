import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import * as html2PDF from 'html2pdf.js';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import * as XLSX from 'xlsx-js-style';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';

@Component({
  selector: 'app-bsp-four-report-compensatory',
  templateUrl: './bsp-four-report-compensatory.component.html',
  styleUrls: ['./bsp-four-report-compensatory.component.css']
})
export class BspFourReportCompensatoryComponent implements OnInit {

  ngForm!: FormGroup;
  rowspan = 3
  fileName = 'bsp-four-availability-reports.xlsx';
  isCropName = false
  productionData = [];
  dropdownSettings: IDropdownSettings = {};
  yearsData: any;
  seasonData: any;
  cropGroupData: any;
  cropData: any;

  varietyData: any;
  totalIndentedQuantity: any;
  totalProduction: any;
  totalSurplus: any;

  selectedYear: any;
  selectedCropGroup: any;
  selectedCropName: any;
  today = new Date();
  authUserId: any;
  cropTypeLoginWise: string;
  crop_groups;
  cropGroupDatasecond: any;
  selectCrop_group: any;
  cropDataSecond: any;
  dataToDisplay: any;
  usertType: any;
  disableBtn: boolean;
  selectedSeason: string;
  quantity: string;
  totalReallocationQty: any;
  quantityValue: any;
  sumOftotalProducedQty: any;
  unitValue: string;
  cropType: any;
  allCropData: any[];

  constructor(private fb: FormBuilder,
    private productionService: ProductioncenterService,
    private breederService: BreederService) { this.createEnrollForm() }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      year_of_indent: new FormControl(''),
      season: new FormControl(''),
      crop_group: new FormControl(''),
      crop_text: new FormControl('',),
      crop_name: new FormControl('',),
      crop_type: new FormControl('',),
      name_text: new FormControl('',),
    });

    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (!this.allCropData.length) return;
      if (!newValue) {
        this.cropDataSecond = [...this.allCropData];
        return;
      }
      this.cropDataSecond = this.allCropData.filter(x =>
        x.display_text?.toLowerCase().includes(newValue.toLowerCase())
      );
    });
  }

  ngOnInit(): void {
    // let arr = [];
    // for (let i = 0; i < this.productionData.length; i++) {
    //   arr.push(this.productionData[i].variety)
    // }
    this.dropdownSettings = {
      idField: 'value',
      textField: 'display_text',
      enableCheckAll: false,
      allowSearchFilter: true,
      singleSelection: true,
      closeDropDownOnSelection: true,
      limitSelection: -1,
    };

    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.authUserId = data.id;
    this.usertType = data && data.user_type ? data.user_type : ''
    if (data.user_type == 'ICAR') {
      this.cropTypeLoginWise = 'A';
    } else if (data.user_type == 'HICAR') {
      this.cropTypeLoginWise = 'H';
    }
    this.yearsData = [];
    this.getYearData()

    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.ngForm.controls['season'].patchValue("");
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.ngForm.controls['crop_type'].setValue("");
        let object = {
          "year": Number(newValue),
          user_type: data && data.user_type ? data.user_type : ''
        }
        this.dataToDisplay=[];
        this.seasonData = [];
        this.getSeasonData()
      }
    })

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.ngForm.controls['crop_type'].setValue("");
        this.getcroptype()
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.dataToDisplay=[];
      }
    })

    this.ngForm.controls['crop_group'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = true
        this.selectCrop_group = '';
        this.ngForm.controls['crop_name'].patchValue(""); 
      }
    })
    this.ngForm.controls['crop_type'].valueChanges.subscribe(value => {
      if (value) {
        this.dataToDisplay=[];
        this.getCrop();
      }
    })
    this.ngForm.controls['crop_name'].valueChanges.subscribe(value => {
      if (value) {
        this.dataToDisplay=[];
      }
    })
  }

  getcropGroup(newValue) {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let object = {
      "year": Number(this.ngForm.controls['year_of_indent'].value),
      "season": newValue,
      user_type: data && data.user_type ? data.user_type : ''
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
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let user_type = data.user_type
    const param={
      search:{
        user_type:user_type
      }
    }
    this.productionService.postRequestCreator("get-year-of-bsp-four-report-compensatory", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.yearsData = res ? res : '';
    })
  }

  getSeasonData() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let user_type = data.user_type
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        user_type:user_type
      }
    }
    this.productionService.postRequestCreator("get-season-of-bsp-four-report-compensatory", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.seasonData = res ? res : '';
    })
  }

  getcroptype() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let user_type = data.user_type
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        user_type:user_type
      }
    }
    this.productionService.postRequestCreator("get-crop-type-of-bsp-four-report-compensatory", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      let outputArray;
      if (res && res.length > 0) {
        outputArray = res.map(item => {
          return { "value": item.value.charAt(0) };
        });
      }
      if(outputArray && outputArray.length>0){
        outputArray = outputArray.filter((arr, index, self) => index === self.findIndex((t) => (t.value === arr.value )))
      }
      this.cropType = outputArray ? outputArray : '';
    })
  }

  getCrop() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let user_type = data.user_type
    const param = {
      search: {
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        crop_type: this.ngForm.controls['crop_type'].value,
        user_type:user_type
      }
    }
    this.productionService.postRequestCreator("get-crop-of-bsp-four-report-compensatory", param).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.cropDataSecond = res ? res : '';
      this.allCropData = res || [];
      this.cropDataSecond = [...this.allCropData];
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

  onSearch() {
    if ((!this.ngForm.controls["year_of_indent"].value && !this.ngForm.controls["season"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
  
    if ((!this.ngForm.controls["season"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Season.</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
  
    if ((!this.ngForm.controls["crop_type"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Crop Type.</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
  
    if ((!this.ngForm.controls["crop_name"].value && this.ngForm.controls["crop_name"].value.length == 0)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Crop Name.</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    } else {
      this.selectedYear = 'NA';
      this.selectedCropGroup = 'NA';
      this.selectedSeason = 'NA';
      this.selectedCropName = 'NA';
      const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
      const data = JSON.parse(BHTCurrentUser);
      this.disableBtn = false; 
      const param = {
        search: {
          year: this.ngForm.controls['year_of_indent'].value,
          season: this.ngForm.controls['season'].value,
          crop_type: this.ngForm.controls['crop_type'].value,
          crop_code: this.ngForm.controls['crop_name'].value,
          user_type: data && data.user_type ? data.user_type : ''
        }
      };
      this.productionService.postRequestCreator('get-bsp-four-report-compensatory', param).subscribe(resp => { 
      this.dataToDisplay = resp?.EncryptedResponse?.data || [];  ;
      this.totalReallocationQty = this.dataToDisplay.reduce(
        (sum, v) => sum + (Number(v.reallocation_qty) || 0),
        0
      );
      }); 
    }
  }

  getTotalUsers(lines: any[]): number {
    if (!lines) return 1;
    return lines.reduce(
      (sum, line) => sum + (line.users?.length || 0),
      0
    );
  } 

  getUsersCount(line: any): number {
    return line?.users?.length || 1;
  }

  onClear() {
    this.ngForm.controls['year_of_indent'].patchValue("");
    this.ngForm.controls['season'].patchValue("");
    this.ngForm.controls['crop_group'].patchValue("");
    this.ngForm.controls['crop_name'].patchValue("");
    this.ngForm.controls['crop_type'].patchValue('')
    this.selectCrop_group = '';
    this.crop_groups = '';
    this.disableBtn = false;
    this.dataToDisplay = []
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

  exportexcel(): void {
    const element = document.getElementById('excel-table-data');
    if (!element) return;

    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const range = XLSX.utils.decode_range(ws['!ref']!);
    const headerRowIndex = 3;
    ws['!cols'] = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const headerCellRef = XLSX.utils.encode_cell({ r: headerRowIndex, c: C });
      const headerCell = ws[headerCellRef];
      let width = 12;
      if (headerCell && headerCell.v) {
        width = headerCell.v.toString().length + 5;
      }
      if (headerCell?.v === 'S.No') {
        width = 6;
      }
      ws['!cols'].push({ width });
    }

    const uniformHeight = 25;
    ws['!rows'] = [];
    for (let R = range.s.r; R <= range.e.r; ++R) {
      ws['!rows'].push({ hpt: uniformHeight });
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = ws[cellRef];
        if (!cell) continue;
        cell.s = {
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          },
          alignment: {
            horizontal: 'center',
            vertical: 'center',
            wrapText: true
          }
        };
      }
    }

    if (ws['!merges']) {
      ws['!merges'].forEach((merge: XLSX.Range) => {
        for (let R = merge.s.r; R <= merge.e.r; R++) {
          for (let C = merge.s.c; C <= merge.e.c; C++) {
            const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
            if (!ws[cellRef]) ws[cellRef] = { t: 's', v: '' };
            ws[cellRef].s = {
              ...ws[cellRef].s,
              border: {
                top: { style: 'thin', color: { rgb: '000000' } },
                bottom: { style: 'thin', color: { rgb: '000000' } },
                left: { style: 'thin', color: { rgb: '000000' } },
                right: { style: 'thin', color: { rgb: '000000' } }
              }
            };
          }
        }
      });
    }

    const headerRows = [0, 1, 4];
    for (const headerRow of headerRows) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellRef = XLSX.utils.encode_cell({ r: headerRow, c: C });
        const cell = ws[cellRef];
        if (cell) {
          cell.s = {
            ...cell.s,
            font: { bold: true, color: { rgb: '000000' }, sz: 12 },
            fill: { fgColor: { rgb: 'D9E1F2' } },
            alignment: {
              horizontal: 'center',
              vertical: 'center',
              wrapText: true
            }
          };
        }
      }
    } 
    
  for (let R = range.s.r; R <= range.e.r; ++R) {
    let isTotalRow = false;
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellRef];
      if (cell && cell.v && cell.v.toString().toLowerCase().includes('total')) {
        isTotalRow = true;
        break;
      }
    }

    if (isTotalRow) {
      for (let CC = range.s.c; CC <= range.e.c; ++CC) {
        const totalCellRef = XLSX.utils.encode_cell({ r: R, c: CC });
        const totalCell = ws[totalCellRef];
        if (totalCell) {
          totalCell.s = {
            ...totalCell.s,
            font: { bold: true, color: { rgb: '000000' }, sz: 12 },
            fill: { fgColor: { rgb: 'E2EFDA' } }, // Light green
            alignment: {
              horizontal: 'center',
              vertical: 'center',
              wrapText: true
            }
          };
        }
      }
    }
    }

    ws['!freeze'] = { xSplit: 0, ySplit: 4 };
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Seed Report');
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
