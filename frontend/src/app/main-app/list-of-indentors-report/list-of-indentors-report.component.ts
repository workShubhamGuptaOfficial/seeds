import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { BreederService } from 'src/app/services/breeder/breeder.service';

import { RestService } from 'src/app/services/rest.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { BrowserModule } from '@angular/platform-browser';
import { MaximumLotSizeSearchComponent } from 'src/app/common/maximum-lot-size-search/maximum-lot-size-search.component';
import { MasterService } from 'src/app/services/master/master.service';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

@Component({
  selector: 'app-list-of-indentors-report',
  templateUrl: './list-of-indentors-report.component.html',
  styleUrls: ['./list-of-indentors-report.component.css']
})


export class ListOfIndentorsReportComponent implements OnInit {
    @ViewChild(MaximumLotSizeSearchComponent) indentBreederSeedAllocationSearchComponent: MaximumLotSizeSearchComponent | undefined = undefined;
    @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  
    filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  
    cropGroupData;
    statename = [];
    identor = [];
    ngForm!: FormGroup;
    seasonList: any = [];
    response_crop_group: any = [];
    selectedAgencyType: number | null = null;

    data: any;
    data1: any;
  
    searchText: string = '';
    allData: any[] = [];
    user_type: any;
    custom_array: any[];
    finalData: any[];
    fileName = 'list-of-indentors-report.xlsx';
  
    yearOfIndent: any = [
      { name: "2020 - 2021", "value": "2020" }
    ];
  
    year: any;
    season: any;
    crop: any;
  
    isSearch: boolean = false;
    todayData = new Date();
    tableId: any[];
    districtList: any;
    stateList: any;
    exportdata: any;
    showFilter: boolean = false;
    selected_state: any;
    selected_central: any;
    stateListSecond: any;
    isSearchData: boolean = false;
    countData: any;
    masterData: any[] = [];
    completeData: any[] = [];
  centralList: any[];
  centralListSecond: any[];
    
    constructor(
        private breederService: BreederService,
        private fb: FormBuilder,
        private service: SeedServiceService,
        private router: Router,
        private masterService: MasterService
      ) {
        this.createEnrollForm();
      }

    createEnrollForm() {
    this.ngForm = this.fb.group({
      season: ['',],
      state_id: [''],
      district_id: [''],
      crop: ['',],
      year: ['',],
      state_text: [''],
      central_text: [''],
      type_of_agency: [''],
      variety_search_filter: ['']
    });

    this.ngForm.controls['state_id'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getDistrictList(newValue);
      }
    });

    this.ngForm.controls['state_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.stateList = this.stateListSecond;
        let response = this.stateList.filter(
          x => x.state_name.toLowerCase().includes(newValue.toLowerCase())
        );
        this.stateList = response;
      } else {
        this.getStateList();
      }
    });
    this.ngForm.controls['central_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.centralList = this.centralListSecond;
        let response = this.centralList.filter(
          x => x.state_name.toLowerCase().includes(newValue.toLowerCase())
        );
        this.centralList = response;
      } else {
        this.getCentralList();
      }
    });
  }

   ngOnInit(): void {
    this.selected_state = 'All';
    this.selected_central = 'All';
    this.ngForm.controls['state_id'].setValue(''); 
    this.getPageData();
    this.getStateList();
    this.getCentralList();
    this.runExcelApi();

    this.ngForm.controls['variety_search_filter'].valueChanges.subscribe((value: string) => {
      if (value && value.trim() !== '') {
        this.applyFilter;
      } else {
        this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, this.countData, true);
        this.initSearchAndPagination();
      }
    });

    this.applyFilter(this.allData);
  }

  async getStateList() {
  this.masterService
    .getRequestCreatorNew("get-state-list")
    .subscribe((apiResponse: any) => {
      if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
        && apiResponse.EncryptedResponse.status_code == 200) {
        this.stateList = [{ state_name: 'All', state_code: '' }, ...apiResponse.EncryptedResponse.data];
        this.stateListSecond = this.stateList;
      }
    });
  }

  async getDistrictList(newValue: any) {
    const searchFilters = {
      "search": {
        "state_code": newValue
      }
    };
    this.masterService
      .postRequestCreator("get-district-list", null, searchFilters)
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
          && apiResponse.EncryptedResponse.status_code == 200) {
          this.districtList = apiResponse.EncryptedResponse.data;
        }
      });
  }


  getPageData1(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
    let route = "getAllIndentorsList";
    let data = {
      page: loadPageNumberData,
      pageSize: this.filterPaginateSearch.itemListPageSize || 50,
      search: { state_code: this.ngForm.controls['state_id'].value, }
    }
    this.service.postRequestCreator(route, null, data).subscribe(data => {
      this.filterPaginateSearch.itemListPageSize = 50;
      this.allData = data.EncryptedResponse.data.rows;
      this.countData = data.EncryptedResponse.data.count;
      this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, data.EncryptedResponse.data.count, true);
      this.initSearchAndPagination();
      this.runExcelApi()
    });
  }
  
   onAgencyTypeChange() {

  // reset state
  this.ngForm.controls['state_id'].setValue('');
  this.selected_state = '';

  // store agency type
  const agencyType = this.ngForm.controls['type_of_agency'].value;
  // this.selectedAgencyType =
  //   agencyType !== '' && agencyType !== null ? Number(agencyType) : null;
   if (agencyType === 2) {
    this.selectedAgencyType = 2;
  } else {
    this.selectedAgencyType = Number(agencyType); // 0 or 1
  }
  // reload full data
  this.getPageData(1);
}


  getPageData(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
    let route = "getAllIndentorsList";
    let data = {
      page: loadPageNumberData,
      pageSize: this.filterPaginateSearch.itemListPageSize || 50,
      search: { 
        state_code: this.ngForm.controls['state_id'].value,
        isReport : true
      }
    }
    this.service.postRequestCreator(route, null, data).subscribe(data => {
      this.filterPaginateSearch.itemListPageSize = 50;
      this.allData = data.EncryptedResponse.data.rows;
      this.masterData = [...this.allData];
      this.completeData = [...this.allData]; 
      this.countData = data.EncryptedResponse.data.count;
      // 🔥 APPLY AGENCY FILTER HERE (after API)
    // if (this.selectedAgencyType !== null) {
    //   this.completeData = this.masterData.filter(item =>
    //     item?.m_state?.is_state === this.selectedAgencyType
    //   );
    // } else {
    //   this.completeData = [...this.masterData];
    // }
    if (this.selectedAgencyType == 2) { 
      this.completeData = [...this.masterData];
    }
    else if (this.selectedAgencyType !== null && this.selectedAgencyType !== undefined) {
      this.completeData = this.masterData.filter(item =>
      item?.m_state?.is_state === this.selectedAgencyType
    );
      console.log("this.completeData",this.completeData);
  
      this.countData = this.completeData.length
      console.log("this.completeData1", this.countData);
    }
    else {
      this.completeData = [...this.masterData];
    }
      this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, data.EncryptedResponse.data.count, true);
      this.initSearchAndPagination();
      this.runExcelApi()
    });
  }
  
  search(){
    this.isSearchData=true
    this.getPageData()
  }
  initSearchAndPagination() {
    this.paginationUiComponent.Init(this.filterPaginateSearch);

    if (this.indentBreederSeedAllocationSearchComponent === undefined || this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }

  }

  async getCentralList() {
  this.masterService
    .getRequestCreatorNew("get-central-list")
    .subscribe((apiResponse: any) => {
      if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
        && apiResponse.EncryptedResponse.status_code == 200) {
        this.centralList = [{ state_name: 'All', state_code: '' }, ...apiResponse.EncryptedResponse.data];
        this.centralListSecond = this.centralList;
      }
    });
  }

  submit() {
    if (!this.ngForm.controls['year'].value || !this.ngForm.controls['season'].value || !this.ngForm.controls['crop'].value) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select all Fields.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
      confirmButtonColor: '#E97E15'
      });
    } else {
      this.isSearch = true;
      this.year = this.ngForm.controls['year'].value;
      this.season = this.ngForm.controls['season'].value;
      this.crop = this.ngForm.controls['crop'].value;
    }
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  onclick = function (event) {
    if (!event.target.matches('.dropbtn')) {
      var dropdowns = document.getElementsByClassName("dropdown-content");
      var i;
      for (i = 0; i < dropdowns.length; i++) {
        var openDropdown = dropdowns[i];
        if (openDropdown.classList.contains('show')) {
          openDropdown.classList.remove('show');
        }
      }
    }
  }

  runExcelApi() {
    let route = "getAllIndentorsList";

    let data = {
      search: { state_code: this.ngForm.controls['state_id'].value, }
    }
    this.service.postRequestCreator(route, null, data).subscribe(data => {
      this.exportdata = data.EncryptedResponse.data.rows;
      this.countData = data.EncryptedResponse.data.count;
      this.allData = this.exportdata;
 
    });
  }
  
exportexcel(): void {

  const element = document.getElementById('excel-table');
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
    for (let C = range.s.c; C <= range.e.c; ++C) {

      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellRef];

      if (cell && cell.v && cell.v.toString().trim().toLowerCase() === 'total') {

        for (let CC = range.s.c; CC <= range.e.c; ++CC) {

          const totalCellRef = XLSX.utils.encode_cell({ r: R, c: CC });
          const totalCell = ws[totalCellRef];

          if (totalCell) {
            totalCell.s = {
              ...totalCell.s,
              font: { bold: true, color: { rgb: '000000' }, sz: 12 },
              fill: { fgColor: { rgb: 'E2EFDA' } },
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
  }

  ws['!freeze'] = { xSplit: 0, ySplit: 4 };

  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Seed Report');

  XLSX.writeFile(wb, this.fileName);
} 
 
download() {
  this.getAllIndentorData().subscribe((data: any) => {
    let fullData = this.completeData; 
    let reportDataHeader = [
      { text: 'S/ N', bold: true },
      { text: 'Agency Name', bold: true },
      { text: 'Status', bold: true },
      { text: 'State', bold: true },
      // { text: 'Agency Type', bold: true },       
      { text: 'Contact Person Name', bold: true }, 
      { text: 'Contact Person Designation', bold: true },
      { text: 'Mobile Number', bold: true }, 
      { text: 'Email', bold: true }, 
    ];
    let reportData = fullData.map((element, index) => {
      return [
        index + 1,
        element?.agency_name || 'NA',
        element?.is_active == 1 ? 'ACTIVE' : 'ACTIVE',
        element?.m_state?.state_name || 'NA',
        // element?.m_state?.is_state === 1 ? 'State' : element?.m_state?.is_state === 0 ? 'Central' : 'NA' , 
        element?.contact_person_name || 'NA',
        element?.m_designation?.name || 'NA',
        element?.user?.mobile_number  || 'NA',
        element?.email || 'NA', 
      ];
    });
    reportData = [[...reportDataHeader], ...reportData];
    const docDefinition = {
      pageOrientation: 'landscape',
      content: [
        { text: 'List of Indenters', style: 'header' },
        { 
          text: `State : ${this.getStateListData(this.ngForm.controls['state_id'].value)} `,
          margin: [0, 0, 0, 10]
        },
        { 
          text: `Type Of Agency : ${ this.ngForm.controls['type_of_agency'].value == '1' ? 'State Agency' : this.ngForm.controls['type_of_agency'].value == '0'
                ? 'Central Agency' :  this.ngForm.controls['type_of_agency'].value == '2' ? 'All' :'NA'} `,
          margin: [0, 0, 0, 10]
        },
        {
          style: 'indenterTable',
          table: { body: reportData },
        },
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        indenterTable: { fontSize: 8, margin: [0, 5, 0, 15] },
      },
    };

    pdfMake.createPdf(docDefinition).download('Indenter_list.pdf');
  });
}
  
  click() {
    this.ngForm.controls['state_id'].setValue('');
    this.ngForm.controls['type_of_agency'].setValue('');
    this.selected_state = ''
    this.selected_central = ''
    this.isSearchData=false
    this.getPageData();
  }
  state_select(data: any) {  
    this.selected_central = ''; 
    this.ngForm.controls['type_of_agency'].setValue('');
    this.selectedAgencyType = null; 
    this.selected_state = data?.state_name || '';
    this.ngForm.controls['state_id'].setValue(data?.state_code || '');
    this.ngForm.controls['state_text'].setValue('');
    this.searchText = '';
    if (data?.state_code && data.state_code !== '') {
      this.getPageData(1);  
    } else {
      this.ngForm.controls['state_id'].setValue('');
      this.getPageData(1);
    }
  }


  cnClick() {
    document.getElementById('state').click();
  }

  state_select1(data: any) {
  this.selected_state = data?.state_name || '';
  this.ngForm.controls['state_id'].setValue(data?.state_code || '');
  this.ngForm.controls['state_text'].setValue('');

  // Apply filter immediately
  if (data?.state_code === '') {
    this.applyFilter(this.allData);
  } else {
    const filteredData = this.allData.filter(item => item.m_state?.state_code === data.state_code);
    this.applyFilter(filteredData);
  }
   }   

  getAllIndentorData() {
  return this.service.postRequestCreator("getAllIndentorsList", null, {
    search: { state_code: this.ngForm.controls['state_id'].value }
  });
  }

  getStateListData(data: any): string {
  if (!data || data === '' || data === 0) {
    return 'NA';
  }

  let state_namelist = this.stateList.filter(item => item.state_code == data);
  let stateName = (state_namelist && state_namelist[0] && state_namelist[0].state_name)
    ? state_namelist[0].state_name
    : 'NA';
  return stateName;
  }
  
   central_select(data: any) {  
    this.selected_state = '';
    this.selected_central = data?.state_name || '';
    this.ngForm.controls['state_id'].setValue(data?.state_code || '');
    this.ngForm.controls['central_text'].setValue('');
    this.searchText = '';
    if (data?.state_code && data.state_code !== '') {
      this.getPageData(1);  
    } else {
      this.ngForm.controls['state_id'].setValue('');
      this.getPageData(1);
    }
  }


  cnClick1() {
    document.getElementById('central').click();
  }

  getCentralListData(data: any): string {
    if (!data || data === '' || data === 0) {
      return 'NA';
    }

  let central_namelist = this.centralList.filter(item => item.state_code == data);
  let centraName = (central_namelist && central_namelist[0] && central_namelist[0].state_name)
    ? central_namelist[0].state_name
    : 'NA';
  return centraName;
  }

onSearch1(): void {
  const lowerSearch = this.searchText.trim().toLowerCase();

  const filteredData = this.allData.filter((item: any) => {
    return (
      (item.agency_name?.toLowerCase().includes(lowerSearch)) ||
      (item.short_name?.toLowerCase().includes(lowerSearch)) ||
      (item.m_state?.state_name?.toLowerCase().includes(lowerSearch)) ||
      (item.m_district?.district_name?.toLowerCase().includes(lowerSearch)) ||
      (item.address?.toLowerCase().includes(lowerSearch)) ||
      (item.contact_person_name?.toLowerCase().includes(lowerSearch)) ||
      (item.m_designation?.name?.toLowerCase().includes(lowerSearch)) ||
      (item.mobile_number?.toLowerCase().includes(lowerSearch)) ||
      (item.email?.toLowerCase().includes(lowerSearch))
    );
  });

  this.applyFilter(filteredData);
}
onSearch() {
    if (!this.searchText || this.searchText.trim() === '') {
      this.completeData = [...this.masterData];
    } else {
      const lower = this.searchText.toLowerCase();
      this.completeData = this.masterData.filter(x =>
        (x.agency_name && x.agency_name.toLowerCase().includes(lower)) ||
        (x.short_name && x.short_name.toLowerCase().includes(lower)) ||
        (x.m_state?.state_name && x.m_state.state_name.toLowerCase().includes(lower)) ||
        (x.m_district?.district_name && x.m_district.district_name.toLowerCase().includes(lower)) ||
        (x.contact_person_name && x.contact_person_name.toLowerCase().includes(lower)) ||
        (x.email && x.email.toLowerCase().includes(lower)) ||
        (x.mobile_number && x.mobile_number.toString().includes(lower))
      );
    }
}

toggleFilter() {
  this.showFilter = !this.showFilter;
}
 
 applyFilter(data: any[]): void {
  this.filterPaginateSearch.Init(
    data,
    this,
    "getPageData",
    undefined,
    data.length,
    true
  );
  this.initSearchAndPagination();
  this.filterPaginateSearch.itemListCurrentPage = 1;
}
}
