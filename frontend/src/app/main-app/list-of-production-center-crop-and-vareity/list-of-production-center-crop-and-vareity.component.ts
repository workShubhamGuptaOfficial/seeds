import { Component, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl } from '@angular/forms';
import Swal from 'sweetalert2';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
import { SeedServiceService } from 'src/app/services/seed-service.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { formatDate } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { BreederService } from 'src/app/services/breeder/breeder.service';


@Component({
  selector: 'app-list-of-production-center-crop-and-vareity',
  templateUrl: './list-of-production-center-crop-and-vareity.component.html',
  styleUrls: ['./list-of-production-center-crop-and-vareity.component.css']
})
export class ListOfProductionCenterCropAndVareityComponent implements OnInit {
  
  // Component Properties
  currentLevel: 'group' | 'crop' | 'variety' | 'final' = 'group';
  ngFrom!: FormGroup;
  searchTimeout: any;
  selectedGroupName: string = '';
  showExportOptions = false;
  selectedGroupForVarietyFilter: string = 'ALL';
  allGroupData: any[] = [];
  selectedGroupForFilter: string = 'ALL';  
  seasons: string[] = [];
  originalGroupCode: any = null;
  selectedSeasons: string[] = [];
  seasonDropdownList: any[] = [];
  seasonDropdownSettings: any = {};
  
  // Data Lists
  cropGroupWiseDataList: any[] = [];
  crops: any[] = [];
  varieties: any[] = [];
  cropWiseDataList: any[] = [];
  varietyWiseDataList: any[] = [];
  varietyWiseDataListForExcel: any[] = [];
  allCropWiseDataList: any[] = [];
  
  // Filter Data
  notificationYears: number[] = [];
  varietyFieldDropdown: any[] = [];
  dropdownSettings: any = {};
  
  // Grouped Variety Data
  expandedAccordions: string[] = [];
  groupedVarietyData: any = {
    lessThan5: [],
    fiveToTen: [],
    moreThan10: []
  };
  
  // Selection States
  state_code = null;
  group_code = null;
  crop_code = null;
  showVarieties: boolean = false;
  selectedCrop: any = null;
  cropclicked: boolean = false;
  oilseed: boolean = false;
  pulsesseed: boolean = false;
  showFilterSection = false;
  
  // Counts
  total_crop_count = 0;
  total_crop_group_count = 0;
  total_variety_count = 0;
  all_variety_count: any;
  all_crop_count: any;
  distinctVarietyCount: number;
  totalVarietyCount: any;
  cropcount: any;
  totalCrops: number = 0;
  
  // Selected Values
  selected_group = '';
  selected_crop_name = '';
  selected_variety_name: string = '';
  varietyData1: any;
  cropcodeforvariety: any;
  
  // User Info
  email: string = '';
  user_type: string = '';
  type: string;
  
  // Sort Configuration
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Column Definitions
  groupColumns = [
    { name: "SN", isIndex: true, width: 10 },
    { name: "Group Name", dbColumnName: "group_name", width: 25 },
    { name: "Total Crop Count", dbColumnName: "total_crop_count", width: 20 },
    { name: "Total Variety Count", dbColumnName: "total_variety_count", width: 20 },
  ];
  
  cropColumns = [
    { name: "SN", isIndex: true, width: 10 },
    { name: "Group Name", dbColumnName: "group_name", width: 25 },
    { name: "Crop Name", dbColumnName: "crop_name", width: 20 },
    { name: "Total Variety Count", dbColumnName: "total_variety_count", width: 20 },
  ];
  
  varietyColumns = [
    { name: "SN", isIndex: true, width: 10 },
    { name: "Group Name", dbColumnName: "group_name", width: 25 },
    { name: "Crop Name", dbColumnName: "crop_name", width: 20 },
    { name: "Variety Name", dbColumnName: "variety_name", width: 20 },
    { name: "Notification Date", dbColumnName: "notification_date", width: 20 },
    { name: "Notification Number", dbColumnName: "notification_number", width: 20 },
  ];
  
  varietyColumnsForExcel = [
    { name: "SN", isIndex: true, width: 10 },
    { name: "Group Name", dbColumnName: "group_name", width: 25 },
    { name: "State Name", dbColumnName: "state_name", width: 25 },
    { name: "Crop Name", dbColumnName: "crop_name", width: 25 },
    { name: "Variety Name", dbColumnName: "variety_name", width: 25 },
    { name: "Meeting Number", dbColumnName: "meeting_number", width: 25 },
    { name: "Notification Date", dbColumnName: "notification_date", width: 25 },
    { name: "Notification Number", dbColumnName: "notification_number", width: 25 },
    { name: "Introduction Year", dbColumnName: "year_of_introduction", width: 25 },
    { name: "Recommended State(s) for Cultivation", dbColumnName: "states_for_cultivation", width: 25 },
    { name: "Types of Maturity", dbColumnName: "maturity_name", width: 25 },
    { name: "Generic Morphological Characteristics", dbColumnName: "generic_morphological", width: 25 },
    { name: "Specific Morphological Characteristics", dbColumnName: "specific_morphological", width: 25 },
    { name: "Yield Range (Kg/Ha)", dbColumnName: "average_yeild_from", width: 25 },
    { name: "Adaptation and Recommended Ecology", dbColumnName: "adoptation_ecology", width: 25 },
    { name: "Agronomic Feature", dbColumnName: "agronomic_features", width: 25 },
    { name: "Reaction to Major Diseases", dbColumnName: "reaction_major_diseases", width: 25 },
    { name: "Reaction to Major Pests", dbColumnName: "reaction_insect_pests", width: 25 },
    { name: "Fertiliser Dosage(Kg/Ha)", dbColumnName: "fertilizer_dosage", width: 25 },
    { name: "Status", dbColumnName: "is_active", width: 25 },
  ];
  
  // Field Lists
  fieldList: any[] = [];
  
  // Maturity Type Mapping
  maturityTypeMap: any = {
    '1': 'Early',
    '2': 'Medium',
    '3': 'Late',
    '4': 'Perennial'
  };
  routeType: any;
  routeSeason: any;
  routeYear: any;
  routeGroupCode: any;
  total_crop_counts: any;
  CompleteCropGroupForDropDown: any;

  // Component Constructor
  constructor(private fb: FormBuilder,  private breederService: BreederService,private service: SeedServiceService, private route: ActivatedRoute, private router: Router) {
    this.createForm();

  //     this.route.queryParams.subscribe(params => {

  //   const type = params['type'];
  //   this.routeType = type

  // });
  }

  seasonCodeMap: any = {
  'K': 'Kharif',
  'R': 'Rabi', 
  'B': 'Both',
  'ALL': 'ALL'
};

  ngOnInit(): void {

      this.routeType = this.route.snapshot.queryParamMap.get('type');

    this.routeSeason = this.route.snapshot.queryParamMap.get('season') || this.routeSeason;
    this.routeYear = this.route.snapshot.queryParamMap.get('year') || this.routeYear;
    this.routeGroupCode = this.route.snapshot.queryParamMap.get('group_code') || this.routeGroupCode;
    if(this.routeType === 'crop')
    {
      this.getCropWiseListForSelectedGroup();
      this.currentLevel = 'crop'
    }
    else if(this.routeType === 'variety')
    {
      this.currentLevel = 'variety'
      this.getVarietyWiseList(this.group_code, this.crop_code);
    }
    else
    {
      this.currentLevel = 'group'
      this.getCropGroupWiseList();
    }

      //  if (this.currentLevel === 'group') {
      //   this.getCropGroupWiseList();
      // } else if (this.currentLevel === 'crop') {
      //   this.getCropWiseListForSelectedGroup();
      // } else if (this.currentLevel === 'variety') {
      //   this.getVarietyWiseList(this.group_code, this.crop_code);
      // }
    


     
    // this.loadAllGroupsForDropDown();
    
    // this.ngFrom.get('global_search')?.valueChanges.subscribe(() => {
    //   if (this.currentLevel === 'group') {
    //     this.getCropGroupWiseList();
    //   } else if (this.currentLevel === 'crop') {
    //     this.getCropWiseListForSelectedGroup();
    //   } else if (this.currentLevel === 'variety') {
    //     this.getVarietyWiseList(this.group_code, this.crop_code);
    //   }
    // });

    // this.ngFrom.get('global_search')?.valueChanges
    // .pipe(
    //   debounceTime(700),          
    //   distinctUntilChanged()      
    // )
    // .subscribe((value: string) => { 
    //    const search = (value || '').trim();

    // // Run only when text entered
    // // if (!search) {
    // //   return;
    // // }

    //   if (this.currentLevel === 'group') {
    //     this.getCropGroupWiseList();
    //   } 
    //   else if (this.currentLevel === 'crop') {

    //     this.getCropWiseListForSelectedGroup();
    //   } 
    //   else if (this.currentLevel === 'variety') {
    //     this.getVarietyWiseList(this.group_code, this.crop_code);
    //   } 
    // });

    this.ngFrom.get('filed_data')?.valueChanges.subscribe(() => {
      if (this.currentLevel === 'variety') {
      }
    });

    // User Initialization
    const user = JSON.parse(localStorage.getItem('BHTCurrentUser') || '{}');
    this.email = user.email_id;
    this.user_type = this.getUserTypeByEmail(this.email);
    if (this.user_type == "OS") {
      this.oilseed = true;
      this.group_code = 'A04';
    } else if (this.user_type == "PS") {
      this.pulsesseed = true;
      this.group_code = 'A03';
    }

    this.originalGroupCode = this.group_code;
    // this.getCropGroupWiseList(true);
    // this.type = this.route.snapshot.paramMap.get('type')!;
    
    // if (this.type === 'card') {
    //   setTimeout(() => {
    //     const element = document.getElementById('total-crop');
    //     if (element) {
    //       element.click();
    //     }
    //   }, 0);
    // }

  

          // this.getCropGroupWiseList(true);

          
if (this.routeType === 'crop') {

  this.currentLevel = 'crop';
  // this.onClickCropWiseListByGroupCode(null);
}
else if (this.routeType === 'variety')
{
    this.showAllVarieties();
}

else {
  this.currentLevel = 'group';
}

    // this.currentLevel = 'group';

    // Variety Field Dropdown Initialization
    this.loadVarietyFields();
    this.varietyFieldDropdown = [
      { item_id: 3, item_text: 'Notification Date', field_key: 'notification_date' },
      { item_id: 4, item_text: 'Notification Number', field_key: 'notification_number' },
      { item_id: 5, item_text: 'Group Name', field_key: 'group_name' },
      { item_id: 6, item_text: 'Crop Code', field_key: 'crop_code' },
      { item_id: 7, item_text: 'Variety Code', field_key: 'variety_code' },
      { item_id: 8, item_text: 'Recommended States', field_key: 'recommended_states' },
      { item_id: 9, item_text: 'Yield Range (Quintal/Ha)', field_key: 'yield_range_formatted' },
      { item_id: 10, item_text: 'Disease Resistant', field_key: 'disease_resistant_formatted' },
      { item_id: 12, item_text: 'Maturity Type', field_key: 'maturity_type' },
      { item_id: 13, item_text: 'Climate Resilience', field_key: 'climate_resilience' },
      { item_id: 14, item_text: 'Categories', field_key: 'categories' },

      // new 13 colomn added
      { item_id: 15, item_text: 'Insect Tolerance', field_key: 'insect_tolerance' }, // new added *
      { item_id: 16, item_text: 'GI Tagged', field_key: 'gi_tagged' }, // new added
      { item_id: 17, item_text: 'IP Protected', field_key: 'ip_protected' }, // new added
      { item_id: 18, item_text: 'Year of Release', field_key: 'year_of_release' }, // new added
      { item_id: 19, item_text: 'Age Category', field_key: 'categories' }, // new added
      { item_id: 20, item_text: 'Notified Status', field_key: 'is_notified' }, // new added
      { item_id: 21, item_text: 'Meeting Number', field_key: 'meeting_number' }, // new added
      { item_id: 22, item_text: 'Year of Introduction', field_key: 'year_of_introduction' }, // new added
      { item_id: 23, item_text: 'Select Type', field_key: 'select_type' }, // new added
      { item_id: 24, item_text: 'Developed By', field_key: 'developed_by' }, // new added
      { item_id: 25, item_text: 'Released By', field_key: 'released_by' }, // new added released_by_code *
      { item_id: 26, item_text: 'State of Release', field_key: 'state_name' }, // new added state_of_release(change) done 
      { item_id: 27, item_text: 'Agro-Ecological Regions', field_key: 'agro_ecological_regions' }, // new added done
      { item_id: 28, item_text: 'Notification year', field_key: 'notification_year' },
      { item_id: 29, item_text: 'Reaction To Diseases Names', field_key: 'disease_names' }, 
      { item_id: 30, item_text: 'Reaction To Pests', field_key: 'pest_names' }

    ];

    // Default Selected Fields
    const defaultSelectedFields = [
      { item_id: 8, item_text: 'Recommended States', field_key: 'recommended_states' },
      { item_id: 9, item_text: 'Yield Range (Quintal/Ha)', field_key: 'yield_range_formatted' },
      { item_id: 10, item_text: 'Disease Resistant', field_key: 'disease_resistant_formatted' },
      { item_id: 11, item_text: 'Maturity Type', field_key: 'maturity_days_formatted' },
    ];

    this.ngFrom.patchValue({
      filed_data: defaultSelectedFields
    });

    // Dropdown Settings
    this.dropdownSettings = {
      idField: 'field_key',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

    // Notification Years and Default Values
    this.getNotificationYears();
    this.ngFrom.patchValue({
      year_from: 'ALL',
      year_to: 'ALL',
      selected_group_filter: 'ALL',
      selected_group_filter_variety: 'ALL'
    });

    // General Value Changes Subscription
    // this.ngFrom.valueChanges.subscribe(() => {
    //   if (this.currentLevel === 'group') {
    //     this.getCropGroupWiseList();
    //   } else if (this.currentLevel === 'crop') {
    //     this.getCropWiseListForSelectedGroup();
    //   } else {
    //     this.getVarietyWiseList(this.group_code, this.crop_code);
    //   }
    // });
    
    this.initializeSeasonDropdown();
  }

  initializeSeasonDropdown() {
  // Season codes and their display names
  this.seasonDropdownList = [
    { item_id: 'ALL', item_text: 'ALL' },
    { item_id: 'K', item_text: 'Kharif' },
    { item_id: 'R', item_text: 'Rabi' },
    { item_id: 'B', item_text: 'Both' },
  ];

  this.seasonDropdownSettings = {
    idField: 'item_id',
    textField: 'item_text',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };
}

  // Form Creation Method
  createForm() {
    this.ngFrom = this.fb.group(
      {
        filed_data: new FormControl([]),
        year_from: 'ALL',
        year_to: 'ALL',
        selected_seasons: new FormControl([]),
        group_code_search_filter: '',
        crop_search_filter: '',
        variety_search_filter: '',
        global_text: '',
        global_search: '',
        selected_group_filter: 'ALL',
        selected_group_filter_variety: 'ALL'
      },
      { validators: this.yearRangeValidator }
    );

    this.ngFrom.valueChanges.subscribe(() => {
      // this.applyFilters();
    });
  }
  getNotificationYear(date: string): string {
    if (!date) return 'NA';
    return new Date(date).getFullYear().toString();
  }
  // Form Validator
  yearRangeValidator(group: FormGroup) {
    const from = group.get('year_from')?.value;
    const to = group.get('year_to')?.value;

    if (from && to && from !== 'ALL' && to !== 'ALL' && +from > +to) {
      return { yearRangeInvalid: true };
    }
    return null;
  }

  // Utility Methods
  getUserTypeByEmail(email: string): string {
    switch (email) {
      case 'seed@gmail.com': return 'SD';
      case 'breeder@gmail.com': return 'OS';
      case 'breeder12@gmail.com': return 'PS';
      default: return '';
    }
  }

  loadVarietyFields() {
    this.varietyFieldDropdown = [
      { item_id: 1, item_text: 'Crop Code', field_key: 'crop_code' },
      { item_id: 2, item_text: 'Variety Code', field_key: 'variety_code' },
      { item_id: 3, item_text: 'Variety Name', field_key: 'variety_name' },
      { item_id: 4, item_text: 'Notification Number', field_key: 'notification_number' },
      { item_id: 5, item_text: 'Notification Date', field_key: 'notification_date' },
      { item_id: 6, item_text: 'Group Name', field_key: 'group_name' },
      { item_id: 7, item_text: 'Crop Name', field_key: 'crop_name' }
    ];

    this.ngFrom.patchValue({
      filed_data: this.varietyFieldDropdown
    });
  }

  // Filter Methods
  toggleFilter() {
    this.showFilterSection = !this.showFilterSection;
    this.loadAllGroupsForDropDown();
  }
    applyFilters() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (this.currentLevel === 'group') {
        this.getCropGroupWiseList();
      } else if (this.currentLevel === 'crop') {
        this.getCropWiseListForSelectedGroup();
      } else if (this.currentLevel === 'variety') {
        this.getVarietyWiseListWithFilter();
      }
    }, 300);
  }

  applyYearFilter() {
    const fromYear = this.ngFrom.get('year_from')?.value;
    const toYear = this.ngFrom.get('year_to')?.value;

    const payloadFrom = fromYear === "ALL" ? '' : fromYear;
    const payloadTo = toYear === "ALL" ? '' : toYear;

    this.ngFrom.patchValue({
      year_from: payloadFrom,
      year_to: payloadTo
    }, { emitEvent: true });

    if (this.currentLevel === 'group') {
      this.getCropGroupWiseList();
    } else if (this.currentLevel === 'crop') {
      this.getCropWiseListForSelectedGroup();
    } else {
      this.getVarietyWiseList(this.group_code, this.crop_code);
    }
  }

  // Data Fetching Methods
  getCropGroupWiseList(initialLoad: boolean = false) {

    const seasonsForApi = this.getSelectedSeasonsForApi();
    const yearFrom = this.ngFrom.get('year_from')?.value;
    const yearTo = this.ngFrom.get('year_to')?.value;
    const payload = {
      search: {
        year_from: yearFrom === 'ALL' ? '' : yearFrom,
        year_to: yearTo === 'ALL' ? '' : yearTo,
      },
      user_type: this.user_type,
      group_code: this.group_code,
      seasons: seasonsForApi,
      indentFilter: {
      indent_year: this.routeYear || '',
      indent_season: this.routeSeason || '',
      indent_group_code: this.routeGroupCode || ''
  }
    };
console.log(payload,"payload")
    const searchKeyword = String(this.ngFrom.get('global_search')?.value || '').trim().toLowerCase();

    this.breederService.postRequestCreator('get-production-crop-group-code', '', payload)
      .subscribe({
        next: (res: any) => {

          if (res?.EncryptedResponse?.status_code === 200) {
            console.log(res?.EncryptedResponse?.data,"res?.EncryptedResponse?.data...................")
            let allData = res?.EncryptedResponse?.data?.data || [];
            this.all_crop_count = res?.EncryptedResponse?.data?.total_crop_count;
          
            this.all_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
            
            // Store all groups for dropdown
            this.allGroupData = allData;
            
            // Filter logic
            this.cropGroupWiseDataList = allData.filter((row: any) => {
              return (
                String(row.group_name || '').toLowerCase().includes(searchKeyword) ||
                String(row.total_crop_count || '').toLowerCase().includes(searchKeyword) ||
                String(row.total_variety_count || '').toLowerCase().includes(searchKeyword)
              );
            });
             //For change Total Count I this Table
              this.all_crop_count = this.cropGroupWiseDataList.reduce(
                (sum: number, item: any) =>
                  sum + Number(item.total_crop_count || 0),
                0
              );
              this.all_variety_count = this.cropGroupWiseDataList.reduce(
                (sum: number, item: any) =>
                  sum + Number(item.total_variety_count || 0),
                0
              );
              ///////

            this.selected_group = this.cropGroupWiseDataList[0]?.group_name;
            this.group_code = this.cropGroupWiseDataList[0]?.group_code;

            // if (initialLoad) {
              this.total_crop_counts = res?.EncryptedResponse?.data?.total_crop_count;
              this.total_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
              this.total_crop_group_count = res?.EncryptedResponse?.data?.total_crop_group;

              
            // }

            this.fetchTotalCrops();
          } else {
            this.cropGroupWiseDataList = [];
            this.allGroupData = [];
            if (!initialLoad) {
              Swal.fire('No data found', '', 'warning');
            }
          }
        },
        error: (err) => {
          console.error('API Error:', err);
          this.allGroupData = [];
          Swal.fire('Error', 'Something went wrong', 'error');
        }
      });
  }
  showVarietiesFromGroup(group_code: any) {
  this.ngFrom.patchValue({
    selected_group_filter_variety: group_code
  }, { emitEvent: false });

  this.getVarietyWiseList(group_code, null);
}

  onClickCropWiseListByGroupCode(group_code: any) {

    this.ngFrom.controls['global_search'].setValue('');
    if (!group_code) {
      this.group_code = null;
      this.selectedGroupName = 'All Crop Groups';
      this.ngFrom.patchValue({
        selected_group_filter: 'ALL'
      }, { emitEvent: false });
    } else {
      this.group_code = group_code;
      this.ngFrom.patchValue({
        selected_group_filter: group_code
      }, { emitEvent: false });
    }

    this.getCropWiseListForSelectedGroup();

  }


  onSearchChange(event: any) {

  const value = event.target.value;

  if (this.currentLevel === 'group') {
    this.getCropGroupWiseList();

  } else if (this.currentLevel === 'crop') {
    this.getCropWiseListForSelectedGroup();

  } else if (this.currentLevel === 'variety') {
    this.getVarietyWiseList(this.group_code, this.crop_code);
  }
}

  getCropWiseListForSelectedGroup() {

    this.cropclicked = true;
    const seasonsForApi = this.getSelectedSeasonsForApi();
    let selectedGroup;
    if (this.group_code) {
      selectedGroup = this.allGroupData.find(group => group.group_code === this.group_code);
    }
    if (selectedGroup) {
      this.selectedGroupName = selectedGroup.group_name;
    } else if (this.group_code && this.cropGroupWiseDataList?.length > 0) {
      selectedGroup = this.cropGroupWiseDataList.find(group => group.group_code === this.group_code);
      if (selectedGroup) {
        this.selectedGroupName = selectedGroup.group_name;
      }
    } else {
      this.selectedGroupName = 'All Crop Groups';
    }    
    this.currentLevel = 'crop';
    const searchKeyword = String(this.ngFrom.get('global_search')?.value || '').trim().toLowerCase();

    const payload = {
      search: {
        search_filter: String(this.ngFrom.get('crop_search_filter')?.value || '').trim(),
        year_from: this.ngFrom.value.year_from === 'ALL' ? '' : this.ngFrom.value.year_from,
        year_to: this.ngFrom.value.year_to === 'ALL' ? '' : this.ngFrom.value.year_to,
        group_code: this.group_code || '',
        // group_code: '',
        seasons: seasonsForApi,
        // year_from: sessionStorage.getItem('year') || '',
        // seasons: [sessionStorage.getItem('season') || ''],
        // group_code: sessionStorage.getItem('group_code') || '',
         indentFilter: {
        indent_year: this.routeYear || '',
        indeint_season: this.routeSeason || '',
        indent_group_code: this.routeGroupCode || ''
        }
      }
    };
console.log(payload,"payload...................")
    this.breederService.postRequestCreator('production-crop-and-variety-list', null, payload)
      .subscribe(
        (res: any) => {
          if (res?.EncryptedResponse?.status_code === 200) {
            const allData = res?.EncryptedResponse?.data?.data || [];
            this.cropcount = allData.length;
            this.all_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
            
            this.cropWiseDataList = allData.filter((row: any) => {
              return (
                String(row.group_name || '').toLowerCase().includes(searchKeyword) ||
                String(row.crop_name || '').toLowerCase().includes(searchKeyword) ||
                String(row.total_variety_count || '').toLowerCase().includes(searchKeyword)
              );
            });

            //For change Total Count I this Table
            this.cropcount = this.cropWiseDataList.length;
              this.all_variety_count = this.cropWiseDataList.reduce(
                (sum: number, item: any) =>
                  sum + Number(item.total_variety_count || 0),
                0
              );
              ///////

              this.total_crop_counts = res?.EncryptedResponse?.data?.total_crop_count;
              this.total_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
              this.total_crop_group_count = res?.EncryptedResponse?.data?.total_crop_group;


            this.selected_group = allData[0]?.group_name || '';
          } else {
            this.cropWiseDataList = [];
          }
        },
        (err) => {
          console.error('Error fetching Crop List data:', err);
        }
      );
  }
  getVarietyWiseList(group_code: any, crop_code: any) {
  const filterGroupCode = this.ngFrom.get('selected_group_filter_variety')?.value;
  if (filterGroupCode && filterGroupCode !== 'ALL') {
    this.group_code = filterGroupCode;
    this.crop_code = crop_code || null;
    const selectedGroup = this.allGroupData.find(group => group.group_code === filterGroupCode);
    if (selectedGroup) {
      this.selectedGroupName = selectedGroup.group_name;
    }
  } 
  else if (!group_code && !crop_code) {
    this.group_code = null;
    this.crop_code = null;
    this.selectedGroupName = 'All Crop Groups';
  } 

  else {
    this.group_code = group_code;
    this.crop_code = crop_code;
    const selectedGroup = this.cropGroupWiseDataList.find(
      group => group.group_code === group_code
    );

    if (selectedGroup) {
      this.selectedGroupName = selectedGroup.group_name;
    }
  }
  const seasonsForApi = this.getSelectedSeasonsForApi();
  this.cropclicked = true;
  this.currentLevel = 'variety';
  const searchKeyword = String(this.ngFrom.get('global_search')?.value || '').trim().toLowerCase();
  const payload = {
    search: {
      user_type: this.user_type,
      search_filter: '',
      year_from: this.ngFrom.value.year_from === 'ALL' ? '' : this.ngFrom.value.year_from,
      year_to: this.ngFrom.value.year_to === 'ALL' ? '' : this.ngFrom.value.year_to,
      group_code: this.group_code || '',
      // group_code: '',
      crop_code: this.crop_code || '',
      seasons: seasonsForApi,
        indentFilter: {
      indent_year: this.routeYear || '',
      indeint_season: this.routeSeason || '',
      indent_group_code: this.routeGroupCode || ''
    }
    }
    
  };

  this.breederService.postRequestCreator('get-production-variety-list', null, payload)
    .subscribe({
      next: (res: any) => {
        if (res?.EncryptedResponse?.status_code === 200) {
          const allData = res?.EncryptedResponse?.data?.data || [];
          let filteredData = allData;
                        this.total_crop_counts = res?.EncryptedResponse?.data?.total_crop_count;
              this.total_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
              this.total_crop_group_count = res?.EncryptedResponse?.data?.total_crop_group;
          if (searchKeyword) {
            filteredData = allData.filter((row: any) => {
              const searchInField = (value: any): boolean => {
                if (value === null || value === undefined) return false;
                return String(value).toLowerCase().includes(searchKeyword);
              };



              if (
                searchInField(row.group_name) ||
                searchInField(row.crop_name) ||
                searchInField(row.variety_name) ||
                searchInField(row.notification_number) ||
                searchInField(row.variety_code) ||
                searchInField(row.crop_code) ||
                searchInField(row.yield_range_formatted) ||
                searchInField(row.maturity_days_formatted) ||
                searchInField(row.maturity_type)
              ) {
                return true;
              }
              if (row.notification_date &&
                this.formatDate(row.notification_date).toLowerCase().includes(searchKeyword)) {
                return true;
              }

              if (row.recommended_states) {
                if (Array.isArray(row.recommended_states)) {
                  const hasMatchingState = row.recommended_states.some((state: any) => {
                    if (typeof state === 'object' && state !== null) {
                      return searchInField(state.state_name);
                    } else if (typeof state === 'string') {
                      return searchInField(state);
                    }
                    return false;
                  });
                  if (hasMatchingState) return true;
                } else if (typeof row.recommended_states === 'string') {
                  if (searchInField(row.recommended_states)) return true;
                }
              }
              if (row.disease_resistant_formatted) {
                if (Array.isArray(row.disease_resistant_formatted)) {
                  const hasMatchingDisease = row.disease_resistant_formatted.some((disease: any) => {
                    if (typeof disease === 'object' && disease !== null) {
                      return searchInField(disease.name);
                    } else if (typeof disease === 'string') {
                      return searchInField(disease);
                    }
                    return false;
                  });
                  if (hasMatchingDisease) return true;
                } else if (typeof row.disease_resistant_formatted === 'string') {
                  if (searchInField(row.disease_resistant_formatted)) return true;
                }
              }

              return false;
            });
          }
          filteredData.forEach((item: any) => {
            const maturityKey = item.maturity_days_raw?.from;
            item.maturity_days_formatted = this.getMaturityType(maturityKey);
            item.maturity_type = this.getMaturityType(maturityKey);

            // ✅ Disease Names
          let diseases = 'NA';
          const diseasesData = item?.disease_resistant_formatted || item?.disease_resistant_raw;

          if (diseasesData) {
            if (Array.isArray(diseasesData)) {
              diseases = diseasesData.map((d: any) => d.name || d).join(', ');
            } else {
            diseases = diseasesData;
            }
          }
          item.disease_names = diseases;

          // ✅ Pest Names
          let insectPests = 'NA';
          const pestsData = item?.reaction_insect_pests_formatted || item?.reaction_insect_pests_raw;

          if (pestsData) {
            if (Array.isArray(pestsData)) {
              insectPests = pestsData.map((p: any) => p.name || p).join(', ');
            } else {
            insectPests = pestsData;
            }
          }
          item.pest_names = insectPests;
          });
          filteredData.sort((a: any, b: any) => {
            const ageA = this.getVarietyAge(a.notification_date);
            const ageB = this.getVarietyAge(b.notification_date);

            if (ageA < 5 && ageB >= 5) return -1;
            if (ageA >= 5 && ageB < 5) return 1;
            if (ageA <= 10 && ageB > 10) return -1;
            if (ageA > 10 && ageB <= 10) return 1;

            if (ageA === ageB && a.notification_date && b.notification_date) {
              return new Date(b.notification_date).getTime() - new Date(a.notification_date).getTime();
            }

            return 0;
          });
          this.groupVarietiesByAge(filteredData);
          this.varietyWiseDataList = filteredData;
          this.totalVarietyCount = filteredData.length;
          if (filteredData.length > 0) {
            this.selected_crop_name = filteredData[0]?.crop_name || '';
            this.cropcodeforvariety = filteredData[0]?.crop_code || '';
          } else {
            this.selected_crop_name = '';
            this.cropcodeforvariety = '';
          }
        } else {
          this.handleNoData();
        }
      },
      error: (err) => {
        console.error('Error fetching variety data:', err);
        this.handleError();
      }
    });
}

  private searchInRow(row: any, searchKeyword: string): boolean {
    if (!searchKeyword) return true;

    const searchFields = [
      'group_name',
      'crop_name',
      'variety_name',
      'notification_number',
      'variety_code',
      'crop_code',
      'yield_range_formatted',
      'maturity_days_formatted',
      'maturity_type'
    ];

    for (const field of searchFields) {
      if (row[field] &&
        String(row[field]).toLowerCase().includes(searchKeyword)) {
        return true;
      }
    }

    if (row.notification_date) {
      const formattedDate = this.formatDate(row.notification_date).toLowerCase();
      if (formattedDate.includes(searchKeyword)) {
        return true;
      }
    }

    if (row.climate_resilience) {
      if (Array.isArray(row.climate_resilience)) {
        for (const climate of row.climate_resilience) {
          if (typeof climate === 'object' && climate.name) {
            if (String(climate.name).toLowerCase().includes(searchKeyword)) {
              return true;
            }
          } else if (typeof climate === 'string') {
            if (climate.toLowerCase().includes(searchKeyword)) {
              return true;
            }
          }
        }
      } else if (typeof row.climate_resilience === 'string') {
        if (row.climate_resilience.toLowerCase().includes(searchKeyword)) {
          return true;
        }
      }
    }

    if (row.categories) {
      if (Array.isArray(row.categories)) {
        for (const category of row.categories) {
          if (typeof category === 'object' && category.category) {
            if (String(category.category).toLowerCase().includes(searchKeyword)) {
              return true;
            }
          } else if (typeof category === 'string') {
            if (category.toLowerCase().includes(searchKeyword)) {
              return true;
            }
          }
        }
      } else if (typeof row.categories === 'string') {
        if (row.categories.toLowerCase().includes(searchKeyword)) {
          return true;
        }
      }
    }

    if (row.recommended_states) {
      if (Array.isArray(row.recommended_states)) {
        for (const state of row.recommended_states) {
          if (typeof state === 'object' && state.state_name) {
            if (String(state.state_name).toLowerCase().includes(searchKeyword)) {
              return true;
            }
          } else if (typeof state === 'string') {
            if (state.toLowerCase().includes(searchKeyword)) {
              return true;
            }
          }
        }
      } else if (typeof row.recommended_states === 'string') {
        if (row.recommended_states.toLowerCase().includes(searchKeyword)) {
          return true;
        }
      }
    }

    if (row.disease_resistant_formatted) {
      if (Array.isArray(row.disease_resistant_formatted)) {
        for (const disease of row.disease_resistant_formatted) {
          if (typeof disease === 'object' && disease.name) {
            if (String(disease.name).toLowerCase().includes(searchKeyword)) {
              return true;
            }
          } else if (typeof disease === 'string') {
            if (disease.toLowerCase().includes(searchKeyword)) {
              return true;
            }
          }
        }
      } else if (typeof row.disease_resistant_formatted === 'string') {
        if (row.disease_resistant_formatted.toLowerCase().includes(searchKeyword)) {
          return true;
        }
      }
    }

    return false;
  }

  handleError(): void {
    this.varietyWiseDataList = [];
    this.groupedVarietyData = {
      lessThan5: [],
      fiveToTen: [],
      moreThan10: []
    };
    this.selected_crop_name = '';
    this.totalVarietyCount = 0;
    this.cropcodeforvariety = '';

    Swal.fire({
      title: 'Error',
      text: 'Failed to load variety data. Please try again.',
      icon: 'error',
      confirmButtonText: 'OK'
    });
  }

  handleNoData(): void {
    this.varietyWiseDataList = [];
    this.groupedVarietyData = {
      lessThan5: [],
      fiveToTen: [],
      moreThan10: []
    };
    this.selected_crop_name = '';
    this.totalVarietyCount = 0;
    this.cropcodeforvariety = '';

    const searchKeyword = String(this.ngFrom.get('global_search')?.value || '').trim();
    const hasFilters = this.ngFrom.value.year_from !== 'ALL' ||
      this.ngFrom.value.year_to !== 'ALL' ||
      searchKeyword !== '';

    if (hasFilters) {
      Swal.fire({
        title: 'No Data Found',
        text: 'No varieties match your search criteria. Try adjusting your filters.',
        icon: 'info',
        confirmButtonText: 'OK'
      });
    }
  }

  getSelectedSeasonsForApi(): string[] {
    const selectedSeasons = this.ngFrom.get('selected_seasons')?.value || [];
    
    if (selectedSeasons.length === 0) {
      return [];
    }
    const hasAll = selectedSeasons.some((season: any) => season.item_id === 'ALL');
    if (hasAll) {
      return [];
    }

    return selectedSeasons.map((season: any) => season.item_id);
  }
  
  groupVarietiesByAge(varietyList: any[]): void {
    this.groupedVarietyData = {
      lessThan5: [],
      fiveToTen: [],
      moreThan10: []
    };

    this.expandedAccordions = [];
    if (!varietyList || varietyList.length === 0) {
      return;
    }

    varietyList.forEach((variety: any) => {
      const age = this.getVarietyAge(variety.notification_date);

      if (age < 5) {
        this.groupedVarietyData.lessThan5.push(variety);
      } else if (age >= 5 && age <= 10) {
        this.groupedVarietyData.fiveToTen.push(variety);
      } else if (age > 10) {
        this.groupedVarietyData.moreThan10.push(variety);
      }
    });
  }

  isAccordionExpanded(group: string): boolean {
    return this.expandedAccordions.includes(group);
  }

  toggleAccordion(group: string): void {
    const index = this.expandedAccordions.indexOf(group);

    if (index > -1) {
      this.expandedAccordions.splice(index, 1);
    } else {
      this.expandedAccordions.push(group);
    }
  }

  autoExpandAccordion(): void {
    this.expandedAccordions = [];

    if (this.groupedVarietyData['lessThan5']?.length > 0) {
      this.expandedAccordions.push('lessThan5');
    } else if (this.groupedVarietyData['fiveToTen']?.length > 0) {
      this.expandedAccordions.push('fiveToTen');
    } else if (this.groupedVarietyData['moreThan10']?.length > 0) {
      this.expandedAccordions.push('moreThan10');
    }
  }

  getVarietyAge(notificationDate: string | null | undefined): number {
    if (!notificationDate) return 999;

    try {
      const currentYear = new Date().getFullYear();
      const notifYear = new Date(notificationDate).getFullYear();

      if (isNaN(notifYear)) return 999;

      return currentYear - notifYear;
    } catch (error) {
      console.error('Error calculating variety age:', error, notificationDate);
      return 999;
    }
  }

  getVarietyAgeColor(notificationDate: string | null | undefined): string {
    const age = this.getVarietyAge(notificationDate);

    if (age < 5) {
      return 'lightgreen';
    } else if (age >= 5 && age <= 10) {
      return 'lightyellow';
    } else {
      return '#f5f5f5';
    }
  }

  onFieldSelect(selectedFields: any) {
    const fieldArray = this.ngFrom.get('filed_data') as FormArray;
    fieldArray.clear();

    selectedFields.forEach(field => {
      fieldArray.push(this.fb.group({
        field_key: [field.field_key],
        field_label: [field.field_label]
      }));
    });
  }

  getSelectedFields() {
    const selectedFields = this.ngFrom.get('filed_data')?.value || [];

    if (selectedFields.length === 0) {
      return [
        { item_id: 8, item_text: 'Recommended States', field_key: 'recommended_states' },
        { item_id: 9, item_text: 'Yield Range (Quintal/Ha)', field_key: 'yield_range_formatted' },
        { item_id: 10, item_text: 'Disease Resistant', field_key: 'disease_resistant_formatted' },
        { item_id: 11, item_text: 'Maturity Type', field_key: 'maturity_days_formatted' },
      ];
    }

    return selectedFields;
  }

  shouldDisplayField(fieldKey: string): boolean {
    const selectedFields = this.getSelectedFields();
    return selectedFields.some(field => field.field_key === fieldKey);
  }

  getVisibleTableFields() {
    const selectedFields = this.getSelectedFields();
    const alwaysVisible = [
      { item_text: 'Crop Name', field_key: 'crop_name' },
      { item_text: 'Variety Name', field_key: 'variety_name' }
    ];

    const dynamicFields = selectedFields.filter(field =>
      field.field_key !== 'crop_name' &&
      field.field_key !== 'variety_name'
    );

    return [...alwaysVisible, ...dynamicFields];
  }

  goBack() {
    this.currentLevel = 'group';
    this.state_code = null;
    this.group_code = this.originalGroupCode;
    this.crop_code = null;
    this.selectedGroupName = '';
    
    this.ngFrom.patchValue({
      selected_group_filter: 'ALL',
      selected_group_filter_variety: 'ALL',
      year_to: 'ALL',
      year_from: 'ALL',
      global_search: ''
    }, { emitEvent: false });
    
    this.getCropGroupWiseList();
  }

  SessionRemove()
  {
    sessionStorage.removeItem('season');
    sessionStorage.removeItem('year');
    sessionStorage.removeItem('group_code');
    
  }

  showData(type: string) {
    // this.router.navigate(['/crop-statistics']);
    this.currentLevel = 'group'
     this.ngFrom.reset({
    filed_data: [],
    year_from: '',
    year_to: '',
    selected_seasons: [],
    selected_group_filter_variety: 'ALL'
    });
    this.ngFrom.controls['global_search'].setValue('');
    this.cropclicked = false;
    if (type === 'group') {
      this.currentLevel = 'group';
      this.getCropGroupWiseList();
    } else if (type === 'crop') {
      this.currentLevel = 'crop';
      const selectedGroup = this.ngFrom.get('selected_group_filter')?.value;
      
      if (selectedGroup && selectedGroup !== 'ALL') {
        this.group_code = selectedGroup;
        this.getCropWiseListForSelectedGroup();
      } else if (this.group_code) {
        this.getCropWiseListForSelectedGroup();
      } else {
        if (this.cropGroupWiseDataList?.length > 0) {
          this.group_code = this.cropGroupWiseDataList[0].group_code;
          this.getCropWiseListForSelectedGroup();
        }
      }
    } else if (type === 'variety') {
      this.currentLevel = 'variety';
      if (this.group_code && this.crop_code) {
        this.getVarietyWiseList(this.group_code, this.crop_code);
      } else {
        if (this.cropWiseDataList?.length > 0) {
          this.getVarietyWiseList(this.cropWiseDataList[0].group_code, this.cropWiseDataList[0].crop_code);
        }
      }
    }
  }

  ontotalvarietyclick() {
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/variety-report-list'])
    );

    window.open(url, '_blank');
  }

  loadAllCrops() {
    this.showVarieties = false;
    this.selectedCrop = null;
    this.group_code = this.group_code || '';
    this.crop_code = this.crop_code || '';

    const payload = {
      search: {
        group_code: this.group_code,
        crop_code: this.crop_code,
        user_type: this.user_type
      }
    };

    this.service.postRequestCreator('get-production-crop-group-code', '', payload).subscribe((res: any) => {
      if (res.status_code === 200) {
        this.crops = res.data;
        this.cropWiseDataList = res.data;
      } else {
        this.crops = [];
        this.cropWiseDataList = [];
      }
    }, (err) => {
      console.error('Error fetching crops:', err);
      this.crops = [];
      this.cropWiseDataList = [];
    });
  }

  onTotalCropsClick() {
    this.currentLevel = 'crop';
    this.group_code = this.group_code || '';
    this.crop_code = this.crop_code || '';

    const payload = {
      search: {
        group_code: this.group_code,
        crop_code: this.crop_code,
        user_type: this.user_type
      }
    };

    this.breederService.postRequestCreator('get-production-crop-group-code', '', payload).subscribe((res: any) => {
      if (res.status_code === 200) {
        this.cropWiseDataList = res.data;
        this.all_crop_count = res.total_crop_count;
      } else {
        this.cropWiseDataList = [];
      }
    }, (err) => {
      console.error('Error fetching crops:', err);
      this.cropWiseDataList = [];
    });
  }

  onTotalVarietiesClick() {
    this.currentLevel = 'variety';
    this.group_code = this.group_code || '';
    this.crop_code = this.crop_code || '';

    this.breederService.postRequestCreator('get-production-variety-list', null, {
      search_filter: '',
      year_from: this.ngFrom.value.year_from || '',
      year_to: this.ngFrom.value.year_to || '',
      user_type: this.user_type,
      group_code: this.group_code,
      crop_code: this.crop_code
    }).subscribe((res: any) => {
      if (res?.EncryptedResponse?.status_code === 200) {
        this.varietyWiseDataList = res.EncryptedResponse.data?.data || [];


          this.total_crop_counts = res?.EncryptedResponse?.data?.total_crop_count;
              this.total_variety_count = res?.EncryptedResponse?.data?.total_variety_count;
              this.total_crop_group_count = res?.EncryptedResponse?.data?.total_crop_group;

        this.varietyWiseDataList.sort((a: any, b: any) => {
          const ageA = this.getVarietyAge(a.notification_date);
          const ageB = this.getVarietyAge(b.notification_date);

          if (ageA < 5 && ageB >= 5) return -1;
          if (ageA >= 5 && ageB < 5) return 1;

          if (ageA <= 10 && ageB > 10) return -1;
          if (ageA > 10 && ageB <= 10) return 1;

          return 0;
        });
      } else {
        this.varietyWiseDataList = [];
        this.total_variety_count = 0;
      }
    }, (err) => {
      console.error('Error fetching varieties:', err);
      this.varietyWiseDataList = [];
    });
  }

  fetchTotalCrops() {
    this.group_code = this.group_code || '';
    this.crop_code = this.crop_code || '';

    const payload = {
      search: {
        user_type: this.user_type,
        group_code: this.group_code,
        crop_code: this.crop_code,
      }
    };

    this.breederService.postRequestCreator('get-production-crop-group-code', '', payload).subscribe((res: any) => {
      if (res.status_code === 200) {
        this.total_crop_count = res.total_crop_count;
      } else {
        this.total_crop_count = 0;
      }
    }, (err) => {
      console.error('Error fetching total crops:', err);
      this.total_crop_count = 0;
    });
  }

  getNotificationYears() {
    this.service.postRequestCreator('get-year-from-variety', null, null)
      .subscribe(
        (res: any) => {
          const data = res?.EncryptedResponse?.data;
          if (res?.EncryptedResponse?.status_code === 200) {
            this.notificationYears = ["ALL", ...data];
          } else {
            this.notificationYears = [];
          }
        },
        (err) => {
        }
      );
  }

  loadVarietyWiseData() {
    const payload = {
      user_type: this.user_type,
      group_code: this.group_code,
      crop_code: this.crop_code || '',
      year_from: this.ngFrom.value.year_from,
      year_to: this.ngFrom.value.year_to,
      search_filter: this.ngFrom.value.variety_search_filter || ''
    };

    this.breederService.postRequestCreator('get-production-variety-list', payload)
      .subscribe((res: any) => {
        this.varietyWiseDataList = res.data?.data || [];
      });
  }

  getVarietyDetailForExcel() {
    const payload = {
      search: {
        search_filter: String(this.ngFrom.get('variety_search_filter')?.value || '').trim(),
        year_from: this.ngFrom.get('year_from')?.value,
        year_to: this.ngFrom.get('year_to')?.value,
        group_code: this.group_code,
        crop_code: this.crop_code,
        crop_characterstic_require: false
      }
    };
    this.service.postRequestCreator('get-all-variety-details-for-excel', null, payload)
      .subscribe(
        (res: any) => {
          if (res?.EncryptedResponse?.status_code === 200) {
            this.varietyWiseDataListForExcel = res?.EncryptedResponse?.data;
          } else {
            this.varietyWiseDataListForExcel = [];
          }
        },
        (err) => {
          console.error('Error fetching Crop List data:', err);
        }
      );
  }
  async downloadExcel(pageType: any, isShowFilter: any) {
    let fileName: string;
    let title: string;
    let excelColumns: any;
    let data: any[];
    this.showExportOptions = false;

    if (pageType === 'group') {
      fileName = 'Group_wise_statistics';
      title = 'Crop Group Wise Statistics';
      excelColumns = this.groupColumns;
      data = this.cropGroupWiseDataList;
    } else if (pageType === 'crop') {
      fileName = 'Crop_wise_statistics';
      title = 'Crop Wise Statistics';
      excelColumns = this.cropColumns;
      data = this.cropWiseDataList;
    } else {
      fileName = 'Variety_wise_statistics';
      title = 'Variety Wise Statistics';
      excelColumns = this.getDynamicVarietyColumnsForExcel();
      data = this.getAllVarietyDataForExport();
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(title);

    // Title
    const titleCell = worksheet.getCell('A1');
    titleCell.value = title;
    titleCell.font = { name: 'Poppins', size: 14, bold: true };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2EFDA' }
    };

    if (excelColumns.length > 1) {
      worksheet.mergeCells(1, 1, 1, Math.min(4, excelColumns.length));
    }

    const fromYear = this.ngFrom.get('year_from')?.value || 'NA';
    const toYear = this.ngFrom.get('year_to')?.value || 'NA';
    let searchKeyword = 'NA';

    if (pageType === 'group') {
      searchKeyword = this.ngFrom.get('global_search')?.value || 'NA';
    } else if (pageType === 'crop') {
      searchKeyword = this.ngFrom.get('global_search')?.value || 'NA';
    } else {
      searchKeyword = this.ngFrom.get('global_search')?.value || 'NA';

      const infoRow = worksheet.addRow([`Crop Group: ${this.selectedGroupName || 'NA'}`]);
      infoRow.font = { name: 'Poppins', size: 11, bold: true };
      infoRow.alignment = { horizontal: 'center' };
      worksheet.addRow([]);
    }

    if (isShowFilter) {
      worksheet.addRow(['', 'From Notification Year', 'To Notification Year', 'Search Keyword']);
      worksheet.addRow(['', fromYear, toYear, searchKeyword]);
      worksheet.addRow([]);
    } else {
      worksheet.addRow(['', 'Search Keyword']);
      worksheet.addRow(['', searchKeyword]);
      worksheet.addRow([]);
    }

    const header = excelColumns.map(x => x.name);
    const headerRow = worksheet.addRow(header);
    headerRow.font = { name: 'Poppins', size: 11, bold: true };
    headerRow.height = 30;

    headerRow.eachCell((cell, number) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '6F6A6A' }
      };
      cell.font = { name: 'Poppins', color: { argb: 'FFFFFF' }, size: 11, bold: true };
      cell.border = {
        top: { style: 'thin' },
        left: { style: number === 1 ? 'thin' : 'thin' },
        bottom: { style: 'thin' },
        right: { style: number === header.length ? 'thin' : 'thin' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    });

    data.forEach((rowData: any, dataIndex: number) => {
      const generateRow = excelColumns.map(x => {
        if (x.isIndex) return dataIndex + 1;

        const value = rowData[x.dbColumnName];
        switch (x.dbColumnName) {
          case 'notification_date':
            return this.formatDate(value);

          case 'recommended_states':
            if (rowData.recommended_states) {
              if (Array.isArray(rowData.recommended_states)) {
                return rowData.recommended_states.map((state: any) =>
                  state.state_name || state
                ).join(', ');
              }
              return rowData.recommended_states;
            }
            return 'NA';

          case 'disease_resistant_formatted':
            return this.hasDiseaseResistant(rowData.disease_resistant_formatted) ? 'Yes' : 'No';

          case 'yield_range_formatted':
            return rowData.yield_range_formatted || 'NA';

          case 'maturity_days_formatted':
          case 'maturity_type':
            return rowData[x.dbColumnName] || 'NA';

          case 'group_name':
            return rowData.group_name || 'NA';

          case 'crop_name':
            return rowData.crop_name || 'NA';

          case 'variety_name':
            return rowData.variety_name || 'NA';

          case 'notification_number':
            return rowData.notification_number || 'NA';

          case 'crop_code':
            return rowData.crop_code || 'NA';

          case 'variety_code':
            return rowData.variety_code || 'NA';

          case 'notification_year':
            return this.getNotificationYear(rowData.notification_date) || 'NA';

          case 'disease_names':
            return rowData.disease_names || 'NA';

          case 'pest_names':
            return rowData.pest_names || 'NA';

          case 'age':
            const age = this.getVarietyAge(rowData.notification_date);
            if (age < 5) return 'Less than 5 years';
            if (age >= 5 && age <= 10) return '5-10 years';
            return 'More than 10 years';

            case 'climate_resilience':
          return this.formatJsonArray(value, 'name');

          // ✅ FIXED: Categories
          case 'categories':
            return this.formatJsonArray(value, 'category');

            default:
            return value || 'NA';
          }
      });

      const row = worksheet.addRow(generateRow);
      row.height = 25;
      row.eachCell((cell, number) => {
        if (number <= header.length) {
          cell.border = {
            top: { style: 'thin' },
            left: { style: number === 1 ? 'thin' : 'thin' },
            bottom: { style: 'thin' },
            right: { style: number === header.length ? 'thin' : 'thin' }
          };
          cell.alignment = {
            horizontal: 'center',
            vertical: 'middle',
            wrapText: true
          };
        }
      });
    });

    worksheet.columns.forEach((column: any, i: number) => {
      let maxLength = 0;

      if (excelColumns[i]?.name) {
        maxLength = excelColumns[i].name.length;
      }

      worksheet.eachRow({ includeEmpty: false }, (row: any, rowNumber: number) => {
        if (rowNumber > (pageType === 'variety' ? 6 : 4)) {
          const cell = row.getCell(i + 1);
          const cellValue = cell.value;
          if (cellValue) {
            const cellLength = String(cellValue).length;
            if (cellLength > maxLength) {
              maxLength = cellLength;
            }
          }
        }
      });

      column.width = Math.min(Math.max(maxLength + 2, 10), 50);
    });

    try {
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob, `${fileName}_${new Date().getTime()}.xlsx`);
    } catch (error) {
      console.error('Error generating Excel:', error);
      Swal.fire('Error', 'Failed to generate Excel file', 'error');
    }
  }



formatJsonArray(value: any, key: string) {
  if (!value) return 'NA';

  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;

    if (Array.isArray(parsed) && parsed.length > 0) {
      const result = parsed
        .map((item: any) => item?.[key])
        .filter((val: any) => val && val.trim() !== '') // remove empty/null
        .join(', ');

      return result ? result : 'NA'; // ✅ if empty after filter
    }

    return 'NA'; // ✅ if empty array
  } catch (e) {
    return value || 'NA';
  }
}

  async downloadPdf(pageType: any, isShowFilter: boolean = true) {
    let fileName: string;
    let title: string;
    let pdfColumns: any;
    let data: any[];
    this.showExportOptions = false;

    if (pageType === 'group') {
      fileName = 'Group_wise_statistics.pdf';
      title = 'Crop Group Wise Statistics';
      pdfColumns = this.groupColumns;
      data = this.cropGroupWiseDataList;
    } else if (pageType === 'crop') {
      fileName = 'Crop_wise_statistics.pdf';
      title = 'Crop Wise Statistics';
      pdfColumns = this.cropColumns;
      data = this.cropWiseDataList;
    } else {
      fileName = 'Variety_wise_statistics.pdf';
      title = 'Variety Wise Statistics';
      pdfColumns = this.getSelectedVarietyColumnsForPdf();
      data = this.getAllVarietyDataForExport();
    }

    const header = pdfColumns.map((x: any) => ({
      text: x.name,
      style: 'tableHeader'
    }));

    const columnWidths = this.calculateAutoColumnWidthsForSelected(pdfColumns, data);

    const fromYear = this.ngFrom.get('year_from')?.value || 'NA';
    const toYear = this.ngFrom.get('year_to')?.value || 'NA';
    const searchKeyword = this.ngFrom.get('global_search')?.value || 'NA';

    const content: any[] = [
      {
        text: title,
        style: 'header',
        alignment: 'center',
        margin: [0, 0, 0, 10]
      }
    ];
    if (pageType === 'variety') {
      content.push({
        text: `Crop Group: ${this.selectedGroupName || 'NA'}`,
        style: 'subHeader',
        alignment: 'center',
        margin: [0, 0, 0, 10]
      });
    }

    if (isShowFilter) {
      content.push({
        table: {
          widths: ['auto', 'auto', '*', ...Array(Math.max(0, pdfColumns.length - 3)).fill('auto')],
          body: [
            [
              { text: 'From Notification Year', bold: true },
              { text: 'To Notification Year', bold: true },
              { text: 'Search Keyword', bold: true },
              ...Array(Math.max(0, pdfColumns.length - 3)).fill('')
            ],
            [
              fromYear,
              toYear,
              searchKeyword,
              ...Array(Math.max(0, pdfColumns.length - 3)).fill('')
            ]
          ]
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 10]
      });
    }

    const body = data.map((item: any, index: number) => {
      return pdfColumns.map((col: any) => {
        if (col.isIndex) return (index + 1).toString();

        let value = '';

        if (col.dbColumnName) {
          switch (col.dbColumnName) {
            case 'crop_name':
              value = item.crop_name || 'NA';
              break;

            case 'variety_name':
              value = item.variety_name || 'NA';
              break;

            case 'notification_date':
              value = this.formatDate(item[col.dbColumnName]) || 'NA';
              break;

            case 'recommended_states':
              if (item.recommended_states) {
                if (Array.isArray(item.recommended_states)) {
                  value = item.recommended_states.map((state: any) =>
                    state.state_name || state
                  ).join(', ');
                } else {
                  value = item.recommended_states;
                }
              } else {
                value = 'NA';
              }
              break;

            case 'disease_resistant_formatted':
              value = this.hasDiseaseResistant(item.disease_resistant_formatted) ? 'Yes' : 'No';
              break;

            case 'yield_range_formatted':
              value = item.yield_range_formatted || 'NA';
              break;

            case 'maturity_days_formatted':
              value = item.maturity_days_formatted || 'NA';
              break;

            case 'maturity_type':
              value = item.maturity_type || 'NA';
              break;

            case 'group_name':
              value = item.group_name || 'NA';
              break;

            case 'crop_code':
              value = item.crop_code || 'NA';
              break;

            case 'variety_code':
              value = item.variety_code || 'NA';
              break;

            case 'notification_number':
              value = item.notification_number || 'NA';
              break;

            case 'notification_year':
              value = this.getNotificationYear(item.notification_date) || 'NA';
              break;

            case 'disease_names':
              value = item.disease_names || 'NA';
              break;

            case 'pest_names':
              value = item.pest_names || 'NA';
              break;

            case 'age':
              const age = this.getVarietyAge(item.notification_date);
              if (age < 5) value = 'Less than 5 years';
              else if (age >= 5 && age <= 10) value = '5-10 years';
              else value = 'More than 10 years';
              break;

            // ✅ FIXED: Categories
            case 'categories':
            if (item.categories) {
              if (Array.isArray(item.categories)) {
                value = item.categories.map((cat: any) => cat.category || cat).join(', ');
              } else {
                value = item.categories;
              }
            } else {
              value = 'NA';
            }
            break;
           

            default:
              value = item[col.dbColumnName] || 'NA';
              break;
          }
        }

        return { text: value || 'NA', style: 'tableCell' };
      });
    });

    content.push({
      table: {
        headerRows: 1,
        widths: columnWidths,
        body: [
          header,
          ...body
        ]
      },
      layout: {
        fillColor: function (rowIndex: number, node: any, columnIndex: number) {
          if (rowIndex === 0) {
            return '#6F6A6A';
          }
          if (pageType === 'variety' && data[rowIndex - 1]) {
            const age = this.getVarietyAge(data[rowIndex - 1].notification_date);
            if (age < 5) return '#E8F5E9';
            if (age >= 5 && age <= 10) return '#FFFDE7';
            if (age > 10) return '#F5F5F5';
          }
          return null;
        }.bind(this),
        hLineColor: () => '#aaa',
        vLineColor: () => '#aaa',
        paddingLeft: () => 2,
        paddingRight: () => 2,
        paddingTop: () => 4,
        paddingBottom: () => 4
      }
    });

    const docDefinition = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [10, 20, 10, 20],
      content: content,
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          color: '#E97E15'
        },
        subHeader: {
          fontSize: 12,
          bold: true,
          color: '#333'
        },
        tableHeader: {
          bold: true,
          fontSize: 10,
          color: 'white',
          alignment: 'center'
        },
        tableCell: {
          fontSize: 9,
          alignment: 'center'
        }
      }
    };

    pdfMake.createPdf(docDefinition).download(fileName);
  }

  // Export Column Methods
  getDynamicVarietyColumnsForExcel(): any[] {
    const selectedFields = this.getSelectedFields();

    const baseColumns = [
      { name: "S.NO.", isIndex: true, dbColumnName: "index" },
      { name: "Crop Name", dbColumnName: "crop_name" },
      { name: "Variety Name", dbColumnName: "variety_name" }
    ];

    const dynamicColumns = selectedFields
      .filter((field: any) =>
        field.field_key !== 'crop_name' &&
        field.field_key !== 'variety_name'
      )
      .map((field: any) => ({
        name: field.item_text,
        dbColumnName: field.field_key
      }));

    return [...baseColumns, ...dynamicColumns];
  }

  getSelectedVarietyColumnsForExcel(): any[] {
    const selectedFields = this.getSelectedFields();

    const baseColumns = [
      { name: "S.NO.", isIndex: true, width: 5 },
      { name: "Crop Name", dbColumnName: "crop_name", width: 20 },
      { name: "Variety Name", dbColumnName: "variety_name", width: 20 }
    ];

    const dynamicColumns = selectedFields
      .filter((field: any) =>
        field.field_key !== 'crop_name' &&
        field.field_key !== 'variety_name'
      )
      .map((field: any) => {
        let width = 20;

        switch (field.field_key) {
          case 'recommended_states':
            width = 35;
            break;
          case 'yield_range_formatted':
            width = 25;
            break;
          case 'disease_resistant_formatted':
            width = 20;
            break;
          case 'notification_date':
            width = 20;
            break;
        }

        return {
          name: field.item_text,
          dbColumnName: field.field_key,
          width: width
        };
      });

    return [...baseColumns, ...dynamicColumns];
  }

  getSelectedVarietyColumnsForPdf(): any[] {
    const selectedFields = this.getSelectedFields();
    const baseColumns = [
      { name: "S.NO.", isIndex: true, dbColumnName: "index" },
      { name: "Crop Name", dbColumnName: "crop_name" },
      { name: "Variety Name", dbColumnName: "variety_name" }
    ];
    const dynamicColumns = selectedFields
      .filter((field: any) =>
        field.field_key !== 'crop_name' &&
        field.field_key !== 'variety_name'
      )
      .map((field: any) => ({
        name: field.item_text,
        dbColumnName: field.field_key
      }));
    const allColumns = [...baseColumns, ...dynamicColumns];

    return allColumns;
  }

  getAllVarietyDataForExport(): any[] {
    const allData: any[] = [];

    if (this.groupedVarietyData['lessThan5']?.length > 0) {
      this.groupedVarietyData['lessThan5'].forEach((item: any) => {
        allData.push({
          ...item,
          age: this.getVarietyAge(item.notification_date)
        });
      });
    }

    if (this.groupedVarietyData['fiveToTen']?.length > 0) {
      this.groupedVarietyData['fiveToTen'].forEach((item: any) => {
        allData.push({
          ...item,
          age: this.getVarietyAge(item.notification_date)
        });
      });
    }

    if (this.groupedVarietyData['moreThan10']?.length > 0) {
      this.groupedVarietyData['moreThan10'].forEach((item: any) => {
        allData.push({
          ...item,
          age: this.getVarietyAge(item.notification_date)
        });
      });
    }

    return allData;
  }

  calculateAutoColumnWidthsForSelected(columns: any[], data: any[]): (string | number)[] {
    const pageWidth = 740;
    const columnCount = columns.length;

    if (data.length === 0) {
      return Array(columnCount).fill('*');
    }

    const widths: number[] = [];
    const minWidth = 40;
    const maxWidth = 200;

    columns.forEach((col, index) => {
      let maxContentLength = col.name ? col.name.length : 10;

      data.forEach(row => {
        let content = '';

        if (col.isIndex) {
          content = String(data.length);
        } else if (col.dbColumnName) {
          switch (col.dbColumnName) {
            case 'crop_name':
              content = row.crop_name || 'NA';
              break;

            case 'variety_name':
              content = row.variety_name || 'NA';
              break;

            case 'notification_date':
              content = this.formatDate(row.notification_date) || 'NA';
              break;

            case 'recommended_states':
              if (row.recommended_states) {
                if (Array.isArray(row.recommended_states)) {
                  content = row.recommended_states.map((state: any) =>
                    state.state_name || state
                  ).join(', ');
                } else {
                  content = row.recommended_states;
                }
              } else {
                content = 'NA';
              }
              break;

            case 'disease_resistant_formatted':
              content = this.hasDiseaseResistant(row.disease_resistant_formatted) ? 'Yes' : 'No';
              break;

            case 'yield_range_formatted':
              content = row.yield_range_formatted || 'NA';
              break;

            case 'maturity_days_formatted':
              content = row.maturity_days_formatted || 'NA';
              break;

            case 'maturity_type':
              content = row.maturity_type || 'NA';
              break;

            case 'group_name':
              content = row.group_name || 'NA';
              break;

            case 'crop_code':
              content = row.crop_code || 'NA';
              break;

            case 'variety_code':
              content = row.variety_code || 'NA';
              break;

            case 'notification_number':
              content = row.notification_number || 'NA';
              break;

            case 'age':
              const age = this.getVarietyAge(row.notification_date);
              if (age < 5) content = 'Less than 5 years';
              else if (age >= 5 && age <= 10) content = '5-10 years';
              else content = 'More than 10 years';
              break;

            default:
              content = String(row[col.dbColumnName] || 'NA');
              break;
          }
        }

        if (content && content.length > maxContentLength) {
          maxContentLength = content.length;
        }
      });

      let calculatedWidth = Math.max(minWidth, Math.min(maxWidth, maxContentLength * 7 + 10));
      widths.push(calculatedWidth);

    });

    const totalWidth = widths.reduce((sum, width) => sum + width, 0);

    if (totalWidth > pageWidth) {
      const scaleFactor = pageWidth / totalWidth;
      const scaledWidths = widths.map(width => Math.max(minWidth, Math.floor(width * scaleFactor)));
      return scaledWidths;
    } else {
      return widths;
    }
  }

  calculateAutoColumnWidths(columns: any[], data: any[]): (string | number)[] {
    const pageWidth = 740;
    const columnCount = columns.length;

    if (columnCount <= 5) {
      return Array(columnCount).fill('*');
    }

    const widths: number[] = [];
    const minWidth = 40;
    const maxWidth = 150;

    columns.forEach((col, index) => {
      let maxContentLength = col.name.length;

      data.forEach(row => {
        let content = '';
        if (col.isIndex) {
          content = '999';
        } else if (col.dbColumnName) {
          switch (col.dbColumnName) {
            case 'notification_date':
              content = this.formatDate(row[col.dbColumnName]) || 'NA';
              break;
            case 'recommended_states':
              if (row.recommended_states) {
                if (Array.isArray(row.recommended_states)) {
                  content = row.recommended_states.map((state: any) =>
                    state.state_name || state
                  ).join(', ');
                } else {
                  content = row.recommended_states;
                }
              } else {
                content = 'NA';
              }
              break;
            case 'disease_resistant_formatted':
              content = this.hasDiseaseResistant(row.disease_resistant_formatted) ? 'Yes' : 'No';
              break;
            case 'age':
              const age = this.getVarietyAge(row.notification_date);
              if (age < 5) content = 'Less than 5 years';
              else if (age >= 5 && age <= 10) content = '5-10 years';
              else content = 'More than 10 years';
              break;
            default:
              content = String(row[col.dbColumnName] || 'NA');
              break;
          }
        }

        if (content.length > maxContentLength) {
          maxContentLength = content.length;
        }
      });

      let calculatedWidth = Math.max(minWidth, Math.min(maxWidth, maxContentLength * 7));
      widths.push(calculatedWidth);
    });

    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    if (totalWidth > pageWidth) {
      const scaleFactor = pageWidth / totalWidth;
      return widths.map(width => Math.max(minWidth, width * scaleFactor));
    } else {
      return widths;
    }
  }

  calculateColumnWidths(columnCount: number): (string | number)[] {
    if (columnCount <= 5) {
      return Array(columnCount).fill('*');
    } else {
      const baseWidth = 100 / columnCount;
      return Array(columnCount).fill(`${baseWidth}%`);
    }
  }


  viewVarietyDetail(rowData: any) {
    const data = rowData;
    const maturityDaysFormatted = data.maturity_days_formatted || 'NA';
    let maturityTypeDisplay = '--';
    const maturityTypeMap: any = {
      '1': 'Early',
      '2': 'Medium', 
      '3': 'Late',
      '4': 'Perennial',
      '110-115': 'Medium',
      '110': 'Medium',
      '115': 'Medium',
      '100-120': 'Medium',
      'Early': 'Early',
      'Medium': 'Medium',
      'Late': 'Late',
      'Perennial': 'Perennial'
    };
    
    if (data.maturity_type) {
      const typeKey = data.maturity_type.toString();
      maturityTypeDisplay = maturityTypeMap[typeKey] || '--';
      if (maturityTypeDisplay === '--') {
        if (typeKey.includes('110') || typeKey.includes('115') || typeKey.includes('100-120')) {
          maturityTypeDisplay = 'Medium';
        } else if (typeKey.includes('early') || typeKey.toLowerCase().includes('early')) {
          maturityTypeDisplay = 'Early';
        } else if (typeKey.includes('late') || typeKey.toLowerCase().includes('late')) {
          maturityTypeDisplay = 'Late';
        } else if (typeKey.includes('perennial') || typeKey.toLowerCase().includes('perennial')) {
          maturityTypeDisplay = 'Perennial';
        }
      }
    }
    
    if (maturityTypeDisplay === '--' && data.maturity_days_raw?.from) {
      const daysFrom = data.maturity_days_raw.from;
      maturityTypeDisplay = maturityTypeMap[daysFrom] || '--';
      if (maturityTypeDisplay === '--') {
        const days = parseInt(daysFrom);
        if (!isNaN(days)) {
          if (days < 100) maturityTypeDisplay = 'Early';
          else if (days >= 100 && days <= 120) maturityTypeDisplay = 'Medium';
          else if (days > 120) maturityTypeDisplay = 'Late';
        }
      }
    }
    
    // const states = data?.recommended_states?.length
    //   ? data.recommended_states.map((s: any) => s.state_name || s).join(', ')
    //   : '--';

    let states = '--';

    if (data?.recommended_states) {
      try {
        let parsedStates = data.recommended_states;

        // ✅ If string (JSON), parse it
        if (typeof parsedStates === 'string') {
          parsedStates = JSON.parse(parsedStates);
        }

        // ✅ If array
        if (Array.isArray(parsedStates) && parsedStates.length > 0) {
          states = parsedStates
            .map((s: any) => s?.state_name || s)
            .filter((s: any) => s && s !== '')
            .join(', ');
        }
      } catch (e) {
        states = data.recommended_states || '--';
      }
    }
      
    let insectPests = '--';
    if (data?.reaction_insect_pests_raw || data?.reaction_insect_pests_formatted) {
      const pestsData = data.reaction_insect_pests_formatted || data.reaction_insect_pests_raw;
      if (Array.isArray(pestsData) && pestsData.length > 0) {
        insectPests = pestsData.map((pest: any) => pest.name || pest).join(', ');
      }
    }
    
    const yieldRange = data?.yield_range_formatted || '--';
    
    let categoriesHtml = '--';
    if (data?.categories && Array.isArray(data.categories) && data.categories.length > 0) {
      const categoryBadges = data.categories.map((cat: any) => {
        let badgeClass = 'gray';
        
        const categoryName = cat.category?.toLowerCase() || '';
        if (categoryName.includes('climate')) {
          // badgeClass = 'blue';
        } else if (categoryName.includes('high-yield') || categoryName.includes('high yielding')) {
          // badgeClass = 'green';
        } else if (categoryName.includes('biotic')) {
          // badgeClass = 'yellow';
        } else if (categoryName.includes('abiotic')) {
          // badgeClass = 'red';
        } else if (categoryName.includes('quality')) {
          // badgeClass = 'purple';
        }
        
        return `<span class="badge ${badgeClass}">${cat.category || '--'}</span>`;
      });
      
      categoriesHtml = categoryBadges.join(' ');
    }

    let categoriesHtml1 = '--';
    if (data?.categories) {
      if (Array.isArray(data.categories)) {
        categoriesHtml1 = data.categories.map((c: any) => c.category || c).join(', ');
      } else {
        categoriesHtml1 = data.categories;
      }
    }
    let climateResilience = '--';
    if (data?.climate_resilience) {
      if (Array.isArray(data.climate_resilience)) {
        climateResilience = data.climate_resilience.map((c: any) => c.name || c).join(', ');
      } else {
        climateResilience = data.climate_resilience;
      }
    }
    
    let diseases = '--';
    const diseasesData = data?.disease_resistant_formatted || data?.disease_resistant_raw;
    if (diseasesData) {
      if (Array.isArray(diseasesData)) {
        diseases = diseasesData.map((d: any) => d.name || d).join(', ');
      } else {
        diseases = diseasesData;
      }
    }
    
    let giTaggedDisplay = 'No';
    if (data.gi_tagged) {
      if (data.gi_tagged > 0) {
        giTaggedDisplay = 'Yes';
      } else if (data.gi_tagged <= 0) {
        giTaggedDisplay = 'No';
      } else {
        giTaggedDisplay = 'N/A';
      }
    }
    
    let ipProtectedDisplay = 'No';
    if (data.ip_protected) {
      if (data.ip_protected >0) {
        ipProtectedDisplay = 'Yes';
      } else if (data.ip_protected <=0) {
        ipProtectedDisplay = 'No';
      } else {
        ipProtectedDisplay = 'N/A';
      }
    }
    
    data.botanic_name = data.botanic_name || 'NA';
    data.crop_name_hindi = data.crop_name_hindi || 'NA';
    data.agro_ecological_regions = data.agro_ecological_regions || 'NA';
    data.is_notified = data.is_notified == 1 ? 'Notified' : 'Non-Notified';
    data.notification_number = data.notification_number || 'NA';
    data.meeting_number = data.meeting_number || 'NA';
    data.developed_by = data.developed_by || 'NA';
    data.year_of_release = data.year_of_release || 'NA';
    data.year_of_release = data.year_of_release || 'NA';
    data.select_type = data.select_type || 'NA';
    data.released_by = data.released_by_code== 1 ? 'State' : 'Central';
    data.year_of_introduction = data.year_of_introduction || 'NA';
    data.state_name = data.state_name || 'NA';
    data.maturity_type1 = data.maturity_range || 'NA';

    Swal.fire({
      title: 'View Variety Characteristics',
      width: 950,
      confirmButtonText: 'Close',
      showCloseButton: true,
      customClass: {
        confirmButton: 'custom-close-btn',
        title: 'swal-title-left',
        popup: 'variety-details-popup'
      },
      didOpen: () => {
        this.applyPopupStyle();
      },
      html: `
<div class="variety-details">

<!-- ================= PART 1: Basic Information ================= -->
<div class="section-title" style="background-color: #f8f9fa; padding: 8px 12px; margin-bottom: 10px; border-left: 4px solid #E97E15;">
  <strong style="color: #E97E15; font-size: 14px; margin-right: 757px; display: contents">Basic Details</strong>
</div>

<!-- ================= ROW 1 ================= -->
<div class="row">
  <div class="col-3 field">
    <label  class=" bold-black font-bold-header">Crop Group/Crop Category</label>
    <div class="value">
    ${data.group_name && data.group_name !== 'N/A' && data.group_name !== 'NA'
    ? `<div class="value badge   bold-black region-badge font-bold" style="background:#c6f1c6; ">${this.safeHtml(data?.group_name)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Crop Name/Crop Name (Hindi)</label>
    <div class="value">
    ${data.crop_code && data.crop_code !== 'N/A' && data.crop_code !== 'NA' && data.crop_name && data.crop_name !== 'N/A' && data.crop_name !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#ffc089a3; ">${this.safeHtml(data?.crop_name) || 'NA'}/${this.safeHtml(data.crop_name_hindi)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
   </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Crop Code</label>
    <div class="value">
    ${data.crop_code && data.crop_code !== 'N/A' && data.crop_code !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#a0d8e1; ">${this.safeHtml(data?.crop_code)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
   </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Botanical / Scientific Name</label> 
    <div class="value">
    ${data.botanic_name && data.botanic_name !== 'N/A' && data.botanic_name !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#7b1a8d47;  border-radius: 12px; padding:5px">${this.safeHtml(data?.botanic_name)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div> 
</div>

<!-- ================= ROW 2 ================= -->
<div class="row">
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Variety Name</label>
    <div class="value">
    ${data.variety_name && data.variety_name !== 'N/A' && data.variety_name !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#c6f1c6;  border-radius: 12px; padding:5px">${this.safeHtml(data?.variety_name)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
     
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Variety Code</label>
    <div class="value">
    ${data.variety_code && data.variety_code !== 'N/A' && data.variety_code !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#ffc089a3; ">${this.safeHtml(data?.variety_code)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Year of Release</label>
    <div class="value">
    ${data.notification_date && data.notification_date !== 'N/A' && data.notification_date !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#a0d8e1; ">${this.getYearFromDate(data?.notification_date)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>   
  </div>  
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Age Category</label>
    <div class="value">
    ${data.notification_date && data.notification_date !== 'N/A' && data.notification_date !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#7b1a8d47;  ">${this.getAgeBadge(data?.notification_date)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
</div>

 

<!-- ================= PART 2: Additional Details ================= -->
<div class="section-title mt-4" style="background-color: #f8f9fa; padding: 8px 12px; margin-bottom: 10px; border-left: 4px solid #E97E15;">
  <strong style="color: #E97E15; font-size: 14px;margin-right: 757px; display: contents">Characteristics</strong>
</div>

<!-- ================= ROW 3 ================= -->
<div class="row">
   
    
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Notified / Non-Notified</label>
    <div class="value">
    ${data.is_notified && data.is_notified !== 'N/A' && data.is_notified !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#c6f1c6; ">${data.is_notified}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Notification Date</label>
    <div class="value">
    ${data?.notification_date && data?.notification_date !== 'N/A' && data?.notification_date !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#ffc089a3; ">${ this.formatDate(data?.notification_date)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Notification Number</label>
    <div class="value">
    ${data.notification_number && data.notification_number !== 'N/A' && data.notification_number !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#a0d8e1; ">${ this.safeHtml(data.notification_number)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
  </div> 
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Meeting Number</label>
    <div class="value">
    ${data.meeting_number && data.meeting_number !== 'N/A' && data.meeting_number !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#7b1a8d47; ">${ this.safeHtml(data.meeting_number)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>
  </div>
   
</div>

<!-- ================= ROW 4 ================= -->
<div class="row"> 
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Year of Introduction</label>
    <div class="value">
    ${ data.year_of_introduction && data.year_of_introduction !== 'N/A' &&  data.year_of_introduction !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#c6f1c6;  ">${ this.safeHtml(data.year_of_introduction)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Select Type</label>
    <div class="value">
    ${data.select_type && data.select_type !== 'N/A' && data.select_type !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#ffc089a3;  ">${ data.select_type}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
   </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Developed By</label>
    <div class="value">
    ${data.developed_by && data.developed_by !== 'N/A' && data.developed_by !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#a0d8e1; ">${ this.safeHtml(data.developed_by)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div> 
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Released by</label>
    <div class="value">
    ${data.released_by && data.released_by !== 'N/A' && data.released_by !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#7b1a8d47;  ">${ data.released_by}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
    </div> 

   
</div>

<!-- ================= ROW 5 ================= -->
<div class="row">
   
   
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">State of Release</label>
    <div class="value">
    ${data.state_name && data.state_name !== 'N/A' && data.state_name !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#c6f1c6; ">${ this.safeHtml(data.state_name)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Recommended State(s) for Cultivation</label>
    <div class="value">
    ${states && states !== 'N/A' && states !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#ffc089a3;  border-radius: 12px; padding:5px">${ this.safeHtml(states)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
   </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Agro-Ecological Regions</label> 
    <div class="value">
    ${data.agro_ecological_regions && data.agro_ecological_regions !== 'N/A' && data.agro_ecological_regions !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#a0d8e1;  border-radius: 12px; padding:5px">${ this.safeHtml(data.agro_ecological_regions)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
   </div> 
   <div class="col-3 field">
    <label class=" bold-black font-bold-header">Category</label>
    <div class="value">
    ${categoriesHtml1 && categoriesHtml1 !== 'N/A' && categoriesHtml1 !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#7b1a8d47;  border-radius: 12px; padding:5px">${ this.safeHtml(categoriesHtml1)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>  
  </div>
</div>

<!-- ================= ROW 6 ================= -->
<div class="row">
   
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Climate Resilience</label>
    <div class="value">
    ${climateResilience && climateResilience !== 'N/A' && climateResilience !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#c6f1c6;  border-radius: 12px; padding:5px">${ this.safeHtml(climateResilience)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div> 
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Yield Range (Qt/Ha)</label>
    <div class="value">
    ${yieldRange && yieldRange !== 'N/A' && yieldRange !== 'NA'
    ? `<div class="value badge  bold-black region-badge font-bold" style="background:#ffc089a3;  ">${ yieldRange}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>
   </div>
   <div class="col-3 field">
    <label class=" bold-black font-bold-header">Type of Maturity (in Days)</label>
     <div class="value">
    ${maturityTypeDisplay && maturityTypeDisplay !== 'N/A' && maturityTypeDisplay !== 'NA'
    ? `<div class="value badge bold-black region-badge font-bold" style="background:#a0d8e1; ">
        ${maturityTypeDisplay || 'NA'}(${data.maturity_type1})
       </div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">
        N/A
       </div>`
    }
  </div>
    </div> 
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Reaction/Tolerance to Major Insect Pests</label>
    <div class="value">
    ${insectPests && insectPests !== 'N/A' && insectPests !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#7b1a8d47;  border-radius: 12px; padding:5px">${this.safeHtml(insectPests)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>
  </div> 
   
   
</div>

<!-- ================= ROW 7 ================= -->
<div class="row">  
   
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">Reaction/Resistance to Major Diseases</label>
    <div class="value">
    ${diseases && diseases !== 'N/A' && diseases !== 'NA'
    ? `<div class="value   bold-black region-badge font-bold" style="background:#c6f1c6;  border-radius: 12px; padding:5px">${this.safeHtml(diseases)}</div>`
    : `<div class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>`
    }
    </div>
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">GI Tagged</label>
    <div class="value">
      ${giTaggedDisplay === 'Yes' 
        ? '<div  class="value badge bold-black region-badge font-bold" style="background:#ffc089a3;">Yes</div>' 
        : giTaggedDisplay === 'No'
          ? '<div  class="value badge bold-black region-badge font-bold" style="background:#ffc089a3;">No</div>'
          : '<div  class="value badge bold-black region-badge font-bold" style="background:#ced5cefa;">N/A</div>'}
    </div>
  </div>
  <div class="col-3 field">
    <label class=" bold-black font-bold-header">IP Protected</label>
    <div class="value">
      ${ipProtectedDisplay === 'Yes'
        ? '<div  class="value badge bold-black font-bold" style="background:#a0d8e1;">Yes</div>'
        : ipProtectedDisplay === 'No'
          ? '<div  class="value badge bold-black font-bold" style="background:#a0d8e1;">No</div>'
          : '<div  class="value badge bold-black font-bold" style="background:#ced5cefa;">N/A</div>'}
    </div>
  </div>
</div>

<!-- ================= ROW 8 ================= -->
<div class="row">
 
  <div class="col-6 field">
    <label>&nbsp;</label>
    <div class="value bold-black">&nbsp;</div>
  </div>
</div>

</div>
`
    });
  }
  
  applyPopupStyle = () => {
    const popup = document.querySelector('.variety-details-popup');
    if (popup) {
      (popup as HTMLElement).style.padding = '0';
    }
    
    const style = document.createElement('style');
    style.textContent = `
      .variety-details {
        font-size: 14px;
        text-align: left;
      }
      
      .variety-details .row {
        display: flex;
        margin-bottom: 10px;
        align-items: center;
      }
      
      .variety-details .col-3 {
        flex: 0 0 25%;
        max-width: 25%;
        padding: 5px 10px;
        box-sizing: border-box;
      }
      
      .variety-details .field {
        margin-bottom: 5px;
      }
      
      .variety-details .field label {
        font-weight: 500;
        font-size: 13px;
        display: block;
        margin-bottom: 3px;
        color: #555;
      }
      

      .variety-details .field .value {
        font-size: 14px;
        color: #000000; /* Black color */
        min-height: 20px;
        word-break: break-word;
      }
      

      .bold-black {
        color: #000000 !important;
        font-weight: 600 !important;
      }
      
      .badge {
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
        display: inline-block;
      }
      
      .badge.green { background:#c6f1c6; color:#006600; }
      .badge.red { background:#f4b4b4; color:#a10000; }
      .badge.purple { background:#e0b3f1; color:#4b0066; }
      .badge.yellow { background:#fff3b0; color:#8a6d00; }
      .badge.blue { background:#b3e6ff; color:#004080; }
      .badge.gray { background:#f0f0f0; color:#808080; }
      
      .swal2-confirm.custom-close-btn {
        background-color: #E97E15 !important;
        color: white !important;
        border: none !important;
        padding: 8px 10px !important;
        border-radius: 4px !important;
        font-weight: 600;
      }
    `;
    document.head.appendChild(style);
  }

  getYearFromDate(dateString: string): string {
    if (!dateString) return 'NA';
    try {
      const date = new Date(dateString);
      return date.getFullYear().toString();
    } catch (error) {
      return 'NA';
    }
  }

  getAgeBadge(notificationDate: string): string {
    const age = this.getVarietyAge(notificationDate);
    
    if (age < 5) {
      return '<span >Less than 5 years</span>';
    } else if (age >= 5 && age <= 10) {
      return '<span >5-10 years</span>';
    } else {
      return '<span >More than 10 years</span>';
    }
  }
  
  safeHtml(text: string): string {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatDate(input: string): string {
    if (!input) return 'NA';
    const date = new Date(input);
    if (isNaN(date.getTime())) return 'NA';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  getMaturityType(key: any): string {
    if (key === undefined || key === null || key === '' || key === 'NA') {
      return 'NA';
    }

    const stringKey = String(key).trim();

    const maturityType = this.maturityTypeMap[stringKey];

    if (maturityType) {
      return maturityType;
    } else {
      return 'NA';
    }
  }

  sortData(pageType: any, column: string) {
    if (pageType === 'variety') {
      const selectedFields = this.getSelectedFields();
      const isColumnSelectable = selectedFields.some((field: any) =>
        field.field_key === column &&
        field.field_key !== 'recommended_states' &&
        field.field_key !== 'disease_resistant_formatted'
      );

      if (!isColumnSelectable) {
        return;
      }
    }

    let data: any;
    if (pageType === 'group') data = this.cropGroupWiseDataList;
    else if (pageType === 'crop') data = this.cropWiseDataList;
    else data = this.varietyWiseDataList;

    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    data.sort((a: any, b: any) => {
      let valueA = a[column] ?? '';
      let valueB = b[column] ?? '';
      const isNumber = !isNaN(+valueA) && !isNaN(+valueB);
      if (isNumber) {
        valueA = +valueA;
        valueB = +valueB;
      } else {
        valueA = valueA.toString().toLowerCase();
        valueB = valueB.toString().toLowerCase();
      }
      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getAllStates(statesArray: any): string {
    if (!statesArray) return 'No states';

    if (typeof statesArray === 'string') {
      return statesArray;
    }

    if (Array.isArray(statesArray)) {
      if (statesArray.length === 0) return 'No states';

      if (statesArray[0] && typeof statesArray[0] === 'object' && statesArray[0].state_name) {
        return statesArray.map((state: any) => state.state_name).join(', ');
      } else if (statesArray[0] && typeof statesArray[0] === 'string') {
        return statesArray.join(', ');
      }
    }
    return String(statesArray);
  }

  getAllDiseases(diseasesArray: any): string {
    if (!diseasesArray) return 'No diseases';

    if (typeof diseasesArray === 'string') {
      return diseasesArray;
    }
    if (Array.isArray(diseasesArray)) {
      if (diseasesArray.length === 0) return 'No diseases';
      if (diseasesArray[0] && typeof diseasesArray[0] === 'object' && diseasesArray[0].name) {
        return diseasesArray.map((disease: any) => disease.name).join(', ');
      } else if (diseasesArray[0] && typeof diseasesArray[0] === 'string') {
        return diseasesArray.join(', ');
      }
    }

    return String(diseasesArray);
  }

  getDiseaseStatus(diseaseData: any): string {
    return this.hasDiseaseResistant(diseaseData) ? 'Yes' : 'No';
  }

  getDiseaseStatusClass(diseaseData: any): string {
    return this.hasDiseaseResistant(diseaseData) ? 'text-success fw-bold' : 'text-danger fw-bold';
  }

  hasDiseaseResistant(diseaseData: any): boolean {
    if (!diseaseData) return false;

    if (this.isArray(diseaseData)) {
      return diseaseData.length > 0 &&
        !(diseaseData.length === 1 &&
          (diseaseData[0] === 'NA' || diseaseData[0] === 'N/A' || !diseaseData[0]));
    }

    if (typeof diseaseData === 'string') {
      return diseaseData !== '' &&
        diseaseData !== 'NA' &&
        diseaseData !== 'N/A' &&
        diseaseData !== 'null' &&
        diseaseData !== 'undefined';
    }

    return !!diseaseData;
  }
  applyDividerStyle() {
    const style = document.createElement('style');
    style.innerHTML = `
      .divider {
        height: 1px;
        background-color: #e0e0e0;
        margin: 10px 0;
        width: 100%;
      }
      
      .field-divider {
        border-bottom: 1px solid #e0e0e0;
        margin-bottom: 10px;
        padding-bottom: 10px;
      }
    `;
    document.head.appendChild(style);
  }
  searchFilter(buttonType: any) {
    if (this.ngFrom.invalid) {
      this.ngFrom.markAllAsTouched();
      return;
    }

    if (buttonType == 'group') {
      this.getCropGroupWiseList();
    } else {
      this.getVarietyWiseList(this.group_code, this.crop_code);
    }
  }

  resetFilter(buttonType: any) {
    this.ngFrom.reset({
      year_to: 'ALL',
      year_from: 'ALL',
      selected_group_filter: 'ALL',
      selected_group_filter_variety: 'ALL',
    });

    if (buttonType == 'group') {
      this.currentLevel = 'group';
      this.getCropGroupWiseList();
    } else {
      this.currentLevel = 'variety';
      this.getVarietyWiseList(this.group_code, this.crop_code);
    }
  }
  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }
  hasClimateResilience(climateData: any): boolean {
    if (!climateData) return false;
    if (this.isArray(climateData)) {
      return climateData.length > 0 &&
        !(climateData.length === 1 &&
          (climateData[0] === 'NA' || climateData[0] === 'N/A' || !climateData[0]));
    }
    if (typeof climateData === 'string') {
      return climateData !== '' &&
        climateData !== 'NA' &&
        climateData !== 'N/A' &&
        climateData !== 'null' &&
        climateData !== 'undefined';
    }
    return !!climateData;
  }
  getClimateResilienceStatusClass(climateData: any): string {
    return this.hasClimateResilience(climateData) ? 'text-success fw-bold' : 'text-danger fw-bold';
  }
  
  showVarietiesFromCrop(group_code: any, crop_code: any) {
  this.ngFrom.patchValue({
    selected_group_filter_variety: group_code || 'ALL'
  }, { emitEvent: false });
  
  this.getVarietyWiseList(group_code, crop_code);
}

  onGroupFilterChange() {
    const selectedGroupCode = this.ngFrom.get('selected_group_filter')?.value;
    if (selectedGroupCode === 'ALL') {
      this.group_code = this.originalGroupCode;
    } else {
      this.group_code = selectedGroupCode;
    }
    this.getCropWiseListForSelectedGroup();
  }

  loadAllGroupsForDropDown() {
    const payload = {
      user_type: this.user_type,
      group_code: '',
      seasons: []
    };

    this.service.postRequestCreator('get-data-group-code-wise-report-one', '', payload)
      .subscribe({
        next: (res: any) => {
          if (res?.EncryptedResponse?.status_code === 200) {
            this.CompleteCropGroupForDropDown = res?.EncryptedResponse?.data?.data || [];
          } else {
            this.CompleteCropGroupForDropDown = [];
          }
        },
        error: (err) => {
          console.error('Error loading groups:', err);
          this.CompleteCropGroupForDropDown = [];
        }
      });
  }

  onVarietyGroupFilterChange() {
  const selectedGroupCode = this.ngFrom.get('selected_group_filter_variety')?.value;
  this.selectedGroupForVarietyFilter = selectedGroupCode;
  
  if (selectedGroupCode === 'ALL') {
    this.group_code = null;
    this.crop_code = null;
    this.selectedGroupName = 'All Crop Groups';
  } else {
    this.group_code = selectedGroupCode;
    this.crop_code = null;
    const selectedGroup = this.allGroupData.find(group => group.group_code === selectedGroupCode);
    if (selectedGroup) {
      this.selectedGroupName = selectedGroup.group_name;
    }
  }
  
  this.getVarietyWiseListWithFilter();
}
  getVarietyWiseListWithFilter() {
  const selectedGroupCode = this.ngFrom.get('selected_group_filter_variety')?.value;
  
  if (selectedGroupCode && selectedGroupCode !== 'ALL') {
    this.getVarietyWiseList(selectedGroupCode, null);
  } else {
    this.getVarietyWiseList(null, null);
  }
}

  showAllVarieties() {
  this.ngFrom.reset({
  filed_data: [],
  year_from: '',
  year_to: '',
  selected_seasons: [],
  selected_group_filter_variety: 'ALL'
});
this.ngFrom.controls['global_search'].setValue('');
  this.currentLevel = 'variety';
  this.group_code = null;
  this.crop_code = null;
  this.selectedGroupName = 'All Crop Groups';
  this.ngFrom.patchValue({
    selected_group_filter_variety: 'ALL',
    global_search: ''
  }, { emitEvent: false });
  this.getVarietyWiseList(null, null);
}

}