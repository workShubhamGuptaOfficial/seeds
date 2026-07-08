import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {IndenterService} from 'src/app/services/indenter/indenter.service';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import * as XLSX from 'xlsx-js-style';
import { MasterService } from 'src/app/services/master/master.service';

@Component({
  selector: 'app-indenter-lifting-report',
  templateUrl: './indenter-lifting-report.component.html',
  styleUrls: ['./indenter-lifting-report.component.css']
})
export class IndenterLiftingReportComponent implements OnInit {


//=================================================== Global Variable Start! =================================//
  ngForm!: FormGroup;
  dropdownSettings: IDropdownSettings = {};
  fileName = '';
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
  userName: any='';
  searchText = '';
  originalData: any = [];
  grandTotals:any = {};
  dropdownSettingsCropList: IDropdownSettings = {};
//=================================================== Global Variable End! =================================//


  constructor(
    private fb: FormBuilder,
    private indenterService: IndenterService,
      private _master: MasterService
  ) {
    this.createForm() ;

    this.userName = this._master?.userBasicData?.name;
    this.fileName=this.userName+'-Indenter-lifting-report.xlsx';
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

  }

  ngOnInit(): void {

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
        this.cropData=[];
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

  //=============================================== Create form Start! ===========================================//
  createForm() {
    this.ngForm = this.fb.group({
      year_of_indent: ['', [Validators.required]],
      season:['', [Validators.required]],
      crop_code: [''],
      global_search:[''],
      search_crop:['']
    });
  }
  //=============================================== Create form End! ===========================================//


  getYearData() {
    this.indenterService.getRequestCreatorNew("get-indenter-lifting-year").subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.yearsData = res ? res : '';
    })
  }
  getSeasonData() {
   const  year= this.ngForm.controls['year_of_indent'].value;
    this.indenterService.getRequestCreatorNew(`get-indenter-lifting-season?year=${year}`,).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.seasonData = res ? res : '';
    })
  }
  getCrop() {
      const year=this.ngForm.controls['year_of_indent'].value;
      const season= this.ngForm.controls['season'].value;

    this.indenterService.getRequestCreatorNew(`get-indenter-lifting-crop?year=${year}&season=${season}`,).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.cropDataSecond = res ? res : '';
      this.cropData = res ? res : '';
    })
  }
  //================================ Get data List Start! =====================================================//
    getData(){
       const param = {
            year: this.ngForm.controls['year_of_indent'].value,
            season: this.ngForm.controls['season'].value,
            crop_code:(this.ngForm.get('crop_code')?.value)? this.ngForm.get('crop_code')?.value?.map((item: any) => item.crop_code) :null,
            // user_type: this.userType
        };
        this.indenterService.postRequestCreator('get-indenter-lifting-list',null, param).subscribe(data => {
          if( data?.EncryptedResponse?.status_code == 200) {
            this.originalData = data?.EncryptedResponse?.data;
            this.dataToDisplay = this.originalData;
            this.calculateGrandTotals();
          } else {
            this.dataToDisplay = null;
             this.originalData=[];
          }
        });
    }
  
//================================ Get data List End! =====================================================//



  //========================================= Search Functionality Start! ==============================//
  onSearchChange() {
    this.filterData(this.searchText);
  }
  filterData(searchText: string) {
    if (!searchText || searchText.trim() === "") {
      this.dataToDisplay = this.originalData;
      this.calculateGrandTotals();
      return;
    }
    const search = searchText.toLowerCase().trim();
    this.dataToDisplay = this.originalData
      .map((crop: any) => {

        const cropMatch = crop.crop_name?.toLowerCase().includes(search);

        const filteredVarieties = crop.variety_data
          ?.map((variety: any) => {

            const varietyMatch = variety.variety_name?.toLowerCase().includes(search);

            const filteredLines = variety.variety_line_data
              ?.filter((line: any) =>
                Object.values(line).some(val =>
                  val !== null &&
                  val !== undefined &&
                  val.toString().toLowerCase().includes(search)
                )
              );

            if (varietyMatch || filteredLines.length > 0) {
              return {
                ...variety,
                variety_line_data: varietyMatch
                  ? variety.variety_line_data  
                  : filteredLines              
              };
            }

            return null;
          })
          .filter(Boolean);
        if (cropMatch || filteredVarieties.length > 0) {
          return {
            ...crop,
            variety_data: cropMatch
              ? crop.variety_data  
              : filteredVarieties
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
//========================================= Search Functionality End! ==============================//

//================================= Grand Total And Crop Total Calculation Start!==========================//
  calculateGrandTotals() {
    this.grandTotals = {
      indenter: 0,
      allocation: 0,
      lifting: 0,
      lifting_percentage: 0
    };
    if (!this.dataToDisplay?.length) return;
    this.dataToDisplay.forEach((crop: any) => {
      crop.crop_total = {
        indenter: 0,
        allocation: 0,
        lifting: 0,
        lifting_percentage: 0
      };

      crop.variety_data?.forEach((variety: any) => {

        variety.variety_line_data?.forEach((line: any) => {

          const indenter = Number(line.indenter_quantity || 0);
          const allocation = Number(line.allocation_quantity || 0);
          const lifting = Number(line.lifting_quantity || 0);

          crop.crop_total.indenter += indenter;
          crop.crop_total.allocation += allocation;
          crop.crop_total.lifting += lifting;

          this.grandTotals.indenter += indenter;
          this.grandTotals.allocation += allocation;
          this.grandTotals.lifting += lifting;

        });

      });

      crop.crop_total.lifting_percentage =
        crop.crop_total.allocation > 0
          ? (crop.crop_total.lifting / crop.crop_total.allocation) * 100
          : 0;

      Object.keys(crop.crop_total).forEach(key => {
        crop.crop_total[key] = Number(crop.crop_total[key].toFixed(2));
      });

    });
    this.grandTotals.lifting_percentage =
      this.grandTotals.allocation > 0
        ? (this.grandTotals.lifting / this.grandTotals.allocation) * 100
        : 0;
    Object.keys(this.grandTotals).forEach(key => {
      this.grandTotals[key] = Number(this.grandTotals[key].toFixed(2));
    });

  }
//================================= Grand Total And Crop Total Calculation End!==========================//

  getPercentage(lifted: number, allocated: number): number {
    if (!allocated) return 0;
    return Math.min((lifted / allocated) * 100, 100);
  }
  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  formattedDate(item: any) {
    const date = new Date(item);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate
  }


  //======================================================= Download Data In Excel Start! ========================================//
  exportexcel() {
    const element = document.getElementById('excel-table-data');
    if (!element) return;
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const tableData = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const summaryData = [[
      `Total Indent Quantity: ${this.grandTotals?.indenter || '0'}`,
      `Total Allocation Quantity: ${this.grandTotals?.allocation || '0'}`,
      `Total Lifting Quantity: ${this.grandTotals?.lifting || '0'}`,
      `Total Lifting Percentage: ${this.grandTotals?.lifting_percentage || '0'}%`,
      `Unit: Qt`,
      `As on Date: ${this.formattedDate(this.today)}`
    ]];
    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.sheet_add_json(summaryWs, tableData, {
      skipHeader: true,
      origin: 'A3'
    });
    let grandIndex = -1;
    const cropIndexes: number[] = [];
    tableData?.forEach((row: any[], index: number) => {
      const text = row.join(' ').toLowerCase();
      if (text.includes('crop total')) {
        cropIndexes.push(index);
      }
      if (text.includes('grand total')) {
        grandIndex = index;
      }
    });

    if (!summaryWs['!merges']) summaryWs['!merges'] = [];
    cropIndexes.forEach(idx => {
      const excelRow = idx + 2;
      for (let col = 2; col <= 3; col++) {
        const addr = XLSX.utils.encode_cell({ r: excelRow, c: col });
        summaryWs[addr] = { t: 's', v: '' };
      }
      summaryWs['!merges'].push({
        s: { r: excelRow, c: 1 },
        e: { r: excelRow, c: 3 }
      });
    });
    let grandExcelRow = -1;
    if (grandIndex !== -1) {
      grandExcelRow = grandIndex + 2;
      summaryWs['!merges'].push({
        s: { r: grandExcelRow, c: 0 },
        e: { r: grandExcelRow, c: 3 }
      });
    }

    const range = XLSX.utils.decode_range(summaryWs['!ref']!);
    const colWidths: { wch: number }[] = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
      let maxWidth = 10;
      for (let R = range.s.r; R <= range.e.r; ++R) {
        const cell = summaryWs[XLSX.utils.encode_cell({ r: R, c: C })];
        if (cell?.v) {
          maxWidth = Math.max(maxWidth, cell.v.toString().length);
        }
      }
      colWidths.push({ wch: maxWidth + 2 });
    }

    summaryWs['!cols'] = colWidths;
    const rangeData = XLSX.utils.decode_range(summaryWs['!ref']!);
    for (let R = 0; R <= rangeData.e.r; ++R) {
      for (let C = rangeData.s.c; C <= rangeData.e.c; ++C) {
        const addr = XLSX.utils.encode_cell({ r: R, c: C });
        if (!summaryWs[addr]) {
          summaryWs[addr] = { t: 's', v: '' };
        }
        const cell = summaryWs[addr];
        if (R === grandExcelRow) {
          cell.s = {
            alignment: {
              horizontal: C <= 3 ? 'left' : 'center',
              vertical: 'center'
            },
            font: { bold: true, sz: 12 },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } }
            }
          };
          continue;
        }
        if (cropIndexes.includes(R - 2)) {  
          const cell = summaryWs[XLSX.utils.encode_cell({ r: R, c: C })] 
            || (summaryWs[XLSX.utils.encode_cell({ r: R, c: C })] = { t: 's', v: '' });
          cell.s = {
            alignment: {
              horizontal: C <= 3 ? 'left' : 'center',
              vertical: 'center'
            },
            font: { bold: true, sz: 11 },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } }
            }
          };

          continue;
        }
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
        if (R === 0) {
          cell.s = {
            ...cell.s,
            fill: { fgColor: { rgb: 'FFF3B0' } },
            font: { bold: true, sz: 12 }
          };
        }
        if (R === 2) {
          cell.s = {
            ...cell.s,
            fill: { fgColor: { rgb: 'BFDFFF' } },
            font: { bold: true, sz: 12 }
          };
        }
      }
    }
    summaryWs['!rows'] = Array.from(
      { length: rangeData.e.r + 1 },
      (_, i) => ({
        hpt: (i === 0 || i === 2) ? 25 : 18
      })
    );
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Crop Data');
    XLSX.writeFile(wb, this.fileName);
  }

  //======================================================= Download Data In Excel End! ========================================//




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
    this.ngForm.patchValue({
      crop_code: item.crop_code
    });
  }



  //======================= Clear Start! ===========================//
  onClear() {
    this.ngForm.patchValue({
      year_of_indent:'',
      season:'',
      crop_code:''
    })
    this.selectedCrop='';
    this.seasonData=[];
    this.cropData=[];
    this.getData();
  }

  //======================= Clear End! ===========================//


  //====================== Column and Row Calcultion Start! =============//

  getSnRowSpan(crop: any): number {
    let count = 0;
    crop.variety_data.forEach((v: any) => {
      count += v.variety_line_data.length || 1;
    });
    return count+1;
  }

  getCropRowSpan(crop: any): number {
    let count = 0;
    crop.variety_data.forEach((v: any) => {
      count += v?.variety_line_data?.length || 1;
    });
    return count;
  }
  getVarietyRowSpan(variety: any): number {
    return variety?.variety_line_data?.length || 1;
  }
  //====================== Column and Row Calcultion End! =============//


 
}
