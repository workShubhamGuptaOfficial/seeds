import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {IndenterService} from 'src/app/services/indenter/indenter.service';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import * as XLSX from 'xlsx-js-style';
import { MasterService } from 'src/app/services/master/master.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-spa-wise-lifting-report',
  templateUrl: './spa-wise-lifting-report.component.html',
  styleUrls: ['./spa-wise-lifting-report.component.css']
})
export class SpaWiseLiftingReportComponent implements OnInit {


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
    this.fileName=this.userName+'-SPA-wise-indenter-lifting-report.xlsx';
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
        // this.ngForm.controls['spa_id'].patchValue("");
        this.selectedCrop='';
        this.seasonData = [];
        this.getSeasonData();
      }
    })

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_code'].patchValue("");
        // this.ngForm.controls['spa_id'].patchValue("");
        this.selectedCrop='';
        this.cropData=[];
       // this.spaList=[];
        this.getCrop();
      //  this.getSpaWiseList();
      }
    });

    //  this.ngForm.controls['spa_id'].valueChanges.subscribe(newValue => {
    //   if (newValue) {
    //     this.ngForm.controls['crop_code'].patchValue("");
    //     this.selectedCrop='';
    //     this.cropData=[];
    //     this.getCrop();
    //   }
    // });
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
      // spa_id:['',[Validators.required]],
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
  spaList:any=[];
  getSpaWiseList(){
     this.indenterService.getRequestCreatorNew(`get-spa-list?year=${this.ngForm.value.year_of_indent}&season=${this.ngForm.value.season}`).subscribe((data: any) => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
      this.spaList = res ? res : '';
    })
  }



  getCrop() {
      const year=this.ngForm.controls['year_of_indent'].value;
      const season= this.ngForm.controls['season'].value;
      // const spa_id=this.ngForm.controls['spa_id'].value;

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
        this.indenterService.postRequestCreator('get-spa-wise-indenter-lifting-report',null, param).subscribe(data => {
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

  if (!searchText || searchText.trim() === '') {
    this.dataToDisplay = [...this.originalData];
    this.calculateGrandTotals();
    return;
  }

  const search = searchText.toLowerCase().trim();

  this.dataToDisplay = this.originalData
    .map((spa: any) => {

      const spaMatch =
        spa.spa_name?.toLowerCase().includes(search) ||
        spa.spa_code?.toLowerCase().includes(search);

      const filteredCrops = spa.crop_data
        ?.map((crop: any) => {

          const cropMatch =
            crop.crop_name?.toLowerCase().includes(search) ||
            crop.crop_code?.toLowerCase().includes(search);

          const filteredVarieties = crop.variety_data
            ?.map((variety: any) => {

              const varietyMatch =
                variety.variety_name?.toLowerCase().includes(search) ||
                variety.variety_code?.toLowerCase().includes(search);

              const filteredLines = variety.parental_line_data
                ?.filter((line: any) => {

                  const lineMatch =
                    line.parental_line_name
                      ?.toLowerCase()
                      .includes(search);

                  const valueMatch = Object.values(line).some(val =>
                    val !== null &&
                    val !== undefined &&
                    val.toString().toLowerCase().includes(search)
                  );

                  return lineMatch || valueMatch;
                });

              if (varietyMatch || filteredLines?.length > 0) {
                return {
                  ...variety,
                  parental_line_data: varietyMatch
                    ? [...variety.parental_line_data]
                    : filteredLines
                };
              }

              return null;
            })
            ?.filter(Boolean);

          if (cropMatch || filteredVarieties?.length > 0) {
            return {
              ...crop,
              variety_data: cropMatch
                ? [...crop.variety_data]
                : filteredVarieties
            };
          }

          return null;
        })
        ?.filter(Boolean);

      if (spaMatch || filteredCrops?.length > 0) {
        return {
          ...spa,
          crop_data: spaMatch
            ? [...spa.crop_data]
            : filteredCrops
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
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
          confirmButtonColor: '#E97E15'
      })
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

  this.dataToDisplay.forEach((spa: any) => {

    // SPA TOTAL
    spa.spa_total = {
      indenter: 0,
      allocation: 0,
      lifting: 0,
      lifting_percentage: 0
    };

    spa.crop_data?.forEach((crop: any) => {

      // CROP TOTAL
      crop.crop_total = {
        indenter: 0,
        allocation: 0,
        lifting: 0,
        lifting_percentage: 0
      };

      crop.variety_data?.forEach((variety: any) => {

        variety.parental_line_data?.forEach((line: any) => {

          const indenter = Number(line.indenter_quantity || 0);
          const allocation = Number(line.allocation_quantity || 0);
          const lifting = Number(line.lifting_quantity || 0);

          // Crop Total
          crop.crop_total.indenter += indenter;
          crop.crop_total.allocation += allocation;
          crop.crop_total.lifting += lifting;

          // SPA Total
          spa.spa_total.indenter += indenter;
          spa.spa_total.allocation += allocation;
          spa.spa_total.lifting += lifting;

          // Grand Total
          this.grandTotals.indenter += indenter;
          this.grandTotals.allocation += allocation;
          this.grandTotals.lifting += lifting;
        });

      });

      // Crop %
      crop.crop_total.lifting_percentage =
        crop.crop_total.allocation > 0
          ? (crop.crop_total.lifting / crop.crop_total.allocation) * 100
          : 0;

      Object.keys(crop.crop_total).forEach(key => {
        crop.crop_total[key] = Number(
          crop.crop_total[key].toFixed(2)
        );
      });

    });

    // SPA %
    spa.spa_total.lifting_percentage =
      spa.spa_total.allocation > 0
        ? (spa.spa_total.lifting / spa.spa_total.allocation) * 100
        : 0;

    Object.keys(spa.spa_total).forEach(key => {
      spa.spa_total[key] = Number(
        spa.spa_total[key].toFixed(2)
      );
    });

  });

  // Grand %
  this.grandTotals.lifting_percentage =
    this.grandTotals.allocation > 0
      ? (this.grandTotals.lifting / this.grandTotals.allocation) * 100
      : 0;

  Object.keys(this.grandTotals).forEach(key => {
    this.grandTotals[key] = Number(
      this.grandTotals[key].toFixed(2)
    );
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
  const spaIndexes: number[] = [];

  tableData?.forEach((row: any[], index: number) => {
    const text = row.join(' ').toLowerCase();
    if (text.includes('crop total')) {
      cropIndexes.push(index);
    }
    if (text.includes('spa total')) {
      spaIndexes.push(index);
    }

    if (text.includes('grand total')) {
      grandIndex = index;
    }
  });

  if (!summaryWs['!merges']) {
    summaryWs['!merges'] = [];
  }
  cropIndexes.forEach(idx => {
    const excelRow = idx + 2;
    for (let col = 3; col <= 4; col++) {
      const addr = XLSX.utils.encode_cell({
        r: excelRow,
        c: col
      });

      summaryWs[addr] = { t: 's', v: '' };
    }

    summaryWs['!merges'].push({
      s: { r: excelRow, c: 2 },
      e: { r: excelRow, c: 4 }
    });

  });

  spaIndexes.forEach(idx => {
    const excelRow = idx + 2;
    for (let col = 2; col <= 4; col++) {
      const addr = XLSX.utils.encode_cell({
        r: excelRow,
        c: col
      });
      summaryWs[addr] = { t: 's', v: '' };
    }

    summaryWs['!merges'].push({
      s: { r: excelRow, c: 1 },
      e: { r: excelRow, c: 4 }
    });

  });

  let grandExcelRow = -1;

  if (grandIndex !== -1) {

    grandExcelRow = grandIndex + 2;

    summaryWs['!merges'].push({
      s: { r: grandExcelRow, c: 0 },
      e: { r: grandExcelRow, c: 5 }
    });
  }

  const range = XLSX.utils.decode_range(summaryWs['!ref']!);

  const colWidths: { wch: number }[] = [];

  for (let C = range.s.c; C <= range.e.c; ++C) {

    let maxWidth = 10;

    for (let R = range.s.r; R <= range.e.r; ++R) {

      const cell = summaryWs[
        XLSX.utils.encode_cell({ r: R, c: C })
      ];

      if (cell?.v) {
        maxWidth = Math.max(
          maxWidth,
          cell.v.toString().length
        );
      }
    }

    colWidths.push({
      wch: maxWidth + 2
    });
  }

  summaryWs['!cols'] = colWidths;

  const rangeData = XLSX.utils.decode_range(summaryWs['!ref']!);

  for (let R = 0; R <= rangeData.e.r; ++R) {

    for (let C = rangeData.s.c; C <= rangeData.e.c; ++C) {

      const addr = XLSX.utils.encode_cell({
        r: R,
        c: C
      });

      if (!summaryWs[addr]) {
        summaryWs[addr] = {
          t: 's',
          v: ''
        };
      }

      const cell = summaryWs[addr];

      // Grand Total
      if (R === grandExcelRow) {

        cell.s = {
          alignment: {
            horizontal: C <= 5 ? 'left' : 'center',
            vertical: 'center'
          },
          font: {
            bold: true,
            sz: 12
          },
          fill: {
            fgColor: { rgb: 'D9D9D9' }
          },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          }
        };

        continue;
      }

      if (spaIndexes.includes(R - 2)) {

        cell.s = {
          alignment: {
            horizontal: C <= 4 ? 'left' : 'center',
            vertical: 'center'
          },
          font: {
            bold: true,
            sz: 12
          },
          fill: {
            fgColor: { rgb: 'D9EAD3' }
          },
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

        cell.s = {
          alignment: {
            horizontal: C <= 4 ? 'left' : 'center',
            vertical: 'center'
          },
          font: {
            bold: true,
            sz: 11
          },
          fill: {
            fgColor: { rgb: 'FFF2CC' }
          },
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
        alignment: {
          horizontal: 'center',
          vertical: 'center'
        },
        font: {
          name: 'Calibri',
          sz: 11
        },
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } }
        }
      };

      // Summary Row
      if (R === 0) {

        cell.s = {
          ...cell.s,
          fill: {
            fgColor: { rgb: 'FFF3B0' }
          },
          font: {
            bold: true,
            sz: 12
          }
        };
      }

      // Header Row
      if (R === 2) {

        cell.s = {
          ...cell.s,
          fill: {
            fgColor: { rgb: 'BFDFFF' }
          },
          font: {
            bold: true,
            sz: 12
          }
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

  XLSX.utils.book_append_sheet(
    wb,
    summaryWs,
    'SPA Wise Report'
  );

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

  // getSnRowSpan(crop: any): number {
  //   let count = 0;
  //    spa.crop_data?.forEach((crop: any) => {
  //     crop.variety_data?.forEach((variety: any) => {
  //       count += variety.parental_line_data?.length || 1;
  //     });
  //   });
  //   crop.variety_data.forEach((v: any) => {
  //     count += v.variety_line_data.length || 1;
  //   });
  //   return count+1;
  // }

  // getCropRowSpan(crop: any): number {
  //   let count = 0;
  //   crop.variety_data.forEach((v: any) => {
  //     count += v?.variety_line_data?.length || 1;
  //   });
  //   return count;
  // }
  // getVarietyRowSpan(variety: any): number {
  //   return variety?.variety_line_data?.length || 1;
  // }


  getSpaRowSpan(spa: any): number {
    let count = 0;

    spa.crop_data?.forEach((crop: any) => {
      crop.variety_data?.forEach((variety: any) => {
        count += variety.parental_line_data?.length || 1;
      });
      count++;
    });

    return count;
  }

  getCropRowSpan(crop: any): number {
    let count = 0;

    crop.variety_data?.forEach((variety: any) => {
      count += variety.parental_line_data?.length|| 1;
    });

    return count;
  }

  getVarietyRowSpan(variety: any): number {
    return variety.parental_line_data?.length || 1;
  }


  //====================== Column and Row Calcultion End! =============//






 
}
