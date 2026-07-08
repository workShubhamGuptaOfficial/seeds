import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
// import { AddSeedTestingLaboratorySearchComponent } from 'src/app/common/add-seed-testing-laboratory-search/add-seed-testing-laboratory-search.component';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { BreederService } from 'src/app/services/breeder/breeder.service';
// import { IndentBreederSeedAllocationSearchComponent } from 'src/app/common/indent-breeder-seed-allocation-search/indent-breeder-seed-allocation-search.component';
// import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import pdfMake from 'pdfmake/build/pdfmake';
import { RestService } from 'src/app/services/rest.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { timer } from 'rxjs';
//pdfMake.vfs = pdfFonts.pdfMake.vfs;
import { MasterService } from 'src/app/services/master/master.service';
// import { saveAs } from 'file-saver';
@Component({
  selector: 'app-list-of-breeder-seed-production-center-by-pdpc-report',
  templateUrl: './list-of-breeder-seed-production-center-by-pdpc-report.component.html',
  styleUrls: ['./list-of-breeder-seed-production-center-by-pdpc-report.component.css']
})

export class ListOfBreederSeedProductionCenterByPdpcReportComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  cropGroupData;
  ngForm!: FormGroup;
  seasonList: any = [];
  response_crop_group: any = [];
  data: any;
  data1: any;
  showFilter: boolean = false;
  totalIndenters: number = 0;
  custom_array: any[];
  finalData: any[];
  fileName = 'list-of-breeder-seed-production-center-report.xlsx';
  yearOfIndent: any = [

  ];
  year: any;
  season: any;
  crop: any;
  isSearch: boolean = false;
  todayData = new Date();
  tableId: any[];
  searchText: string = '';
  allData: any[] = [];
  exportdata: any[] = [];

  state_data: any;
  breeder_data: any;
  breeder_data_district: any;
  breeder_data_name: any;
  selected_state: any;
  selected_district: any;
  selected_agency: any;
  state_data_second: any;
  breeder_data_district_second;
  disabledfieldDist = true
  breeder_data_name_second: any;
  disabledfieldAgency = true;
  submited = false;
  masterData: any[];
  completeData: any[];
  routeSeason: any;
  routeYear: any;

  constructor(private breederService: BreederService, private route: ActivatedRoute, private fb: FormBuilder, private service: SeedServiceService, private router: Router, private masterService: MasterService) { this.createEnrollForm(); }
  createEnrollForm() {
    this.ngForm = this.fb.group({
      state: [null],
      district: [null],
      production_name: [null],
      state_text: [''],
      district_text: [''],
      agency_text: [''],

    });
    this.ngForm.controls['state'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getBspcReportDistrict(newValue)
        this.selected_district = ''
        this.selected_agency = '';
        this.disabledfieldDist = false;
        this.disabledfieldAgency = true;
        this.ngForm.controls['district'].setValue('')
      }
    })

    this.ngForm.controls['district'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getBspcReportName(newValue)
        this.ngForm.controls['production_name'].setValue('')
        this.selected_agency = '';
        this.disabledfieldAgency = false

      }
    })
    // this.ngForm.controls['state_text'].valueChanges.subscribe(newValue => {
    //   if (newValue) {
    //     console.log(newValue)
    //     this.state_data = this.state_data_second
    //     let response = this.state_data.filter(x => x.state_name.toLowerCase().startsWith(newValue.toLowerCase()))
    //     this.state_data = response
    //   }
    //   else {
    //     this.getState()
    //   }
    // });
    this.ngForm.controls['state_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.state_data = this.state_data_second;
        let response = this.state_data.filter(x =>
          x.state_name.toLowerCase().includes(newValue.toLowerCase())
        );
        this.state_data = response;
      } else {
        this.getState();
      }
    });
    // this.ngForm.controls['agency_text'].valueChanges.subscribe(newValue => {
    //   if (newValue) {
    //     this.breeder_data_name = this.breeder_data_name_second
    //     let response = this.breeder_data_name.filter(x => x.name.toLowerCase().startsWith(newValue.toLowerCase()))

    //     this.breeder_data_name = response

    //   }
    //   else {
    //     this.getBspcReportName(this.ngForm.controls['district'].value)

    //   }
    // });
    this.ngForm.controls['agency_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.breeder_data_name = this.breeder_data_name_second;
        let response = this.breeder_data_name.filter(x =>
          x.name.toLowerCase().includes(newValue.toLowerCase())
        );
        this.breeder_data_name = response;
      } else {
        this.getBspcReportName(this.ngForm.controls['district'].value);
      }
    });
    // this.ngForm.controls['district_text'].valueChanges.subscribe(newValue => {
    //   if (newValue) {
    //     console.log(newValue)
    //     this.breeder_data_district = this.breeder_data_district_second
    //     let response = this.breeder_data_district.filter(x => x.agency_detail.m_district.district_name.toLowerCase().startsWith(newValue.toLowerCase()))

    //     this.breeder_data_district = response

    //   }
    //   else {
    //     this.getBspcReportDistrict(this.ngForm.controls['state'].value)

    //   }
    // });

    this.ngForm.controls['district_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.breeder_data_district = this.breeder_data_district_second;
        let response = this.breeder_data_district.filter(x =>
          x.agency_detail.m_district.district_name.toLowerCase().includes(newValue.toLowerCase())  // ✅ contains search
        );
        this.breeder_data_district = response;
      } else {
        this.getBspcReportDistrict(this.ngForm.controls['state'].value);
      }
    });
  }
  ngOnInit(): void {
    this.routeSeason = this.route.snapshot.queryParamMap.get('season') || this.routeSeason;
    this.routeYear = Number(this.route.snapshot.queryParamMap.get('year')) || Number(this.routeYear);
    this.getState();
    this.getBreeder();
    this.getPageData();

  }

  getState() {
    this.state_data = [];
    this.breederService
      .postRequestCreator("get-bspc-state", null, {
        year: this.routeYear,
        season: this.routeSeason
      })
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data) {
          this.state_data = apiResponse.EncryptedResponse.data
          this.state_data_second = this.state_data
        }
      });
  }

  getBreeder() {
    this.breeder_data = []
    this.masterService
      .postRequestCreator("get-breeder-name-list")
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data) {
          this.breeder_data = apiResponse.EncryptedResponse.data
        }
      });
  }
  getBspcReportDistrict(newValue) {
    // this.breeder_data = []
    const param = {
      state_code: newValue,
      year: this.routeYear,
      season: this.routeSeason,
    }
    this.breederService
      .postRequestCreator("get-bspc-district", null, param)
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data) {
          this.breeder_data_district = apiResponse.EncryptedResponse.data;

        }
      });
  }


  onSearch(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      // ✅ Reset data if search is empty
      this.completeData = [...this.masterData];
      console.log("---Complete Data", this.completeData);
    } else {
      const lower = this.searchText.toLowerCase();

      this.completeData = this.masterData.filter(item => {


        return (
          (item.agency_name && item.agency_name.toLowerCase().includes(lower)) ||
          (item.short_name && item.short_name.toLowerCase().includes(lower)) ||
          (item.state && item.state.toLowerCase().includes(lower)) ||
          (item.district && item.district.toLowerCase().includes(lower)) ||
          (item.address && item.address.toLowerCase().includes(lower)) ||
          (item.contact_person_name && item.contact_person_name.toLowerCase().includes(lower)) ||
          (item.designation && item.designation.toLowerCase().includes(lower)) ||
          (item.mobile_number && item.mobile_number.toLowerCase().includes(lower)) ||
          (item.email_id && item.email_id.toLowerCase().includes(lower)) ||
          (item.code && item.code.toLowerCase().includes(lower))
        );
      });
    }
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
  }

  initSearchAndPagination() {
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }

    this.paginationUiComponent.Init(this.filterPaginateSearch);
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => this.initSearchAndPagination(), 300);
      return;
    }
    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }
  getBspcReportName(newValue) {
    // this.breeder_data = []
    const param = {

      district_code: newValue,
      state_code: this.ngForm.controls['state'].value,
      year: this.routeYear, season: this.routeSeason

    }
    this.breederService
      .postRequestCreator("get-breeder-production-agency", null, param)
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data) {
          this.breeder_data_name = apiResponse.EncryptedResponse.data;
          this.breeder_data_name_second = this.breeder_data_name
        }
      });
  }

  getPageData(loadPageNumberData: number = 1) {
    this.allData = this.exportdata;
    this.applyFilter(this.allData);
    this.breederService
      .postRequestCreator("get-bspc-data", null, {
        page: loadPageNumberData,
        pageSize: this.filterPaginateSearch.itemListPageSize || 50,
        year: this.routeYear,
        season: this.routeSeason
      })
      .subscribe((apiResponse: any) => {
        if (apiResponse !== undefined
          && apiResponse.EncryptedResponse !== undefined
          && apiResponse.EncryptedResponse.status_code == 200) {
          this.filterPaginateSearch.itemListPageSize = 50;
          this.allData = apiResponse.EncryptedResponse.data.rows;
          this.masterData = [...this.allData];
          this.completeData = [...apiResponse.EncryptedResponse.data.rows];
          if (this.allData === undefined) {
            this.allData = [];
          }

          this.totalIndenters = apiResponse.EncryptedResponse.data.count;
          this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, apiResponse.EncryptedResponse.data.count, true);
          this.initSearchAndPagination();
        }
      });
  }


  clear() {
    this.ngForm.controls['state'].patchValue("");
    this.ngForm.controls['district'].patchValue("");
    this.ngForm.controls['production_name'].patchValue("");
    this.selected_district = ''
    this.selected_agency = ''
    this.selected_state = '';
    this.disabledfieldDist = true;
    this.disabledfieldAgency = true;

    this.getPageData();
    this.filterPaginateSearch.itemListCurrentPage = 1;
    this.initSearchAndPagination();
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

  runExcelApi(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
    this.ngForm.controls['state'].value ? (searchData['state_code'] = this.ngForm.controls['state'].value) : '';
    this.ngForm.controls['district'].value ? (searchData['district_code'] = this.ngForm.controls['district'].value) : '';
    this.ngForm.controls['production_name'].value ? (searchData['production_name'] = this.ngForm.controls['production_name'].value) : '';

    this.breederService
      .postRequestCreator("get-bspc-data", null, {

        page: loadPageNumberData,
        pageSize: this.filterPaginateSearch.itemListPageSize || 50,
        year: this.routeYear,
        season: this.routeSeason
      })
      .subscribe((apiResponse: any) => {
        if (apiResponse !== undefined
          && apiResponse.EncryptedResponse !== undefined
          && apiResponse.EncryptedResponse.status_code == 200) {
          // this.filterPaginateSearch.itemListPageSize = 10;
          this.exportdata = apiResponse.EncryptedResponse.data.rows;
          if (this.exportdata === undefined) {
            this.exportdata = [];
          }
          console.log(this.exportdata)
          this.filterPaginateSearch.Init(this.exportdata, this, "getPageData", undefined, apiResponse.EncryptedResponse.data.count, true);
          this.initSearchAndPagination();
        }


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

    const name = 'list-of-breeder-seed-production-center-report';
    const element = document.getElementById('excel-table');
    const content = `
    
    `
    const options = {
      filename: `${name}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 192,
        scale: 4,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'portrait' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }
  downloadP(): void {
    let reportDataHeader1 = [
      "List of Breeder Seed Production Center"
    ];

    let reportDataHeader =
      [
        'S/N',
        'Name of Bspc',
        'BSPC Code',
        'State',
        'District',
        'Address',
        'Contact Person Name',
        'Contact Person Designation',
        'Mobile Number',
        'Email',
        'Status'
      ];

    let arrResponse = []
    let response = this.completeData.map((element, index) => {

      const temp = {

        'S/N': index + 1,
        'Name of Bspc': element && element.agency_detail ? element.agency_detail : 'NA',
        'BSPC Code': element && element.code ? element.code : 'NA',
        'State': element && element.state ? element.state : "NA",
        'District': element && element.district ? element.district : "NA",
        'Address': element && element.address ? element.address : "NA",
        'Contact Person Name': element && element.contact_person_name ? element.contact_person_name : 'NA',
        'Mobile Number': element && element.mobile_number ? element.mobile_number : 'NA',
        Email: element && element.email ? element.email : "NA",
        'Contact Person Designation': element && element.designation ? element.designation : 'NA',
        Status: element && element.status && element.status == 1 ? 'ACTIVE' : 'INACTIVE'
      }
      arrResponse.push(temp)

    });

    let reportData = arrResponse.map((element, index) => {
      let reportData = reportDataHeader.map((el, index) => {
        return element[el]
      })
      return reportData;
    })
    reportData = [[...reportDataHeader], ...reportData]
    console.log("reportDataHeader.length", reportData)
    let pageWidth = 1800
    let numberOfColumn = 14
    let numberOfCharecter = 30
    const columnWidth = (pageWidth - (2 * 2) - (1 * numberOfColumn)) / numberOfColumn
    const maxFontSize = columnWidth / (1 * numberOfCharecter)

    const docDefinition = {
      pageOrientation: 'landscape',
      text: [
        // { text: 'Text 1', fontSize: 18, bold: true, color: 'blue' },
        // { text: ' Text 2', fontSize: 14, italic: true, color: 'green' },
        // { text: ' Text 3', fontSize: 12, decoration: 'underline', color: 'red' }
      ],
      content: [
        { text: 'List of Breeder Seed Production Center', style: 'header' },

        { text: `State:${this.selected_state ? this.selected_state : ''}     District:${this.selected_district ? this.selected_district : ''}    Name of Production Centre:${this.selected_agency ? this.selected_agency : ''}`, fontSize: 14 },
        // { text: `District:${this.selected_state ? this.selected_state :''} `,alignment: '', fontSize: 14  },
        {
          style: 'indenterTable',
          table: {
            // widths: [5,15,10,10,10,10,10,10,10,10],
            body:
              reportData,
          },
        },
      ],



      styles: {
        header: {
          fontSize: 18,
          bold: true,
          margin: [0, 0, 0, 10],
        },
        subheader: {
          fontSize: 16,
          bold: true,
          margin: [0, 10, 0, 5],
        },
        indenterTable: {

          fontSize: maxFontSize,
          margin: [0, 5, 0, 20],
        },
      },
    }; pdfMake.createPdf(docDefinition).download('list-of-breeder-seed-production-center-report.pdf');

    //Pdf code end
  }


  cnClick() {
    document.getElementById('state').click();
  }



  cdClick() {
    document.getElementById('district').click();
  }


  caClick() {
    document.getElementById('agency').click();
  }


  toggleFilter() {
    this.showFilter = !this.showFilter;
  }
  state_select(data: any) {
    if (!data) { // All selected
      this.selected_state = 'All';
      this.ngForm.controls['state'].setValue('All');

      this.searchText = ''

      this.selected_district = ''
      this.selected_agency = '';
      this.ngForm.controls['district'].setValue('')
      this.ngForm.controls['production_name'].setValue('')
      this.disabledfieldAgency = true;
      this.disabledfieldDist = false;



      this.getPageData();
    } else {
      this.selected_state = data.state_name;
      this.ngForm.controls['state'].setValue(data.state_code);
      this.searchText = ''
    }
    this.applyLiveFilter();
  }

  district_select(data: any) {
    console.log(data,"data...................")
    if (!data) {
      this.selected_district = 'All';
      this.selected_agency = '';
      this.ngForm.controls['district'].setValue('All');
      this.ngForm.controls['production_name'].setValue('')

      this.disabledfieldAgency =false;

    } else {

      this.selected_district = data.district_name;
      console.log( this.selected_district ," this.selected_district ")
      this.ngForm.controls['district'].setValue(data.district_code);
    }
    this.applyLiveFilter();
  }

  agency_select(data: any) {
    if (!data) {
      this.selected_agency = 'All';
      this.ngForm.controls['production_name'].setValue('All');



    } else {
      this.selected_agency = data.agency_name;
      this.ngForm.controls['production_name'].setValue(data.user_id);
    }
    this.applyLiveFilter();
  }
 
  applyLiveFilter(loadPageNumberData: number = 1) {
    const userData = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(userData);
    this.breederService.postRequestCreator("get-bspc-data", null, {
      page: loadPageNumberData,
      pageSize: this.filterPaginateSearch.itemListPageSize || 10,
      state_code: this.ngForm.controls['state'].value ? this.ngForm.controls['state'].value : '',
      district_code: this.ngForm.controls['district'].value ? this.ngForm.controls['district'].value : '',
      user_id: this.ngForm.controls['production_name'].value ? this.ngForm.controls['production_name'].value : '',
      year: this.routeYear,
      season: this.routeSeason
    }).subscribe((apiResponse: any) => {
      if (apiResponse?.EncryptedResponse?.status_code == 200) {
        this.allData = apiResponse.EncryptedResponse.data.rows || [];
        this.masterData = [...this.allData];
        this.completeData = [...apiResponse.EncryptedResponse.data.rows];
        this.totalIndenters = this.completeData.length
        this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, apiResponse.EncryptedResponse.data.count, true);
        this.initSearchAndPagination();
      }
    });
  }


}
