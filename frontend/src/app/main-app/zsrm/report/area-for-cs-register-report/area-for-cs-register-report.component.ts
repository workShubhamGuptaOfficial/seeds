import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { RestService } from 'src/app/services/rest.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { IndenterService } from 'src/app/services/indenter/indenter.service';
import { MasterService } from 'src/app/services/master/master.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime } from 'rxjs';
import { ConversionOfFoundationSeedCertifiedCropWiseComponent } from '../conversion-of-foundation-seed-certified-crop-wise/conversion-of-foundation-seed-certified-crop-wise.component';

@Component({
  selector: 'app-area-for-cs-register-report',
  templateUrl: './area-for-cs-register-report.component.html',
  styleUrls: ['./area-for-cs-register-report.component.css']
})
export class AreaForCsRegisterReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  // start dynamic code for crop wise report
  @ViewChild(ConversionOfFoundationSeedCertifiedCropWiseComponent)
  childComponent!: ConversionOfFoundationSeedCertifiedCropWiseComponent;
  // start dynamic code for crop wise report

  ngForm!: FormGroup;
  fileName = 'Area Registered for Certification.xlsx';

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
  spa_names: any;
  // showReport: boolean = false;
  // selectedCrop: any;
  selectedYear: any;
  selectedCropGroup: any;
  selectedCropName: any;
  today = new Date();

  indentData: any;
  cropGroupDataSecond: any;
  selectCrop_name: any;
  isCropName = false;
  cropDataSecond: any;
  inventoryYearData: any
  //  = [
  //   { year: '2026-27', value: '2026-27' },
  //   { year: '2025-26', value: '2025-26' },
  //   { year: '2024-25', value: '2024-25' },
  //   { year: '2023-24', value: '2023-24' },

  // ];
  seasonList: any;
  //  [
  //   { season: 'Kharif', value: 'Kharif' },
  //   { season: 'Rabi', value: 'Rabi' },
  //   { season: 'Zaid', value: 'Zaid' }
  // ];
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
  authUserId: any;
  // start dynamic code for crop wise report
  showReport: boolean = false;
  selectedCrop: any;
  dateValue: any;
  filterInfo: any;
  unit: any = "Quintal";
  pageTitle: any;
 

  columns = [
    { key: 'FS_Area', label: 'FS Area (Ha.)' },
    { key: 'FS_Quantity', label: 'FS Quantity' },
    { key: 'CS_Area', label: 'CS Area (Ha.)' },
    { key: 'CS_Quantity', label: 'CS Quantity' },
    // { key: 'total', label: 'Total CS Produce' },
  ];
  selectedSeason: any;
  reportTitle: any = "Area Registered for Certification"
  // end dynamic code for crop wise report

  isSearched = false;


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
    private http: HttpClient
  ) {
    this.createForm();


  }


  ngOnInit(): void {
    this.yearsData = [];
    // this.getIndentorSpaYear()
    // this.dropdownSettings = {
    //   idField: 'id',
    //   // idField: 'item_id',
    //   textField: 'agency_name',
    //   enableCheckAll: true,
    //   allowSearchFilter: true,
    //   // itemsShowLimit: 2,
    //   limitSelection: -1,
    //   selectAllText: 'Select All',
    //   unSelectAllText: 'UnSelect All',
    //   itemsShowLimit: 1,

    // };
    // this.dropdownSettings1 = {
    //   idField: 'id',
    //   // idField: 'item_id',
    //   textField: 'crop_name',
    //   enableCheckAll: true,
    //   allowSearchFilter: true,
    //   // itemsShowLimit: 2,
    //   limitSelection: -1,
    //   selectAllText: 'Select All',
    //   unSelectAllText: 'UnSelect All',
    //   itemsShowLimit: 1,
    // };

    // this.dropdownSettingsCrop = {
    //   idField: 'id',
    //   // idField: 'item_id',
    //   textField: 'agency_name',
    //   enableCheckAll: true,
    //   allowSearchFilter: true,
    //   // itemsShowLimit: 2,
    //   limitSelection: -1,
    //   selectAllText: 'Select All',
    //   unSelectAllText: 'UnSelect All',
    //   itemsShowLimit: 1,
    // };
    this.loadAuthUser()
    this.getAllYear();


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
      }
    });
    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isSearched = false;
      }
    });
  }

  loadAuthUser() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    if (BHTCurrentUser) {
      const data = JSON.parse(BHTCurrentUser);
      this.authUserId = data.id || null;
    }
  }

  getAllYear() {
    this.zsrmServiceService.getRequestCreator('get-year').subscribe({
      next: (res => {

        if (res.status === true) {

          this.inventoryYearData = res.data;
        }
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getSeason() {
    const year = this.ngForm.value.year_of_indent;
    const api = `get-season?year=${year}`;
    console.log(api, "api....................")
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
  isDownload: any = false;
  rows: any = [];
  grandTotalRows: any = {};

  getList() {
    const year = this.ngForm.value.year_of_indent;
    const season = this.ngForm.value.season;
    if (!year || !season) {
      return;
    }
    console.log(year, season, "lllllllllllllllll............................")
    const api = `get-area-register-data?year=${year}&season=${season}`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        this.rows = res.data;
        this.grandTotalRows = res.grandTotal
        console.log(this.rows, "...................................")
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
      return `KHARIF (${startYear})`;       // Kharif (2025)
    }

    if (s === "rabi") {
      return `RABI (${startYear}-${part})`; // Rabi (2025-26)
    }

    if (s === "zaid") {
      return `ZAID (${endYear})`;            // Zaid (2026)
    }

    return '';
  }



  onSearch() {
    this.isSearched = true;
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
      console.log("helooooooooooooooooooooooo")
      this.getList();
      //       let searchObject = {};
      //       this.selectedYear = 'NA';
      //       this.selectedCropGroup = 'NA';
      //       this.selectedCropName = 'NA';
      //       let crop_name = this.ngForm.controls['crop_name'].value;
      //       //  console.log(crop_name)
      //       let cropNameArr = [];
      //       this.enableTable = true;
      //       for (let i in crop_name) {
      //         cropNameArr.push(crop_name && crop_name[i] && crop_name[i].id ? crop_name[i].id : '')
      //       }



      // const selectedSeason = this.ngForm.controls["season"].value;
      // const selectedYear = this.ngForm.controls["year_of_indent"].value;

      // const seasonWithYear = this.getSeasonLabel(selectedSeason, selectedYear);

      // // ✅ Direct API URL
      // const apiUrl = `https://seedtrace.gov.in/api/getStateWiseRegdAreaForCertification
      // ?apiKey=jhgkjKJHKJH7687REZRESDUYIUH098987987FGDETRCbvcdzgvjhkl9
      // &year=${selectedYear}
      // &season=${seasonWithYear}
      // &stateCode=3`;



      // this.http.get(apiUrl).subscribe((res: any) => {
      //   if(res.statusCode===200)
      //   {
      //   const cropArray = res?.data?.[0]?.crop_data;
      //   if (!Array.isArray(cropArray)) return;

      //   const tableData: any[] = [];
      //   let cropCounter = 1;

      //   // 🔥 GRAND TOTAL variables
      //   let grandFsArea = 0;
      //   let grandFsQty = 0;
      //   let grandCsArea = 0;
      //   let grandCsQty = 0;

      //   cropArray.forEach((crop: any) => {

      //     let totalFsArea = 0;
      //     let totalFsQty = 0;
      //     let totalCsArea = 0;
      //     let totalCsQty = 0;

      //     const spaList = crop.spa_data || [];

      //     spaList.forEach((spa: any, index: number) => {

      //       const fsA = Number(spa.FS_Area.toFixed(2) || 0);
      //       const fsQ = Number(spa.FS_Quantity.toFixed(2) || 0);
      //       const csA = Number(spa.CS_Area.toFixed(2) || 0);
      //       const csQ = Number(spa.CS_Quantity.toFixed(2) || 0);

      //       totalFsArea += fsA;
      //       totalFsQty  += fsQ;
      //       totalCsArea += csA;
      //       totalCsQty  += csQ;

      //       tableData.push({
      //         showCrop: index === 0,
      //         rowSpan: spaList.length + 1,
      //         sNo: index === 0 ? cropCounter : '',
      //         cropName: crop.crop_name,
      //         spaName: spa.spa_name,
      //         sector: spa.spa_sector,
      //         fsArea: fsA,
      //         fsQuantity: fsQ,
      //         csArea: csA,
      //         csQuantity: csQ,
      //         type: 'spa'
      //       });
      //     });

      //     // ✅ Crop TOTAL row
      //     tableData.push({
      //       showCrop: false,
      //       spaName: 'Total',
      //       sector: '',
      //       fsArea: totalFsArea,
      //       fsQuantity: totalFsQty,
      //       csArea: totalCsArea,
      //       csQuantity: totalCsQty,
      //       type: 'total'
      //     });

      //     // 🔥 add into GRAND TOTAL
      //     grandFsArea += totalFsArea;
      //     grandFsQty  += totalFsQty;
      //     grandCsArea += totalCsArea;
      //     grandCsQty  += totalCsQty;

      //     cropCounter++;
      //   });

      //   // ✅ FINAL GRAND TOTAL ROW (ALL CROPS)
      // tableData.push({
      //   showCrop: true,
      //   rowSpan: 1,
      //   sNo: '',
      //   cropName: 'GRAND TOTAL',
      //   spaName: '',
      //   sector: '',
      //   fsArea: grandFsArea,
      //   fsQuantity: grandFsQty,
      //   csArea: grandCsArea,
      //   csQuantity: grandCsQty,
      //   type: 'grandTotal'
      // });
      //   this.varietyData = tableData;
      // }
      // else{

      // }
      // });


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
    this.cropTypeList = [];
    this.cropNameArr = '';
    this.spa_namesArr = []
    this.selectCrop_group = '';
    this.cropVarietList = []

    this.isDownload = false;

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
    this.isDownload = true;

    setTimeout(() => {

      let element = document.getElementById('excel-tables-area-register-for-certification');
      const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

      XLSX.writeFile(wb, this.fileName);

      this.isDownload = false;

    }, 100);
  }
  //   onBack() {
  //   this.showReport = false;
  //   this.selectedCrop = null;
  //   window.scrollTo({ top: 0, behavior: 'smooth' });
  // }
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
  // getIndentorSpaYear() {
  //  const route = "get-srp-year";
  //   this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
  //    if (data.Response.status_code === 200) {
  //      this.yearOfIndent =data && data.Response && data.Response.data ? data.Response.data : '';
  //    } 
  //   })
  // }


  getIndentorCropType(newValue) {
    const queryParams = [];
    const year = this.ngForm.controls['year_of_indent'].value;
    if (year) queryParams.push(`year=${encodeURIComponent(year)}`);
    if (newValue) queryParams.push(`season=${encodeURIComponent(newValue)}`);
    const apiUrl = `get-srp-croptype?${queryParams.join('&')}`;
    this.zsrmServiceService.getRequestCreator(apiUrl).subscribe(data => {
      console.log(data)
      this.cropTypeList = data && data.Response && data.Response.data ? data.Response.data : '';
    })
  }


  getIndentorCrop(newValue) {
    this.cropList = []
    this.cropVarietList = [];
    const queryParams = [];
    const year = this.ngForm.controls['year_of_indent'].value;
    const season = this.ngForm.controls['season'].value;
    if (year) queryParams.push(`year=${encodeURIComponent(year)}`);
    if (season != 'all') queryParams.push(`season=${encodeURIComponent(season)}`);
    console.log("hello")
    const apiUrl = `get-srp-crop?${queryParams.join('&')}`;
    console.log(apiUrl);
    this.zsrmServiceService.getRequestCreator(apiUrl).subscribe(data => {
      let res = data && data.Response && data.Response.data ? data.Response.data : '';
      res.forEach(element => {
        const temp = {
          crop_name: element.crop_name,
          id: element.crop_code,
        }
        this.cropList.push(temp)
      });
      this.cropVarietList = this.cropList

      console.log("this.cropVarietList", this.cropList);
    })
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
        "endpoint": "getStateCropWiseRegdAreaForCertification",
        "reportType": "area"
      });
      this.childComponent?.getList();
    });
  }

  onBack() {
    this.showReport = false;
    this.selectedCrop = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // end 
}
