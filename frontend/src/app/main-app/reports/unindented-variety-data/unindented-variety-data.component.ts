import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'app-unindented-variety-data',
  templateUrl: './unindented-variety-data.component.html',
  styleUrls: ['./unindented-variety-data.component.css']
})
export class UnindentedVarietyDataComponent implements OnInit {

  @ViewChild(PaginationUiComponent)
  paginationUiComponent!: PaginationUiComponent;

  ngForm!: FormGroup;

  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  submitted = false;
  isSearchClicked = false;
  cropSerialMap = new Map<string, number>();
  yearData: any[] = [];
  seasonData: any[] = [];
  cropTypeData: any[] = [];
  cropGroupData: any[] = [];

  tableData: any[] = [];
  allTableData: any[] = [];

  cropNameOptions: any[] = [];
  notificationYearOptions: any[] = [];

  totalUnindentedVarieties = 0;
  selectCrop: any;
  crop_name_data: any;
  selectCrop_group: string;
  crop_text_check: string;
  croupGroup: any;
  selectCrop_crop_code: any;
  isCropGroupDisabled = true;
  enableMergedView = true;

  formSubmitted = false;

  validationErrors = {
    year_of_indent: 'Year is required',
    season: 'Season is required',
    // crop_type: 'Crop Type is required',
    // crop_group: 'Crop Group is required'
  };
  cropNameSecond: any;
  cropName: any;

  constructor(
    private fb: FormBuilder,
    private productioncenter: ProductioncenterService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getYearData();
    this.getSeasonData();
    this.getCropTypeData();
    this.bindCropGroupFilter();
  }

  createForm(): void {
    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_type: [''],
      crop_group: [''],
      crop_text: [],
      search_keyword: [''],
      from_notification_year: [''],
      to_notification_year: [''],
      crop_name: ['']
    });

    this.ngForm.controls['search_keyword'].valueChanges.subscribe(() => {
      this.applySecondaryFilters();
    });

    this.ngForm.controls['from_notification_year'].valueChanges.subscribe(() => {
      this.applySecondaryFilters();
    });

    this.ngForm.controls['to_notification_year'].valueChanges.subscribe(() => {
      this.applySecondaryFilters();
    });

    this.ngForm.controls['crop_name'].valueChanges.subscribe(() => {
      this.applySecondaryFilters();
    });
    // this.ngForm.controls['crop_text'].valueChanges.subscribe(() => {
    //   this.applySecondaryFilters();
    // });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.cropName = this.cropNameSecond
        // console.log(" this.cropName", this.cropName);

        let response = this.cropName.filter(x => x.toLowerCase().includes(newValue.toLowerCase()))
        this.cropName = response
        this.applySecondaryFilters();
      }else {
      //  RESET LIST (IMPORTANT FIX)
        this.cropName = [...this.cropNameSecond];
      }
    });
  }

  getFilterData(filter_name: string, callback: (data: any[]) => void): void {

    const route = 'get-unindented-filter-data';

    const params = {
      filter_name: filter_name
    };

    this.productioncenter
      .postRequestCreator(route, params, null)
      .subscribe((response: any) => {

        if (
          response &&
          response.EncryptedResponse &&
          response.EncryptedResponse.status_code === 200
        ) {
          callback(response.EncryptedResponse.data || []);
        }
      });
  }

  getYearData(): void {
    this.getFilterData('year_of_indent', (data) => {
      this.yearData = data;
    });
  }

  getSeasonData(): void {
    this.getFilterData('season', (data) => {
      this.seasonData = data;
    });
  }

  getCropTypeData(): void {
    this.getFilterData('crop_type', (data) => {
      this.cropTypeData = data;
    });
  }

  loadCropGroupData(): void {

    const year_of_indent =
      this.ngForm.controls['year_of_indent'].value;

    const season =
      this.ngForm.controls['season'].value;

    const crop_type =
      this.ngForm.controls['crop_type'].value;

    // reset dropdown

    this.cropGroupData = [];

    this.ngForm.controls['crop_group'].setValue('');

    this.isCropGroupDisabled = true;

    // do not call API until all filters selected

    if (
      !year_of_indent ||
      !season ||
      !crop_type
    ) {
      return;
    }

    const route = 'get-unindented-filter-data';

    const params = {

      filter_name: 'crop_group',

      year_of_indent: year_of_indent,

      season: season,

      crop_type: crop_type
    };

    this.productioncenter
      .postRequestCreator(route, params, null)
      .subscribe((response: any) => {

        if (
          response &&
          response.EncryptedResponse &&
          response.EncryptedResponse.status_code === 200
        ) {

          this.cropGroupData =
            response.EncryptedResponse.data || [];

          this.isCropGroupDisabled = false;
        }
      });
  }

  clearForm(): void {

    this.submitted = false;

    this.isSearchClicked = false;

    this.tableData = [];

    this.allTableData = [];

    this.cropNameOptions = [];

    this.notificationYearOptions = [];

    this.cropGroupData = [];

    this.totalUnindentedVarieties = 0;

    this.isCropGroupDisabled = true;

    this.ngForm.reset();

    this.ngForm.patchValue({

      year_of_indent: '',

      season: '',

      crop_type: '',

      crop_group: '',

      search_keyword: '',

      from_notification_year: '',

      to_notification_year: '',

      crop_name: '',
      crop_text: ''
    });
  }

  bindCropGroupFilter(): void {

    this.ngForm.controls['year_of_indent']
      .valueChanges
      .subscribe(() => {
      this.loadCropGroupData();
      this.selectCrop = "";
      this.ngForm.controls['crop_type'].setValue('')
      this.ngForm.controls['season'].setValue('')
      this.ngForm.patchValue({
        search_keyword: '',
        from_notification_year: '',
        to_notification_year: '',
        crop_name: '',
        crop_text: ''
      });
      });

    this.ngForm.controls['season']
      .valueChanges
      .subscribe(() => {
      this.loadCropGroupData();
      this.selectCrop = "";
      this.ngForm.controls['crop_type'].setValue('')
      this.ngForm.patchValue({
        search_keyword: '',
        from_notification_year: '',
        to_notification_year: '',
        crop_name: '',
        crop_text: ''
      });
      });

    this.ngForm.controls['crop_type']
      .valueChanges
      .subscribe(() => {

      this.loadCropGroupData();
      this.ngForm.patchValue({
        search_keyword: '',
        from_notification_year: '',
        to_notification_year: '',
        crop_name: '',
        crop_text: ''
      });
      });
  }
   cgClick() {
    document.getElementById('crop_group').click();
  }

  cropNameValue(item: any) {
    // console.log("item",item);
     //  IF ALL SELECTED
    if (item == 'ALL') {

    this.selectCrop = 'ALL';

    this.ngForm.controls['crop_text'].setValue('');
    this.ngForm.controls['crop_name'].setValue('');
    // this.tableData = [...this.allTableData];

    // this.filterPaginateSearch.itemList = this.tableData;

    return;
    }
    // this.selectCrop = item.crop_name;
    this.selectCrop = item;
    this.ngForm.controls["crop_text"].setValue('');
    // this.ngForm.controls['crop_code'].setValue(item.crop_code);
    // this.selectCrop_crop_code = item.crop_code;
    this.crop_name_data = item;
    // this.selectCrop_group = "";
     this.ngForm.controls['crop_name'].setValue(item);
    // this.crop_text_check = 'crop_group'
  }

  cropdatatext() {
    this.cropNameSecond;
  }
  searchData(): void {

    this.formSubmitted = true;
    this.selectCrop=''
    this.submitted = true;

    // RESET SECONDARY FILTERS

    this.ngForm.patchValue({

      search_keyword: '',

      from_notification_year: '',

      to_notification_year: '',

      crop_name: ''
    });

    if (this.ngForm.invalid) {

      Object.values(this.ngForm.controls).forEach(control => {
        control.markAsTouched();
      });

      return;
    }

    const route = 'get-unindented-report-list';

    const params = {
      year_of_indent: this.ngForm.controls['year_of_indent'].value,
      season: this.ngForm.controls['season'].value,
      crop_type: this.ngForm.controls['crop_type'].value,
      crop_group: this.ngForm.controls['crop_group'].value
    };

    this.productioncenter
      .postRequestCreator(route, params, null)
      .subscribe((response: any) => {

        if (
          response &&
          response.EncryptedResponse &&
          response.EncryptedResponse.status_code === 200
        ) {

          this.isSearchClicked = true;

          this.allTableData = response.EncryptedResponse.data || [];
          this.generateCropSerialNumber(this.allTableData);
          // this.tableData = [...this.allTableData];
          this.tableData = this.prepareTableData(this.allTableData);
          this.totalUnindentedVarieties =
            response.EncryptedResponse.totalUnindentedVarieties || 0;

          this.prepareSecondaryFilters();

          this.filterPaginateSearch.itemList = this.tableData;
          // this.filterPaginateSearch.itemListPageSize = 10;

          this.filterPaginateSearch.Init(
            this.tableData,
            this,
            'getPageData'
          );
          // this.initSearchAndPagination();
        }
      });
  }
  // generateCropSerialNumber(data) {
  // let count = 0;
  // this.cropSerialMap.clear();

  // data.forEach(item => {
  //   const key = item.crop_group + '_' + item.crop_name;

  //   if (!this.cropSerialMap.has(key)) {
  //     count++;
  //     this.cropSerialMap.set(key, count);
  //   }

  //   item.crop_sno = this.cropSerialMap.get(key);
  // });
  // }

  prepareTableData(data) {

  // SORT FIRST (VERY IMPORTANT)
  data.sort((a, b) => {
    return (
      (a.crop_group || '').localeCompare(b.crop_group || '') ||
      (a.crop_name || '').localeCompare(b.crop_name || '') ||
      (b.notification_year || 0) - (a.notification_year || 0)
    );
  });

  // ADD ROWSPAN FIELDS
  for (let i = 0; i < data.length; i++) {

    // Default values
    data[i].show_crop_group = true;
    data[i].rowspan_crop_group = 1;

    data[i].show_crop_name = true;
    data[i].rowspan_crop_name = 1;

    // ===== CROP GROUP =====
    if (i > 0 && data[i].crop_group === data[i - 1].crop_group) {
      data[i].show_crop_group = false;
    } else {
      let count = 1;
      for (let j = i + 1; j < data.length; j++) {
        if (data[j].crop_group === data[i].crop_group) {
          count++;
        } else break;
      }
      data[i].rowspan_crop_group = count;
    }

    // ===== CROP NAME =====
    if (
      i > 0 &&
      data[i].crop_group === data[i - 1].crop_group &&
      data[i].crop_name === data[i - 1].crop_name
    ) {
      data[i].show_crop_name = false;
    } else {
      let count = 1;
      for (let j = i + 1; j < data.length; j++) {
        if (
          data[j].crop_group === data[i].crop_group &&
          data[j].crop_name === data[i].crop_name
        ) {
          count++;
        } else break;
      }
      data[i].rowspan_crop_name = count;
    }
  }

  return data;
}
  generateCropSerialNumber(data) {
  let count = 0;
  let lastGroup = null;

  data.forEach(item => {
    if (item.crop_group !== lastGroup) {
      count++;                // 👉 increase only when group changes
      lastGroup = item.crop_group;
    }

    item.crop_sno = count;
  });
  }

  prepareSecondaryFilters(): void {

    // ================= CROP NAME =================

    const cropNames = this.allTableData
      .map(item => item.crop_name)
      .filter(item =>
        item !== null &&
        item !== undefined &&
        item !== '' &&
        item !== 'NA'
      );

    this.cropNameOptions =
      [...new Set(cropNames)];
    this.cropName  =
      [...new Set(cropNames)];
    this.cropNameSecond  =
      [...new Set(cropNames)];
    // ================= NOTIFICATION YEAR =================

    const notificationYears = this.allTableData
      .map(item => item.notification_year)
      .filter(item =>
        item !== null &&
        item !== undefined &&
        item !== '' &&
        item !== 'NA'
      );

    this.notificationYearOptions =
      [...new Set(notificationYears)]
        .sort((a: any, b: any) => b - a);
  }

  applySecondaryFilters(): void {

    let filteredData = [...this.allTableData];

    const keyword = this.ngForm.controls['search_keyword'].value;
    const fromYear = this.ngForm.controls['from_notification_year'].value;
    const toYear = this.ngForm.controls['to_notification_year'].value;
     const cropName = this.ngForm.controls['crop_name'].value;
    // const cropName = this.ngForm.controls['crop_text'].value;

    if (keyword) {

      const lowerKeyword = keyword.toLowerCase();

      filteredData = filteredData.filter(item =>
        (
          item.crop_group?.toLowerCase().includes(lowerKeyword) ||
          item.crop_name?.toLowerCase().includes(lowerKeyword) ||
          item.variety_name?.toLowerCase().includes(lowerKeyword)
        )
      );
    }

    if (fromYear) {
      filteredData = filteredData.filter(
        item => Number(item.notification_year) >= Number(fromYear)
      );
    }

    if (toYear) {
      filteredData = filteredData.filter(
        item => Number(item.notification_year) <= Number(toYear)
      );
    }

    if (cropName) {
      filteredData = filteredData.filter(
        item => item.crop_name === cropName
      );
    }

    // this.tableData = filteredData;
    this.tableData = this.prepareTableData(filteredData);

    this.filterPaginateSearch.itemListCurrentPage = 1;

    this.filterPaginateSearch.itemList = this.tableData;

    this.filterPaginateSearch.Init(
      this.tableData,
      this,
      'getPageData'
    );

    this.initSearchAndPagination();
  }

  // =====================================================
// TABLE CELL MERGING HELPERS
// =====================================================

  shouldShowMergedCel(
    index: number,
    field: string,
    parentFields: string[] = []
  ): boolean {

    // Unmerged mode

    if (!this.enableMergedView) {
      return true;
    }

    // First row always visible

    if (index === 0) {
      return true;
    }

    const currentRow =
      this.filterPaginateSearch.itemList[index];

    const previousRow =
      this.filterPaginateSearch.itemList[index - 1];

    // Parent hierarchy validation

    for (const parentField of parentFields) {

      if (
        currentRow[parentField] !==
        previousRow[parentField]
      ) {

        return true;
      }
    }

    // Current field validation

    return (
      currentRow[field] !==
      previousRow[field]
    );
  }
   shouldShowMergedCell(index: number, field: string, parentFields: string[] = []): boolean {

  if (!this.enableMergedView) return true;
  if (index === 0) return true;

  const currentRow = this.tableData[index];
  const previousRow = this.tableData[index - 1];

  if (!currentRow || !previousRow) return true;

  // parent check
  for (const parentField of parentFields) {
    if ((currentRow[parentField] || '') !== (previousRow[parentField] || '')) {
      return true;
    }
  }

  // field check
  return (currentRow[field] || '') !== (previousRow[field] || '');
}
  getMergedRowSpan(
    index: number,
    field: string,
    parentFields: string[] = []
  ): number {

    // Unmerged mode

    if (!this.enableMergedView) {
      return 1;
    }

    const currentData =
      this.tableData;

    const currentRow =
      currentData[index];

    let rowSpan = 1;

    for (
      let i = index + 1;
      i < currentData.length;
      i++
    ) {

      const nextRow =
        currentData[i];

      let shouldMerge = true;

      // Parent hierarchy check

      for (const parentField of parentFields) {

        // if (nextRow[parentField] !== currentRow[parentField] ) {
        //   shouldMerge = false;
        //   break;
        // }
        if ( shouldMerge && (nextRow[field] || '') === (currentRow[field] || '') ) {
          shouldMerge = false;
          break;
        }
      }

      // Current field check

      if (
        shouldMerge &&
        nextRow[field] === currentRow[field]
      ) {

        rowSpan++;

      } else {

        break;
      }
    }

    return rowSpan;
  }

  getPageData(): void {

    this.filterPaginateSearch.itemList = this.tableData;

    this.filterPaginateSearch.Init(
      this.tableData,
      this,
      'getPageData'
    );

    this.initSearchAndPagination();
  }

  initSearchAndPagination(): void {

    if (this.paginationUiComponent === undefined) {

      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);

      return;
    }

    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }

  exportExcel(): void {

    if (!this.tableData || this.tableData.length === 0) {
      return;
    }

    // =====================================================
    // FILTER VALUES
    // =====================================================

    const year =
      this.ngForm.controls['year_of_indent'].value || 'NA';

    const seasonValue =
      this.ngForm.controls['season'].value;

    const cropTypeValue =
      this.ngForm.controls['crop_type'].value;

    const cropType =
      cropTypeValue
        ? cropTypeValue.charAt(0).toUpperCase() +
        cropTypeValue.slice(1)
        : 'NA';

    const season =
      seasonValue === 'K'
        ? 'Kharif'
        : seasonValue === 'R'
          ? 'Rabi'
          : 'NA';

    // =====================================================
    // EXCEL DATA
    // =====================================================

    const excelData = [

      [
        `Year : ${year}`,
        `Season : ${season}`,
        `Crop Type : ${cropType}`,
        '',
        ''
      ],

      [
        'S.No.',
        'Crop Group',
        'Crop Name',
        'Variety Name',
        'Notification Year'
      ],

      ...this.tableData.map(
        (item: any, index: number) => ([
          // index + 1,
          item.crop_sno ,
          item.crop_group || 'NA',
          item.crop_name || 'NA',
          item.variety_name || 'NA',
          item.notification_year || 'NA'
        ])
      )
    ];

    // =====================================================
    // CREATE WORKSHEET
    // =====================================================

    const worksheet: XLSX.WorkSheet =
      XLSX.utils.aoa_to_sheet(excelData);

    // =====================================================
    // MERGES
    // =====================================================

    worksheet['!merges'] = [];

    // =====================================================
    // HEADER MERGE
    // =====================================================

    worksheet['!merges'].push({

      s: {
        r: 0,
        c: 2
      },

      e: {
        r: 0,
        c: 4
      }
    });

    // =====================================================
    // HIERARCHICAL MERGING
    // =====================================================

    if (this.enableMergedView) {

      // ============================================
      // S.NO + CROP GROUP MERGE
      // ============================================

      this.tableData.forEach((item, index) => {

        const excelRow = index + 2;

        // S.NO
        if (item.show_crop_group && item.rowspan_crop_group > 1) {

          worksheet['!merges'].push({
            s: { r: excelRow, c: 0 },
            e: { r: excelRow + item.rowspan_crop_group - 1, c: 0 }
          });
        }

        // Crop Group
        if (item.show_crop_group && item.rowspan_crop_group > 1) {

          worksheet['!merges'].push({
            s: { r: excelRow, c: 1 },
            e: { r: excelRow + item.rowspan_crop_group - 1, c: 1 }
          });
        }

        // Crop Name
        if (item.show_crop_name && item.rowspan_crop_name > 1) {

          worksheet['!merges'].push({
            s: { r: excelRow, c: 2 },
            e: { r: excelRow + item.rowspan_crop_name - 1, c: 2 }
          });
        }
      });
    }

    // =====================================================
    // COLUMN WIDTH
    // =====================================================

    worksheet['!cols'] = [

      { wch: 10 },

      { wch: 30 },

      { wch: 35 },

      { wch: 50 },

      { wch: 20 }
    ];

    // =====================================================
    // STYLES
    // =====================================================

    const headerStyle = {

      fill: {
        fgColor: { rgb: 'D9E1F2' }
      },

      font: {
        bold: true,
        color: { rgb: '000000' }
      },

      alignment: {
        horizontal: 'center',
        vertical: 'center',
        wrapText: true
      },

      border: {

        top: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        bottom: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        left: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        right: {
          style: 'thin',
          color: { rgb: '000000' }
        }
      }
    };

    const bodyStyle = {

      alignment: {
        horizontal: 'left',
        vertical: 'center',
        wrapText: true
      },

      border: {

        top: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        bottom: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        left: {
          style: 'thin',
          color: { rgb: '000000' }
        },

        right: {
          style: 'thin',
          color: { rgb: '000000' }
        }
      }
    };

    // =====================================================
    // APPLY STYLES
    // =====================================================

    const range =
      XLSX.utils.decode_range(
        worksheet['!ref'] || ''
      );

    for (
      let row = range.s.r;
      row <= range.e.r;
      row++
    ) {

      for (
        let col = range.s.c;
        col <= range.e.c;
        col++
      ) {

        const cellAddress =
          XLSX.utils.encode_cell({
            r: row,
            c: col
          });

        if (!worksheet[cellAddress]) {
          continue;
        }

        // Header Rows

        if (row === 0 || row === 1) {

          worksheet[cellAddress].s =
            headerStyle;

        } else {

          worksheet[cellAddress].s =
            bodyStyle;
        }
      }
    }

    // =====================================================
    // ROW HEIGHT
    // =====================================================

    worksheet['!rows'] = [

      { hpt: 25 },

      { hpt: 25 }
    ];

    // =====================================================
    // WORKBOOK
    // =====================================================

    const workbook: XLSX.WorkBook = {

      Sheets: {
        'Seed Report': worksheet
      },

      SheetNames: ['Seed Report']
    };

    // =====================================================
    // DOWNLOAD
    // =====================================================

    XLSX.writeFile(
      workbook,
      'unindented-variety-data.xlsx'
    );
  }

  shouldShowError(controlName: string): boolean {

    const control = this.ngForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      (
        control.dirty ||
        control.touched ||
        this.formSubmitted
      )
    );
  }
}
