import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';


@Component({
  selector: 'app-cs-quality-seed-division',
  templateUrl: './cs-quality-seed-division.component.html',
  styleUrls: ['./cs-quality-seed-division.component.css']
})
export class CsQualitySeedDivisionComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  // scrollbar
  // top and bottom scrolling datat
  // @ViewChild('topScroll') topScroll!: ElementRef;
  @ViewChild('topScroll', { static: false }) topScroll!: ElementRef;
  @ViewChild('bottomScroll', { static: false }) bottomScroll!: ElementRef;
  @ViewChild('tableRef', { static: false }) tableRef!: ElementRef;
  @ViewChild('topInner', { static: false }) topInner!: ElementRef;

  ngAfterViewInit() {
    setTimeout(() => {
      this.initScrollSync();
    }, 300);
  }

  /* 🔥 MAIN FUNCTION */
  initScrollSync() {
    if (!this.topScroll || !this.bottomScroll || !this.tableRef || !this.topInner) {
      return;
    }

    const top = this.topScroll.nativeElement;
    const bottom = this.bottomScroll.nativeElement;
    const table = this.tableRef.nativeElement;

    // 🔥 WIDTH SYNC (IMPORTANT)
    const setWidth = () => {
      const width = table.scrollWidth;
      this.topInner.nativeElement.style.width = width + 'px';
    };

    setWidth();

    // 🔁 resize / dynamic column change fix
    window.addEventListener('resize', setWidth);

    let isSyncing = false;

    // 🔼 top → bottom
    top.addEventListener('scroll', () => {
      if (isSyncing) return;
      isSyncing = true;
      bottom.scrollLeft = top.scrollLeft;
      requestAnimationFrame(() => isSyncing = false);
    });

    // 🔽 bottom → top
    bottom.addEventListener('scroll', () => {
      if (isSyncing) return;
      isSyncing = true;
      top.scrollLeft = bottom.scrollLeft;
      requestAnimationFrame(() => isSyncing = false);
    });
  }

  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  ngForm!: FormGroup;
  fileName = 'CS Quality Seed Requirement & Availability.xlsx';
  //========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsState: IDropdownSettings = {};
  dropdownSettings: IDropdownSettings = {};
  inventoryYearData: any = [];
  seasonList: any = [];
  cropDropdownList: any = [];
  varietyData: any = [];
  enableTable: any = [];
  row: any = [];
  stateList: any = [];
  selectedColumns: any[];

  //========================================================== Global variable end ====================================================//

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
    private http: HttpClient
  ) {


    this.dropdownSettingsYear = {
      idField: 'id',
      textField: 'year_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeason = {
      idField: 'id',
      textField: 'season_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.dropdownSettingsState = {
      idField: 'id',
      textField: 'state_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };



    this.dropdownSettingsCropList = {
      idField: 'id',
      textField: 'crop_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      state_name: ['', Validators.required],
      crop_name: [''],
      columns: ['']
    });
  }

  columnOptions = [
    // { item_id: 'state_release', item_text: 'State of Release' },
    { item_id: 'notification_year', item_text: 'Notification Year' },
    { item_id: 'recommended_state', item_text: 'Recommended State' },
    { item_id: 'agro_region', item_text: 'Agro-Ecological Region' },
    { item_id: 'category', item_text: 'Category' },
    // { item_id: 'climate_resilience', item_text: 'Climate Resilience' },
    { item_id: 'yield', item_text: 'Yield Range' },
    { item_id: 'maturity', item_text: 'Maturity (Days)' },
    { item_id: 'insect_pest', item_text: 'Insect Resistance' },
    { item_id: 'disease', item_text: 'Disease Resistance' },
    // { item_id: 'gi_tagged', item_text: 'GI Tagged' },
    // { item_id: 'ip_protected', item_text: 'IP Protected' }
  ];

  ngOnInit(): void {
    this.getAllYear();
    // this.getAllSeason();
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year = this.ngForm.get('year_of_indent')?.value;
        this.getAllSeason(year);
      });

    this.ngForm.get('season')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year = this.ngForm.get('year_of_indent')?.value;

        this.getAllStateByYearSeason(year, season);
      });


    this.ngForm.get('state_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year = this.ngForm.get('year_of_indent')?.value;
        const state = this.ngForm.get('state_name')?.value;

        this.getAllCropBySeasonStateAndYear(season, year, state);
      });

    this.dropdownSettings = {
      singleSelection: false,            // multi select enable
      idField: 'item_id',               // object ka unique key
      textField: 'item_text',           // jo UI me dikhega
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      itemsShowLimit: 3,                // selected items ka display limit
      allowSearchFilter: true           // search box enable
    };
    this.ngForm.get('columns')?.valueChanges.subscribe((cols: any[]) => {
      this.selectedColumns = cols || [];
      // scroll
      setTimeout(() => {
        this.initScrollSync();   // 🔥 RE-INIT
      }, 200);
    });
  }


  getAllYear() {
    this.zsrmServiceService.getRequestCreator('get-all-cs-quality-seed-division-year').subscribe({
      next: (res => {
        this.inventoryYearData = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllSeason(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : []
    }
    this.ngForm.get('season')?.reset();
    this.ngForm.get('state_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-cs-quality-seed-division-season-by-year', null, payload).subscribe({
      next: (res => {
        this.seasonList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }



  getAllStateByYearSeason(year: any, season: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : [],
      season: season ? season.map(((item: any) => item.id)) : []
    }
    this.ngForm.get('state_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-cs-quality-seed-division-state-by-season-year', null, payload).subscribe({
      next: (res => {
        this.stateList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }


  getAllCropBySeasonStateAndYear(season: any, year: any, state: any) {
    const payload = {
      year: year ? year.map((item: any) => item.id) : [],
      season: season ? season.map((item: any) => item.id) : [],
      state: state ? state.map((item: any) => item.id) : []
    }
    this.ngForm.get('crop_name')?.reset();
    this.cropDropdownList = [];

    this.zsrmServiceService.postRequestCreator('get-cs-quality-seed-division-crop-by-season-state-and-year', null, payload).subscribe({
      next: (res => {
        this.cropDropdownList = res.data;
      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  getDataByYearSeasonStateAndCrop(season: any, year: any, state: any, crop: any) {
    const payload = {
      season: season ? season.map((item: any) => item.id) : [],
      year: year ? year.map((item: any) => item.id) : [],
      crop: crop ? crop.map((item: any) => item.id) : [],
      state: state ? state.map((item: any) => item.id) : []
    }

    this.zsrmServiceService.postRequestCreator('get-cs-quality-seed-division-by-year-season-state-crop', null, payload).subscribe({
      next: (res => {
        this.row = res;

        // scrollbar
        setTimeout(() => {
          this.initScrollSync(); // 👈 yaha call karo
        }, 300);
        //  this.row = this.mapData(res);
      }),
      error: (err => {
        console.log(err)
      })
    })



  }

  onSearch() {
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
      const season = this.ngForm.get('season')?.value;
      const year = this.ngForm.get('year_of_indent')?.value;
      const crop = this.ngForm.get('crop_name')?.value;
      const state = this.ngForm.get('state_name')?.value;
      this.getDataByYearSeasonStateAndCrop(season, year, state, crop);
    }
  }
  get isClearDisabled(): boolean {
    const { season, year_of_indent, crop_name } = this.ngForm.value;

    return !(
      this.hasValue(season) ||
      this.hasValue(year_of_indent) ||
      this.hasValue(crop_name)
    );
  }
  private hasValue(value: any): boolean {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  }




  clear() {
    this.ngForm.reset();
    const season = this.ngForm.get('season')?.value;
    const year = this.ngForm.get('year_of_indent')?.value;
    const crop = this.ngForm.get('crop_name')?.value;
    const state = this.ngForm.get('state_name')?.value;
    this.getDataByYearSeasonStateAndCrop(season, year, state, crop);
  }









  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  // isExcelDownload:Boolean=false;
  // exportexcel(): void {
  //   this.isExcelDownload=true;
  //   let element = document.getElementById('cs-download-excel-tables');
  //   const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

  //   const wb: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  //   XLSX.writeFile(wb, this.fileName);
  //   setTimeout(()=>{
  //     this.isExcelDownload=false;
  //   },2000)

  // }
  // isExcelDownload: boolean = false;

  exportexcel(): void {
    const element = document.getElementById('cs-download-excel-tables');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`CS Quality Seed Requirement & Availability | Date: ${dateStr} | Unit:Quintal`]],
      { origin: 'A1' }
    );
    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({
      s: { r: 0, c: 0 },
      e: { r: 0, c: 20 }
    });
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, this.fileName);
  }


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

  mapData(data: any[]) {
    return data.map(item => ({
      ...item,

      notification_year: item['m_crop_variety.notification_year'],

      recommended_state: item['m_crop_variety.m_variety_characteristic.state_id'],

      agro_region: item['m_crop_variety.m_variety_characteristic.eology'],

      category: item['m_crop_variety.m_variety_characteristic.category'] || '-',

      yield: this.getYieldRange(item),

      maturity: item['m_crop_variety.m_variety_characteristic.matuarity_type_id'],

      insect_pest: item['m_crop_variety.m_variety_characteristic.pest'] || '-',

      disease: item['m_crop_variety.m_variety_characteristic.disease'] || '-'
    }));
  }

  getYieldRange(item: any) {
    const from = item['m_crop_variety.m_variety_characteristic.average_yeild_from'];
    const to = item['m_crop_variety.m_variety_characteristic.average_yeild_to'];

    if (from && to && from !== 'NULL' && to !== 'NULL') {
      return `${from} - ${to}`;
    }
    return '-';
  }

}
