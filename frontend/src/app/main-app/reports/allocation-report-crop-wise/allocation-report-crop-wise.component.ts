import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-allocation-report-crop-wise',
  templateUrl: './allocation-report-crop-wise.component.html',
  styleUrls: ['./allocation-report-crop-wise.component.css']
})
export class AllocationReportCropWiseComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;

  ngForm!: FormGroup

  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  allData: any;
  is_update: boolean = false;
  dropdownSettings: IDropdownSettings = {};
  states: string[] = []; // dynamic state columns
  year: number = 2025;  // ya jo bhi tum pass kar rahe ho
  stateNameMap: any = {};
  data = [
    {
      "variety_name": "DBW 296 (Karan Aishwaraya)",
      "variety_code": "A010417318",
      "states_data": [
        {
          "state_short_name": "MH",
          "state_name": 'Maharashtra',
          "indenter_name": "DURVA SEEDS PVT.LTD.AURANGABAD",
          "indent_qty": 200,
          "total_allocated": 250,
          "allocated_data": [
            {
              "bspc_name": "NSC GOVINDPURA BHOPAL",
              "allocated": 200,
              "surplus": "",
              "deficit": ""
            },
            {
              "bspc_name": "NSC, GOVINDPURA, BHOPAL",
              "allocated": 50,
              "surplus": 50,
              "deficit": ""
            }
          ]
        },
        {
          "state_short_name": "MH",
          "state_name": 'Maharashtra',
          "indenter_name": "HARIVITTHAL KRUSHIMITRA PRODUCER COMPANY LIMITED",
          "indent_qty": 50,
          "total_allocated": 250,
          "allocated_data": [
            {
              "bspc_name": "NSC GOVINDPURA BHOPAL",
              "allocated": 200,
              "surplus": 150,
              "deficit": ""
            },
            {
              "bspc_name": "NSC, GOVINDPURA, BHOPAL",
              "allocated": 50,
              "surplus": 200,
              "deficit": ""
            }
          ]
        },
        {
          "state_short_name": "AP",
          "state_name": 'Andhra Pradesh',
          "indenter_name": "DURVA SEEDS PVT.LTD.AURANGABAD",
          "indent_qty": 100,
          "total_allocated": 200,
          "allocated_data": [
            {
              "bspc_name": "AP NSC GOVINDPURA BHOPAL",
              "allocated": 50,
              "surplus": "",
              "deficit": ""
            },
            {
              "bspc_name": "AP NSC, GOVINDPURA, BHOPAL",
              "allocated": 50,
              "surplus": 50,
              "deficit": ""
            }
          ]
        },
        {
          "state_short_name": "HP",
          "state_name": 'Himanchal Pradesh',
          "indenter_name": "HP DURVA SEEDS PVT.LTD.AURANGABAD",
          "indent_qty": 90,
          "total_allocated": 90,
          "allocated_data": [
            {
              "bspc_name": "HP NSC GOVINDPURA BHOPAL",
              "allocated": 20,
              "surplus": "",
              "deficit": ""
            },
            {
              "bspc_name": "HP NSC, GOVINDPURA, BHOPAL",
              "allocated": 20,
              "surplus": 10,
              "deficit": 20
            }
          ]
        },
      ]
    },
    {
      "variety_name": "KARAN VARUNA (DBW 372)",
      "variety_code": "A010417963",
      "states_data": [
        {
          "state_short_name": "MH",
          "state_name": 'Maharastra',
          "indenter_name": "DURVA SEEDS PVT.LTD.AURANGABAD",
          "indent_qty": 500,
          "total_allocated": 669,
          "allocated_data": [
            {
              "bspc_name": "NSC GOVINDPURA BHOPAL",
              "allocated": 440,
              "surplus": "",
              "deficit": 60
            },
            {
              "bspc_name": "NSC, GOVINDPURA, BHOPAL",
              "allocated": 229,
              "surplus": 169,
              "deficit": ""
            }
          ]
        },
        {
          "state_short_name": "MH",
          "state_name": 'Maharashtra',
          "indenter_name": "HARIVITTHAL KRUSHIMITRA PRODUCER COMPANY LIMITED",
          "indent_qty": 250,
          "total_allocated": 669,
          "allocated_data": [
            {
              "bspc_name": "NSC GOVINDPURA BHOPAL",
              "allocated": 440,
              "surplus": 190,
              "deficit": ""
            },
            {
              "bspc_name": "NSC, GOVINDPURA, BHOPAL",
              "allocated": 229,
              "surplus": 419,
              "deficit": ""
            }
          ]
        }
      ]
    }
  ]
  stateFullNameMap: any = {
    AP: 'Andhra Pradesh',
    AR: 'Arunachal Pradesh',
    AS: 'Assam',
    BR: 'Bihar',
    CG: 'Chhattisgarh',
    GA: 'Goa',
    GJ: 'Gujarat',
    HR: 'Haryana',
    HP: 'Himachal Pradesh',
    JH: 'Jharkhand',
    KA: 'Karnataka',
    KL: 'Kerala',
    MP: 'Madhya Pradesh',
    MH: 'Maharashtra',
    MN: 'Manipur',
    ML: 'Meghalaya',
    MZ: 'Mizoram',
    NL: 'Nagaland',
    OD: 'Odisha',
    PB: 'Punjab',
    RJ: 'Rajasthan',
    SK: 'Sikkim',
    TN: 'Tamil Nadu',
    TS: 'Telangana',
    TR: 'Tripura',
    UK: 'Uttarakhand',
    UP: 'Uttar Pradesh',
    WB: 'West Bengal',

    // UTs
    AN: 'Andaman and Nicobar Islands',
    CH: 'Chandigarh',
    DN: 'Dadra and Nagar Haveli and Daman and Diu',
    DL: 'Delhi',
    JK: 'Jammu and Kashmir',
    LA: 'Ladakh',
    LD: 'Lakshadweep',
    PY: 'Puducherry'
  };

  varietyList = [];
  cropData: any;
  varietyData: any[] = [];
  allDirectIndentsData: any[] = [];
  submitted = false;
  dataId: any;
  authUserId: any;
  selectCrop: any;
  croplistSecond: any[];
  selectVariety: any;
  varietyListSecond: any[];
  bspProformaData: any[] = [];
  yearData: any[];
  seasonData: any[];
  districtData: { district_name: string, district_code: string }[] = [];
  stateData: any[] = [];
  isSearchClicked = false;
  isBsp3dataReceived: boolean = false;
  selectedVarieties: any[] = [];
  isReportDownload = false;
  allInspected = false;
  varietyOptions = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    // Add more options as needed
  ];
  responseData = [];
  isReportDownloadSecond: boolean;
  count = 0;
  encryptedData: string;
  user_id: any;
  isRemonitorData = false;
  productionType: string;
  isDisableNormalReallocate: boolean;
  isDisableDelay: boolean;
  isDisableNormal: boolean;
  report_type: any;
  selectedCropName: any;
  selectedSeasonName: any;
  selectedYearRange: any;
  showExportOptions: boolean = false;
  originalData: any;
  searchText: string = '';
  constructor(private service: SeedServiceService, private productioncenter: ProductioncenterService, private fb: FormBuilder) {
    this.createForm();
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const datas = JSON.parse(BHTCurrentUser);
    this.user_id = datas.id;

  }
  createForm() {
    this.ngForm = this.fb.group({
      year: ['', [Validators.required]],
      season: ['', [Validators.required]],
      crop: ['', [Validators.required]],
      variety: [''],
      variety_text: [''],
      crop_text: [''],
      global_search: ['']
    });

    this.ngForm.controls['year'].valueChanges.subscribe(newvalue => {
      this.ngForm.controls['crop'].reset('');
      this.ngForm.controls['season'].reset('');
      this.ngForm.controls['variety'].reset('');
      this.selectCrop = '';
      if (newvalue) {
        this.ngForm.controls['season'].enable();
        this.getSeasonData();
      }
    });

    this.ngForm.controls['season'].valueChanges.subscribe(newvalue => {
      if (newvalue) {
        this.ngForm.controls['crop'].reset('');
        this.selectCrop = '';
        this.ngForm.controls['crop'].enable();
        this.getCropData(null);
      }
    });

    this.ngForm.controls['crop'].valueChanges.subscribe(newvalue => {
      this.selectVariety = '';
      if (newvalue) {
        this.ngForm.controls['variety'].enable();
        // this.getVarietyData();
      }
    });

    this.ngForm.controls['variety'].valueChanges.subscribe(newvalue => {
      if (newvalue) {
        this.getPageData();
      }
    });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(item => {
      // console.log('Current input:', item); // Log current input

      if (item) {
        // console.log('Filtering with:', item); // Log filter trigger

        this.cropData = this.croplistSecond.filter(x => {
          // Ensure m_crop and crop_name exist before accessing them
          const cropName = x && x.crop_name ? x.crop_name.toLowerCase().trim() : '';
          const includes = cropName.includes(item.toLowerCase().trim()); // Check for inclusion
          // console.log(`Checking "${cropName}" against "${item.toLowerCase().trim()}": ${includes}`); // Log check results
          return includes; // Return true if it matches
        });

        // console.log('Filtered Crop Data:', this.cropData); // Log the filtered result
      } else {
        this.getCropData(this.ngForm.controls['season'].value); // Fetch crop data if input is empty
      }
    });
  }

  ngOnInit() {
    this.loadData();
    this.dropdownSettings = {
      idField: 'variety_code',
      textField: 'variety_name',
      // enableCheckAll: false,
      allowSearchFilter: true,
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      enableCheckAll: true,
    };
    this.ngForm.controls['season'].disable();
    // this.getPageData();
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.authUserId = data.id;
    this.getYearData();
    this.service.bsp3rdReportData = [];
    let datas = this.service.bsp3rdReportData2;
    // console.log(datas, 'datasdatas')
  }

  loadData() {
    //  API se data assign karo
    // this.data = response.data;
    this.buildStateMap(this.data);
    this.states = this.getAllStates(this.data);
  }

  getStateFullName(state: string) {
    return this.stateNameMap[state] || state;
  }
  //  ALL STATES (dynamic columns)
  //  STATES (dynamic columns)
  getAllStates(data: any[]) {
    const set = new Set<string>();

    data.forEach(v =>
      v.states_data.forEach((s: any) =>
        set.add(s.state_short_name)
      )
    );

    return Array.from(set);
  }

  // INDENT (I row)
  getIndent(v: any, state: string) {
    const s = v.states_data.find(
      (x: any) => x.state_short_name === state
    );
    return s ? s.indent_qty : '';
  }

  // 🔹 TOTAL (only I row)
  getTotal(v: any) {
    let total = 0;

    const seenStates = new Set();

    v.states_data.forEach((s: any) => {
      if (!seenStates.has(s.state_short_name)) {
        total += Number(s.indent_qty || 0);
        seenStates.add(s.state_short_name);
      }
    });

    return total;
  }

  //  BSPC ROWS (NO MIXING, NO DUPLICATE)
  getAllocationRowsOld(v: any) {
    const rows: any[] = [];
    const seen = new Set();

    v.states_data.forEach((state: any) => {

      state.allocated_data.forEach((b: any) => {

        // 🔥 UNIQUE KEY (important)
        const key =
          v.variety_code +
          "_" +
          state.state_short_name +
          "_" +
          b.bspc_name +
          "_" +
          b.allocated;

        if (seen.has(key)) return;   // ❌ skip duplicate
        seen.add(key);

        let row: any = {};

        this.states.forEach(st => row[st] = '');

        row[state.state_short_name] = Number(b.allocated || 0);

        row.bspc_name = b.bspc_name;
        row.surplus = b.surplus;
        row.deficit = b.deficit;

        rows.push(row);
      });

    });

    return rows;
  }
  // ================= BSPC ROWS =================
  // SAME BSPC => SAME ROW
  // STATE VALUES => SUM
  // NO DUPLICATE

  getAllocationRows(v: any) {

    const bspcMap: any = {};

    if (
      !v ||
      !v.states_data ||
      !Array.isArray(v.states_data)
    ) {
      return [];
    }

    v.states_data.forEach((state: any) => {

      if (
        !state ||
        !state.allocated_data ||
        !Array.isArray(state.allocated_data)
      ) {
        return;
      }

      const stateName =
        state.state_short_name;

      state.allocated_data.forEach((b: any) => {

        const bspcName =
          b?.bspc_name || 'NA';

        // CREATE ROW
        if (!bspcMap[bspcName]) {

          let row: any = {};

          this.states.forEach(st => {
            row[st] = '';
          });

          row.bspc_name = bspcName;

          row.surplus = 0;

          row.deficit = 0;

          bspcMap[bspcName] = row;

        }

        // STATE SUM
        const oldValue =
          Number(
            bspcMap[bspcName][stateName] || 0
          );

        const newValue =
          Number(
            b?.allocated || 0
          );

        bspcMap[bspcName][stateName] =
          oldValue + newValue;

        // SURPLUS
        bspcMap[bspcName].surplus =

          Number(
            bspcMap[bspcName].surplus || 0
          ) +

          Number(
            b?.surplus || 0
          );

        // DEFICIT
        bspcMap[bspcName].deficit =

          Number(
            bspcMap[bspcName].deficit || 0
          ) +

          Number(
            b?.deficit || 0
          );

      });

    });

    // ✅ IMPORTANT FIX
    return Object.values(bspcMap) as any[];

  }
  // PRODUCTION (per BSPC row)
  getRowProduction(row: any) {
    let total = 0;

    this.states.forEach(state => {
      total += Number(row[state] || 0);
    });

    return total;
  }

  // // TOTAL PRODUCTION OF PARTICULAR VARIETY
  // getVarietyTotalProduction(variety: any): number {

  //   let total = 0;

  //   variety.states_data.forEach((state: any) => {
  //     state.forEach(ele=>{
  //       ele.allocated_data.forEach(el=>{
  //        total += Number(el.allocated || 0);
  //       })
  //     })
  //   }); 
  //   console.log(total)
  //   return total;

  // }

  // TOTAL PRODUCTION OF PARTICULAR VARIETY

  getVarietyTotalProduction(variety: any): number {

    let total = 0;

    if (!variety?.states_data?.length) {
      return 0;
    }

    variety.states_data.forEach((state: any) => {

      if (!state?.allocated_data?.length) {
        return;
      }

      state.allocated_data.forEach((el: any) => {

        total += Number(el?.allocated || 0);

      });

    });
    // console.log('total======', total);
    return total;

  }

  getRowSpan(v: any) {
    return 1 + this.getAllocationRows(v).length;
  }

  buildStateMap(data: any[]) {
    data.forEach(v => {
      v.states_data.forEach((s: any) => {
        this.stateNameMap[s.state_short_name] = s.state_name;
      });
    });
  }


  toggleVarietySelection(item: any): void {
    const selectedVarieties = this.ngForm.get('selectedVarieties');
    const index = selectedVarieties.value.indexOf(item);

    if (index === -1) {
      selectedVarieties.patchValue([...selectedVarieties.value, item]);
    } else {
      selectedVarieties.value.splice(index, 1);
      selectedVarieties.patchValue([...selectedVarieties.value]);
    }
  }

  // Check if a variety is selected
  isVarietySelected(item: any): boolean {
    const selectedVarieties = this.ngForm.get('selectedVarieties');
    return selectedVarieties.value.includes(item);
  }

  // Method to handle closing the dropdown
  closeDropdown(): void {
    // Add any additional logic you need when the dropdown is closed
  }


  formatedDate(dateString: string): string {
    if (!dateString) return 'NA';
    const date = new Date(dateString);
    const year = date.getFullYear() % 100;
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const formattedMonth = month < 10 ? `0${month}` : `${month}`;
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    return `${formattedDay}/${formattedMonth}/${year}`;
  }

  crop(item: any) {
    this.selectCrop = item && item.crop_name ? item.crop_name : ''
    this.ngForm.controls['crop_text'].setValue('', { emitEvent: false })
    this.cropData = this.croplistSecond;
    this.ngForm.controls['crop'].setValue(item && item.crop_code ? item.crop_code : '')
  }


  searchData() {
    this.submitted = true;
    if (this.ngForm.invalid) {
      return;
    }
    this.isSearchClicked = true;
    this.getPageData()
  }

  vClick() {
    document.getElementById('variety').click();
  }

  cClick() {
    document.getElementById('crop').click();
  }

  getYearData() {
    const route = "get-availability-year-data";
    const param = {
      "user_id": this.authUserId,
      "form_type": 'report_3',
      production_type: this.productionType,
      "report_type": 'intake-report'

    }
    this.service.postRequestCreator(route, param, null).subscribe(data => {
      if (data.EncryptedResponse.status_code === 200) {
        this.yearData = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : [];
      }
    })
  }

  getSeasonData() {
    const route = "get-availability-season-data";
    const param = {

      "year": this.ngForm.controls['year'].value,
    }
    this.service.postRequestCreator(route, null, param).subscribe(data => {
      if (data.EncryptedResponse.status_code === 200) {
        this.seasonData = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : [];
        // ASC ORDER

        this.seasonData.sort((a: any, b: any) =>
          a.season_name.localeCompare(b.season_name)
        );
      }
    })
  }

  getCropData(newData) {
    const route = "get-availability-crop-data";
    const param = {
      "year": this.ngForm.controls['year'].value,
      "season": this.ngForm.controls['season'].value ? this.ngForm.controls['season'].value : newData ? newData : '',
    }
    this.service.postRequestCreator(route, null, param).subscribe(data => {

      if (data.EncryptedResponse.status_code === 200) {
        this.cropData = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : [];
        // console.log(' this.cropData =====', this.cropData);
        this.croplistSecond = [...this.cropData]; // Spread operator to ensure a new array
        // console.log('Crop List Second:', this.croplistSecond); // Log after assignment
      }

    });
  }

  getPageData(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
    const filters = {
      year: this.ngForm.controls['year'].value,
      season: this.ngForm.controls['season'].value,
      crop_code: this.ngForm.controls['crop'].value,
    };
    this.filterPaginateSearch.itemList = [];
    this.service.postRequestCreator("get-availability-report-data", null, filters)
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse.status_code === 200) {
          // this.originalData = apiResponse.EncryptedResponse.data || [];
          // this.allData = [...this.originalData];
          this.originalData = JSON.parse(JSON.stringify(apiResponse.EncryptedResponse.data || []));
          this.allData = JSON.parse(JSON.stringify(this.originalData));
          this.buildStateMap(this.allData);
          this.states = this.getAllStates(this.allData);
        }
        else if (apiResponse && apiResponse.EncryptedResponse.status_code === 201) {
          this.allData = [];
        }
      });
  }

  // Helper function to format date to DD/MM/YYYY
  formatDate(date: string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB'); // Format as DD/MM/YYYY
  }


  initSearchAndPagination() {
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }
    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }

  cropdatatext() {
    this.croplistSecond;
  }


  getFormattedSeason(season) {
    switch (season) {
      case 'R':
        return 'Rabi';
      case 'K':
        return 'Kharif';
      default:
        return '--';
    }
  }

  formatDateRange(fromDate: string, toDate: string): string {
    if (!fromDate || !toDate) {
      return 'NA';
    }
    const formattedFromDate = this.formatedDate(fromDate);
    const formattedToDate = this.formatedDate(toDate);
    return `${formattedFromDate} - ${formattedToDate}`;
  }
  capitalizeFirstLetter(value: string): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  }


  getquantityUnit(varietyCode: any) {
    if (varietyCode.slice(0, 1) == "A") {
      return "Qt";
    } else {
      return "Kg";
    }
  }

  getReturnData(item, obj) {
    if (obj) {
      if (item.is_active == 0) {
        return true
      }
    }
    else {
      if (item.is_active == 1) {
        return true
      }
    }

  }

  // working code export excel code
  exportToExcelBackup() {

    const wb = XLSX.utils.book_new();

    const ws_data: any[] = [];

    // ================= TITLE =================

    ws_data.push(['BSP4 Allocation Report']);

    ws_data.push([]);

    // ================= META =================

    const currentDate =
      new Date().toLocaleDateString('en-GB');

    ws_data.push(['Date', currentDate]);

    ws_data.push([
      'Year',
      this.yearData.find(
        y => y.year == this.ngForm.controls['year'].value
      )?.year_range || ''
    ]);

    ws_data.push([
      'Season',
      this.seasonData.find(
        s => s.season == this.ngForm.controls['season'].value
      )?.season_name || ''
    ]);

    ws_data.push([
      'Crop',
      this.selectCrop
    ]);

    ws_data.push([
      'Crop Code',
      this.ngForm.controls['crop'].value
    ]);

    ws_data.push([]);

    // ================= HEADER =================

    const header = [

      'Variety',

      // 'Variety Code',

      'Year',

      'Type',

      ...this.states,

      'Total Indent',

      'Total Production',

      'BSPC Name (Sources)',

      'Surplus',

      'Deficit'

    ];

    ws_data.push(header);

    // ================= DATA =================

    this.allData.forEach(v => {

      // ================= I ROW =================

      let indentRow: any[] = [];

      indentRow.push(

        v.variety_name || '',

        // v.variety_code || '',

        this.year || '',

        'I'

      );

      // ================= STATE VALUES =================

      this.states.forEach(state => {

        const val = this.getIndent(v, state);

        indentRow.push(
          val
            ? Number(val).toFixed(2)
            : ''
        );

      });

      // ================= TOTALS =================

      const totalIndent =
        Number(this.getTotal(v) || 0);

      const totalProduction =
        Number(this.getVarietyTotalProduction(v) || 0);

      const totalDeficit =
        totalIndent - totalProduction;

      indentRow.push(

        totalIndent.toFixed(2),

        totalProduction.toFixed(2),

        '',

        '',

        totalDeficit.toFixed(2)

      );

      ws_data.push(indentRow);

      // ================= A ROWS =================

      const rows =
        this.getAllocationRows(v);

      rows.forEach((r: any) => {

        let rowData: any[] = [];

        rowData.push('', '', '', 'A');

        // ================= STATE VALUES =================

        this.states.forEach(state => {

          const val = r[state];

          rowData.push(
            val
              ? Number(val).toFixed(2)
              : ''
          );

        });

        // ================= TOTALS =================

        const rowProduction =
          Number(this.getRowProduction(r) || 0);

        const rowDeficit =
          Number((r as any)?.deficit || 0);

        const rowSurplus =
          Number((r as any)?.surplus || 0);

        const bspcName =
          (r as any)?.bspc_name || '';

        // ================= PUSH =================

        rowData.push(

          '',

          rowProduction.toFixed(2),

          bspcName,

          rowSurplus
            ? rowSurplus.toFixed(2)
            : '',

          rowDeficit
            ? rowDeficit.toFixed(2)
            : ''

        );

        ws_data.push(rowData);

      });

    });

    // ================= SHEET =================

    const ws: XLSX.WorkSheet =
      XLSX.utils.aoa_to_sheet(ws_data);

    // ================= COLUMN WIDTH =================

    ws['!cols'] = header.map(() => ({
      wch: 22
    }));

    // ================= ROW HEIGHT =================

    ws['!rows'] = [];

    ws['!rows'][0] = {
      hpt: 32
    };

    // ================= MERGE TITLE =================

    ws['!merges'] = [

      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: header.length - 1 }
      }

    ];

    // ================= STYLING =================

    const range =
      XLSX.utils.decode_range(ws['!ref']);

    const headerRowIndex = 8;

    for (let R = range.s.r; R <= range.e.r; ++R) {

      for (let C = range.s.c; C <= range.e.c; ++C) {

        const cellAddress =
          XLSX.utils.encode_cell({
            r: R,
            c: C
          });

        if (!ws[cellAddress]) continue;

        if (!ws[cellAddress].s) {
          ws[cellAddress].s = {};
        }

        // =====================================================
        // TITLE
        // =====================================================

        if (R === 0) {

          ws[cellAddress].s = {

            fill: {
              fgColor: { rgb: "A9441A" }
            },

            font: {
              bold: true,
              color: { rgb: "FFFFFF" },
              sz: 16
            },

            alignment: {
              horizontal: "center",
              vertical: "center"
            },

            border: {

              top: {
                style: "thin",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "thin",
                color: { rgb: "000000" }
              },

              left: {
                style: "thin",
                color: { rgb: "000000" }
              },

              right: {
                style: "thin",
                color: { rgb: "000000" }
              }

            }

          };

        }

        // =====================================================
        // META ROWS
        // =====================================================

        else if (
          R >= 2 &&
          R <= 6
        ) {

          ws[cellAddress].s = {

            fill: {
              fgColor: { rgb: "FCE4D6" }
            },

            font: {
              bold: true,
              color: { rgb: "000000" },
              sz: 11
            },

            alignment: {
              horizontal: "center",
              vertical: "center"
            },

            border: {

              top: {
                style: "thin",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "thin",
                color: { rgb: "000000" }
              },

              left: {
                style: "thin",
                color: { rgb: "000000" }
              },

              right: {
                style: "thin",
                color: { rgb: "000000" }
              }

            }

          };

        }

        // =====================================================
        // HEADER
        // =====================================================

        else if (R === headerRowIndex) {

          ws[cellAddress].s = {

            fill: {
              fgColor: { rgb: "A9441A" }
            },

            font: {
              bold: true,
              color: { rgb: "FFFFFF" },
              sz: 12
            },

            alignment: {
              horizontal: "center",
              vertical: "center"
            },

            border: {

              top: {
                style: "thin",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "thin",
                color: { rgb: "000000" }
              },

              left: {
                style: "thin",
                color: { rgb: "000000" }
              },

              right: {
                style: "thin",
                color: { rgb: "000000" }
              }

            }

          };

        }

        // =====================================================
        // NORMAL CELLS
        // =====================================================

        else {

          ws[cellAddress].s = {

            border: {

              top: {
                style: "thin",
                color: { rgb: "000000" }
              },

              bottom: {
                style: "thin",
                color: { rgb: "000000" }
              },

              left: {
                style: "thin",
                color: { rgb: "000000" }
              },

              right: {
                style: "thin",
                color: { rgb: "000000" }
              }

            },

            alignment: {
              horizontal: "center",
              vertical: "center"
            }

          };

          // ================= DEFICIT =================

          if (
            C === header.length - 1 &&
            ws[cellAddress]?.v !== undefined &&
            ws[cellAddress]?.v !== ''
          ) {

            // ================= I ROW =================

            if (
              ws_data[R] &&
              ws_data[R][3] === 'I'
            ) {

              ws[cellAddress].s = {

                ...ws[cellAddress].s,

                fill: {
                  fgColor: { rgb: "FFF3E0" }
                },

                font: {
                  color: { rgb: "FF8800" },
                  bold: true
                }

              };

            }

            // ================= A ROW =================

            if (
              ws_data[R] &&
              ws_data[R][3] === 'A'
            ) {

              ws[cellAddress].s = {

                ...ws[cellAddress].s,

                fill: {
                  fgColor: { rgb: "FFE5E5" }
                },

                font: {
                  color: { rgb: "FF0000" },
                  bold: true
                }

              };

            }

          }

          // ================= SURPLUS =================

          if (
            C === header.length - 2 &&
            ws[cellAddress]?.v !== undefined &&
            ws[cellAddress]?.v !== ''
          ) {

            ws[cellAddress].s = {

              ...ws[cellAddress].s,

              font: {
                color: { rgb: "008000" },
                bold: true
              }

            };

          }

        }

      }

    }

    // ================= APPEND SHEET =================

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      'BSP4 Allocation'
    );

    // ================= FILE =================

    const fileName =
      `BSP4_Allocation_${this.year}.xlsx`;

    const excelBuffer =
      XLSX.write(wb, {

        bookType: 'xlsx',

        type: 'array'

      });

    const blob =
      new Blob([excelBuffer], {

        type: 'application/octet-stream'

      });

    saveAs(blob, fileName);

  }
  
  exportToExcel() {
    const wb = XLSX.utils.book_new();
    const ws_data: any[] = [];

    // ================= 1. TITLE =================
    ws_data.push(['BSP4 Allocation Report']);
    ws_data.push([]); // Empty spacing

    // // ================= 2. META DETAILS =================
    // const currentDate = new Date().toLocaleDateString('en-GB');
    // ws_data.push(['Date', currentDate]);
    // ws_data.push([
    //   'Year',
    //   this.yearData.find(y => y.year == this.ngForm.controls['year'].value)?.year_range || ''
    // ]);
    // ws_data.push([
    //   'Season',
    //   this.seasonData.find(s => s.season == this.ngForm.controls['season'].value)?.season_name || ''
    // ]);
    // ws_data.push(['Crop', this.selectCrop || '']);
    // ws_data.push(['Crop Code', this.ngForm.controls['crop'].value || '']);
    // ws_data.push([]); // Empty spacing before header
    // ================= 2. META DETAILS =================
    const currentDate = new Date().toLocaleDateString('en-GB');
    ws_data.push(['Date', currentDate]);

    // Dropdown ki raw selected value ko variable me store kiya
    const selectedYear = this.ngForm.controls['year']?.value || '';

    ws_data.push([
      'Year',
      // Pehle find karne ki koshish karega, agar nahi mila toh direct dropdown ka text print karega
      this.yearData.find(y => y.year == selectedYear || y.year_range == selectedYear)?.year_range || selectedYear || ''
    ]);

    ws_data.push([
      'Season',
      this.seasonData.find(s => s.season == this.ngForm.controls['season']?.value)?.season_name || this.ngForm.controls['season']?.value || ''
    ]);

    ws_data.push(['Crop', this.selectCrop || '']);
    ws_data.push(['Crop Code', this.ngForm.controls['crop']?.value || '']);
    ws_data.push([]); // Empty spacing before header
    // ================= 3. HEADER DEFINITION =================
    const header = [
      'Variety',
      'Year',
      'Type',
      ...this.states,
      'Total Indent',
      'Total Production',
      'BSPC Name (Sources)',
      'Surplus',
      'Deficit'
    ];
    ws_data.push(header);

    const headerRowIndex = ws_data.length - 1; // standard dynamic index tracked
    const startDataRow = ws_data.length + 1;   // Excel rows range start (1-based index)

    // Dynamic arrays to track global totals
    const statesCount = this.states.length;
    let totalIndentSummarySums = new Array(statesCount).fill(0);
    let totalAllocationSummarySums = new Array(statesCount).fill(0);

    let grandTotalIndent = 0;
    let grandTotalProductionIndent = 0;
    let grandTotalProductionAlloc = 0;
    let grandTotalSurplus = 0;
    let grandTotalDeficit = 0;

    // ================= 4. DATA LOOP =================
    this.allData.forEach(v => {

      // --- I ROW (Indent Row) ---
      let indentRow: any[] = [];
      // FIXED: Exactly 3 tracking identifiers matching: Variety, Year, Type
      indentRow.push(v.variety_name || '', this.year || '', 'I');

      // State Values mapping for Indent row
      this.states.forEach((state, idx) => {
        const val = this.getIndent(v, state);
        const numVal = val ? Number(val) : 0;
        indentRow.push(val ? numVal : ''); // Pass as pure number for Excel formula compatibility
        totalIndentSummarySums[idx] += numVal;
      });

      const totalIndent = Number(this.getTotal(v) || 0);
      const totalProduction = Number(this.getVarietyTotalProduction(v) || 0);
      const totalDeficit = totalIndent - totalProduction;

      grandTotalIndent += totalIndent;
      grandTotalProductionIndent += totalProduction;
      if (totalDeficit > 0) grandTotalDeficit += totalDeficit;

      indentRow.push(
        totalIndent,
        totalProduction,
        '', // BSPC source cell empty for Indent Row
        '', // Surplus empty
        totalDeficit > 0 ? totalDeficit : 0
      );
      ws_data.push(indentRow);

      // --- A ROWS (Allocation Rows) ---
      const rows = this.getAllocationRows(v) || [];
      rows.forEach((r: any) => {
        let rowData: any[] = [];
        // FIXED ALIGNMENT: 3 values push to sync perfectly under 'Variety', 'Year', 'Type'
        rowData.push('', '', 'A');

        // State Values mapping for Allocation row
        this.states.forEach((state, idx) => {
          const val = r[state];
          const numVal = val ? Number(val) : 0;
          rowData.push(val ? numVal : '');
          totalAllocationSummarySums[idx] += numVal;
        });

        const rowProduction = Number(this.getRowProduction(r) || 0);
        const rowDeficit = Number(r?.deficit || 0);
        const rowSurplus = Number(r?.surplus || 0);
        const bspcName = r?.bspc_name || '';

        grandTotalProductionAlloc += rowProduction;
        grandTotalSurplus += rowSurplus;

        rowData.push(
          '', // Total Indent is empty for Allocation Rows
          rowProduction,
          bspcName,
          rowSurplus ? rowSurplus : 0,
          rowDeficit ? rowDeficit : 0
        );
        ws_data.push(rowData);
      });
    });

    // ================= 5. APPEND SUMMARY ROWS =================
    const totalIndentRowIndex = ws_data.length;
    let finalIndentRow: any[] = ['Total Indent', '', ''];

    // Push states totals
    this.states.forEach((_, idx) => {
      finalIndentRow.push(totalIndentSummarySums[idx]);
    });
    // Push final column metrics
    finalIndentRow.push(
      grandTotalIndent,
      grandTotalProductionIndent,
      '',
      '',
      grandTotalDeficit
    );
    ws_data.push(finalIndentRow);

    const totalAllocationRowIndex = ws_data.length;
    let finalAllocationRow: any[] = ['Total Allocation', '', ''];

    // Push states totals
    this.states.forEach((_, idx) => {
      finalAllocationRow.push(totalAllocationSummarySums[idx]);
    });
    // Push final column metrics
    finalAllocationRow.push(
      '',
      grandTotalProductionAlloc,
      '',
      grandTotalSurplus,
      ''
    );
    ws_data.push(finalAllocationRow);

    // ================= 6. SHEET GENERATION & STYLING =================
    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(ws_data);

    // Auto-fit or explicit column widths
    ws['!cols'] = header.map(() => ({ wch: 22 }));

    // Title Row Height
    ws['!rows'] = [];
    ws['!rows'][0] = { hpt: 32 };

    // Layout mergers fix
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: header.length - 1 } },
      { s: { r: totalIndentRowIndex, c: 0 }, e: { r: totalIndentRowIndex, c: 2 } },
      { s: { r: totalAllocationRowIndex, c: 0 }, e: { r: totalAllocationRowIndex, c: 2 } }
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');

    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellAddress]) continue;
        if (!ws[cellAddress].s) ws[cellAddress].s = {};

        // Global Border layout
        ws[cellAddress].s.border = {
          top: { style: "thin", color: { rgb: "D3D3D3" } },
          bottom: { style: "thin", color: { rgb: "D3D3D3" } },
          left: { style: "thin", color: { rgb: "D3D3D3" } },
          right: { style: "thin", color: { rgb: "D3D3D3" } }
        };
        ws[cellAddress].s.alignment = { horizontal: "center", vertical: "center" };

        // Formatting Numbers cleanly in Excel cells
        if (R > headerRowIndex && typeof ws[cellAddress].v === 'number') {
          ws[cellAddress].z = '#,##0.00';
        }

        // 1. Title Customization
        if (R === 0) {
          ws[cellAddress].s.fill = { fgColor: { rgb: "A9441A" } };
          ws[cellAddress].s.font = { bold: true, color: { rgb: "FFFFFF" }, sz: 15 };
        }
        // 2. Metadata Styling
        else if (R >= 2 && R <= 6) {
          ws[cellAddress].s.fill = { fgColor: { rgb: "FCE4D6" } };
          ws[cellAddress].s.font = { bold: true, color: { rgb: "333333" }, sz: 11 };
          if (C === 0) ws[cellAddress].s.alignment.horizontal = "left";
        }
        // 3. Main Header Customization
        else if (R === headerRowIndex) {
          ws[cellAddress].s.fill = { fgColor: { rgb: "A9441A" } };
          ws[cellAddress].s.font = { bold: true, color: { rgb: "FFFFFF" }, sz: 11 };
        }
        // 4. Total Indent Styling Row
        else if (R === totalIndentRowIndex) {
          ws[cellAddress].s.fill = { fgColor: { rgb: "F2F2F2" } };
          ws[cellAddress].s.font = { bold: true, color: { rgb: "000000" } };
        }
        // 5. Total Allocation Styling Row
        else if (R === totalAllocationRowIndex) {
          ws[cellAddress].s.fill = { fgColor: { rgb: "FFF9E6" } };
          ws[cellAddress].s.font = { bold: true, color: { rgb: "000000" } };
        }
        // 6. Dynamic Highlight Color Indicators
        else if (R > headerRowIndex) {
          // Check for 'I' Row vs 'A' Row specifics
          const rowType = ws_data[R]?.[2];

          if (rowType === 'I') {
            ws[cellAddress].s.fill = { fgColor: { rgb: "FFFFFF" } }; // Keep white or soft shade
          } else if (rowType === 'A') {
            ws[cellAddress].s.fill = { fgColor: { rgb: "FAFAFA" } }; // Light zebra shade
          }

          // Highlight Surplus (Green) / Deficit (Red) columns
          if (C === header.length - 2 && ws[cellAddress].v > 0) {
            ws[cellAddress].s.font = { color: { rgb: "008000" }, bold: true };
          }
          if (C === header.length - 1 && ws[cellAddress].v > 0) {
            ws[cellAddress].s.font = { color: { rgb: "FF0000" }, bold: true };
          }
        }
      }
    }

    // ================= 7. SAVE FILE =================
    XLSX.utils.book_append_sheet(wb, ws, 'BSP4 Allocation');
    const fileName = `BSP4_Allocation_${this.ngForm.controls['year'].value || 'Report'}.xlsx`;
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, fileName);
  }

  onSearchChange() {
    const keyword = this.ngForm.controls['global_search'].value?.toLowerCase().trim();
    if (!keyword) {
      this.allData = [...this.originalData];
      return;
    }

    const filtered = [];

    this.originalData.forEach(v => {

      const varietyMatch = (v.variety_name || '')
        .toLowerCase()
        .includes(keyword);

      let matchedStates = [];

      (v.states_data || []).forEach(s => {

        const filteredAlloc = (s.allocated_data || []).filter(a =>
          (a.bspc_name || '').toLowerCase().includes(keyword)
        );

        const indenterMatch = (s.indenter_name || '')
          .toLowerCase()
          .includes(keyword);

        if (filteredAlloc.length > 0 || indenterMatch) {
          matchedStates.push({
            ...s,
            allocated_data: filteredAlloc.length > 0
              ? filteredAlloc
              : s.allocated_data // 🔥 fallback
          });
        }

      });

      // 🔥 KEY FIX
      if (varietyMatch) {
        filtered.push(v); // पूरा data
      } else if (matchedStates.length > 0) {
        filtered.push({
          ...v,
          states_data: matchedStates
        });
      }

    });

    this.allData = [...filtered];
  }

  getGrandTotalIndent(state: string): number {

    let total = 0;

    this.allData.forEach(v => {

      v.states_data.forEach(s => {

        if (s.state_short_name === state) {

          total += Number(s.indent_qty || 0);

        }

      });

    });

    return total;

  }

  getGrandTotalProduction(state: string): number {

    let total = 0;

    this.allData.forEach(v => {

      v.states_data.forEach(s => {

        if (s.state_short_name === state) {

          total += Number(s.total_allocated || 0);

        }

      });

    });

    return total;

  }

  getOverallIndent(): number {

    let total = 0;

    this.states.forEach(state => {

      total += this.getGrandTotalIndent(state);

    });

    return total;

  }

  getOverallProduction(): number {

    let total = 0;

    this.states.forEach(state => {

      total += this.getGrandTotalProduction(state);

    });

    return total;

  }

  getOverallSurplus(): number {

    let total = 0;

    this.allData.forEach(v => {

      v.states_data.forEach(s => {

        s.allocated_data.forEach((a: any) => {

          total += Number(a.surplus || 0);

        });

      });

    });

    return total;

  }



  getOverallDeficit(): number {

    let total = 0;

    this.allData.forEach(v => {

      v.states_data.forEach(s => {

        s.allocated_data.forEach((a: any) => {

          total += Number(a.deficit || 0);

        });

      });

    });

    return total;

  }
}
