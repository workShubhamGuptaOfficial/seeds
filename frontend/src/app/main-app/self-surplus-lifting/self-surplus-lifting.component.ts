import { Component, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Item } from '@syncfusion/ej2-angular-pdfviewer';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { sample } from 'rxjs';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { MasterService } from 'src/app/services/master/master.service';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
interface InventoryItem {
  lotNo: string;
  tagNo: string;
  weight: number;
}
export interface SpaDetails {
  name: string;
  details: {
    no_of_bags: string;
    lot_quantity: number;
    reason: string;
  };
  bill_amount: number | string;
  bill_no: string;
  lifting_id: boolean;
}

export interface Spa {
  spa_id: number;
  spa_name: string;
  spa_short_name: string;
  spa_short_id: number;
  mobile_number: string;
  address: string;
  email: string;
}
export interface Bsp2Details {
  lot_number: string;
  lot_quantity: number;
  no_of_bags: number;
  bag_details: string;
  area_shown: string;
  godown_no: string;
}

export interface DummyData {
  variety_name: string;
  line_variety_name: string;
  bsplength: number;
  bsp2_Deteials: Bsp2Details[];
}


@Component({
  selector: 'app-self-surplus-lifting',
  templateUrl: './self-surplus-lifting.component.html',
  styleUrls: ['./self-surplus-lifting.component.css']
})

export class SelfSurplusLiftingComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm: FormGroup = new FormGroup([]);
  inventoryYearData: any;
  inventorySeasonData: any;
  inventoryVarietyData: any;

  datatodisplay = [];
  isSearch: boolean;
  isRadioSelected = false; 
  visibleTable: boolean = false;
  hybrid: boolean = false;
  isCrop: boolean;
  showTab: boolean;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  inventoryData = [];
  // dropdownSettings: IDropdownSettings = {};
  // dropdownSettings2: IDropdownSettings = {};
  // dropdownSettings3: IDropdownSettings = {};
  // dropdownSettings4: IDropdownSettings = {}
  // dropdownSettings5: IDropdownSettings = {}

  // dropdownSettingsVariety: IDropdownSettings = {};
  // allData: any;
  allSpaData = [
    { spa_name: 'SPA 1' },
    { spa_name: 'SPA 2' },
    { spa_name: 'SPA 3' }
  ];
  dropdownSettings = {
    singleSelection: false,
    idField: 'tag_no',
    textField: 'tag_no',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };
  dropdownSettings1 = {
    singleSelection: false,
    idField: 'id',
    textField: 'charges',
    itemsShowLimit: 3,
    allowSearchFilter: true,
  };
  dropdownSettings6 = {
    singleSelection: true,
    idField: 'line_variety_code',
    textField: 'line_variety_name',
    // closeDropDownOnSelection: true,
    allowSearchFilter: true
  };
  dropdownSettings3 = {
    singleSelection: false,
    idField: 'indentor_id',
    textField: 'indentor_name',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };
  dropdownSettings4 = {
    singleSelection: true,
    idField: 'spa_code',
    textField: 'spa_name',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };
  dropdownSettingsVariety = {
    singleSelection: false,
    idField: 'variety_code',
    textField: 'variety_name',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };
  dropdownSettings5 = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    itemsShowLimit: 5,
    allowSearchFilter: true
  };
  paymentMethod = [
    {
      value: 'Demand Draft',
      name: 'Demand Draft'
    },
    {
      value: 'Cash',
      name: 'Cash'
    },
    {
      value: 'Online',
      name: 'Online'
    }
  ]
  additionalCharges = [
    { id: 1, charges: "Mou charges" },
    { id: 2, charges: "License fee" },
    { id: 3, charges: "PPV fee" },
    { id: 4, charges: "Royalty" },
    { id: 5, charges: "Transportation" },
    { id: 6, charges: "Postage" },
    { id: 7, charges: "Packing" },
    { id: 8, charges: "Other" },
  ];
  spalistSecond = [...this.allSpaData];
  // dropdownSettings1 = {
  //   singleSelection: false,
  //   idField: 'id',
  //   textField: 'charges',
  //   selectAllText: 'Select All',
  //   unSelectAllText: 'Unselect All',
  //   itemsShowLimit: 2,
  //   allowSearchFilter: true,
  //   maxHeight: 70,
  // };
    
  dropdownTagSettings2: IDropdownSettings = {};
  dropdownSettingsTests: IDropdownSettings = {};
  dropdownSettingsTag: IDropdownSettings = {};
  selectedItems: any;
  dropdownList = [];
  isDivVisible1: boolean = true;
  isDivVisible: boolean = false;
  dropdownList1: any;
  productionType: any;
  response1: any; 
  response3: any;
  response2: any;

  // additionalCharges = [
  //   { id: 1, charges: "Mou charges" },
  //   { id: 2, charges: "License fee" },
  //   { id: 3, charges: "PPV fee" },
  //   { id: 4, charges: "Royalty" },
  //   // { id: 5, charges: "Other" },
  // ];
  dropdownList2 = [];
  dropdownList3 = [];
  dropdownList4 = [];
  isDisabled: boolean = true;
  searchClicked = false;
  searchClicked1 = false;
  yearOfIndent: any;
  seasonlist: any;
  cropName: any;
  cropNameSecond: any;
  visibleMouCharges: boolean = false;
  visibleOtherCharges: boolean = false;
  visibleLicenceCharges: boolean = false;
  visibleppvCharges: boolean = false;
  visiblerltCharges: boolean = false;
  selectedOption;
  tagNoArrayData: any = [];
  allData3;
  allData: any;
  // dropdownSettings: IDropdownSettings = {};

  Statuslist = [
    {
      Status: 'All'
    },
    {
      Status: 'Generated'
    },
    {
      Status: 'Not Generated'
    }
  ]

  showTable = false;
  showTable1 = false;
  showTable2 = false;
  varietyCategories: any[];
  addVarietySubmission: any[];
  varietyList: any;
  dummyData;
  // dummyData: { variety_id: string; variety_name: string; indent_quantity: number; bsp2Arr: any[]; }[];
  selectCrop: any;
  selectlab: any;
  selectlab1: any;
  selecttreat: any;
  selecttreat1: any;
  selectCrop_group_code: any;
  selectlab_group_code: any;
  selectlab1_group_code: any;
  crop_name_data: any;
  lab_data: any;
  treat_data: any;
  selectCrop_group: string;
  selectlab_group: string;
  selectlab1_group: string;
  selecttreat_group: string;
  selecttreat1_group: string;
  crop_text_check: string;
  lab_text_check: string;
  lab1_text_check: string;
  treat_text_check: string;
  treat1_text_check: string;
  croupGroup: any;
  selectCrop_crop_code: any;
  selectlab_lab_code: any;
  selectlab1_lab_code: any;
  selecttreat_treat_code: any;
  selecttreat1_treat_code: any;
  labs_data: any;
  treats_data: any;
  selectedTable: string;
  formGroup: FormGroup;
  checkboxChecked: boolean = false;
  seedProcessRegisterDta: any;
  carry_over_status: any;
  seedProcessRegisterDataList: any;
  runningNo: any;
  sppCode: any;
  AESKey: string = environment.AESKey;

  // new variable created may 30
  lotDetailsArray: any = [];
  cropDataList: any;
  lotNoDetailsData: any;
  liftingDetails: any;
  tagNoDetailsData: any;
  variety_code: any;
  state_code: any;
  indentorId: any;
  spaId: any;
  variety_line_code: any;
  varietyData;
  bagData = [];
  varietyPricelist = [];
  perUnitPrice: number;
  unit: string;
  // reasonData: any;
    reasonData = [
      {
        "id": 1,
        "comment": "Production Deficit"
      },
      {
        "id": 2,
        "comment": "Surplus Production"
      },
    ];
    
  variety_name: any;
  indentor_name: any;
  spaName: any;
  allocated_quantity: any;
  breederStack: any;
  totalAmount: any;
  payment_method: any;
  amount: any;
  isDisableNormalReallocate: boolean;
  isDisableNormal: boolean;
  isDisableDelay: boolean;
  isDisableNational: boolean;
  isDisableDirect: boolean;
  isDisableNormalSurplus: boolean;
  varietyListofBsp2list: any;
  selectVariety: any;
  response: any;
  Variety: any;
  VarietySecond: any;
  VarietyList1: any;
  VarietyList: any;
  selectDistrict: any;

  districtData = [
    {
      "district_name": "Bhopal"
    },
    {
      "district_name": "Indore"
    },
    {
      "district_name": "Jabalpur"
    },
    {
      "district_name": "Gwalior"
    },
    {
      "district_name": "Ujjain"
    }
  ]


  // districtData: any;
  districtListSecond: any;
  selectSpa: any;
  // allSpaData: any; 
  showOtherInputBox: boolean;
  showOtherInput: boolean;
  isEditMode: any;
  otherSpaName: any;
  varietyListSecond: any;
  dropdownList21: any;
  dropdownList22: any;
  address: any;
  mobile_number: any;
  varietyData1: any[];
  isDisableNormalTemp: boolean;
  indenter_id1: any; 
  isSelfSurplusIndent: boolean;
  isUnique: boolean;
  visibleTransportCharges: boolean;
  visiblePackingCharges: boolean;
  visiblePostageCharges: boolean;
  loggedUserId: any;
  varietycount: number;
  totallifting: number;
  varietyLineData: any[];
  districtDataSecond: any;
  dropdownList22Second: any;
  selectedvarietytype: any;
  hybridvariety: boolean;
  // Method to handle file input change event
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const csv = e.target.result;
        this.parseCSV(csv);
      };
      reader.readAsText(file);
    }
  }

  // Method to parse CSV data
  parseCSV(csv: string) {
    const lines = csv.split('\n');
    const result = [];
    const headers = lines[0].split(',');

    for (let i = 1; i < lines.length; i++) {
      const obj: any = {};
      const currentline = lines[i].split(',');

      for (let j = 0; j < headers.length; j++) {
        obj[headers[j]] = currentline[j];
      }
      result.push(obj);
    }
  }
  selectTable(table: string) {
    this.selectedTable = table;
  }
  constructor(private productioncenter: ProductioncenterService,
    private masterService: MasterService, private productionService: ProductioncenterService, private service: SeedServiceService, private fb: FormBuilder, private formBuilder: FormBuilder, private _productionCenter: ProductioncenterService, private router: Router, private route: Router,
    private renderer: Renderer2
  ) {
    this.createForm();
    this.formGroup = this.formBuilder.group({
      checkboxOption: [false]
    });

  }
  onCheckboxChange(event: any) {
    this.checkboxChecked = event.target.checked;
  }

  selectedTreatment: string = '';
  selectedTreatment1: string = '';
  selectedTreatment2: string = '';
  selectedTreatment3: string = '';
  selectedTreatment4: string = '';
  selectedTreatment5: string = '';
  selectedTreatment6: string = '';

  selectedTreatment7: string = '';
  selectedTreatment8: string = '';
  chemicalName: string = '';
  placeholderText: string = '';

  updatePlaceholder() {
    this.placeholderText = this.chemicalName ? `Chemical Name: ${this.chemicalName}` : 'Enter chemical name';
  }
  createForm() {
    this.ngForm = this.fb.group({
      year: [''],
      season: [''],
      Status: [],
      indentor_id: [],
      cropName: [''],
      crop_text: [''],
      search_click: [''],
      testing_lab_id: [''],
      variety: [''],
      variety_level_2: [''],
      variety_code: [''],
      variety_line: [''],
      selectSpa: [''],
      indent_qnt: ['', []],
      otherInput: [''],
      state_text: [''],
      district_text: [''],
      variety_text: [''],
      spa_code: [''],
      spa_id: [''],
      spa_text: [''],
      variety_notification_year: [''],
      state: [''],
      state_code: [''], 
      address: [''],
      district: [''],
      mobile_no: ['', [Validators.pattern(/^[6-9]\d{9}$/)]],
      // email: ['', [Validators.required, Validators.pattern("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[A-Za-z]{2,4}$")]],
      otherSpaName: [''],
      otherSpaMobile: [''],
      // otherSpaEmail: [''],
      otherSpaEmail: ['', [Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/)]],
      otherSpaAddress: [''],
      reason_id: [''],
      dd_no: [''],
      variety_line_code: [''],
      crop_code: [''],
      variety_array: [''],
      indenter_array: [''],
      indenter_array1: [''],
      spa_array: [''],
       mou_amt: [''],
      mougst_amt: [''],
      mougst_amt_total: [''],
      totalgst_per: [0],
      totalgst_amt: [''],
      ppvgst_amt: [''],
      rltgst_amt: [''],
      rltgst_amt_total: [''],
      licence_amt: [''],
      licencegst_amt: [],
      licencegst_amt_total: [],
      ppv_amt: [],
      rlt_amt: [],
      other_charge: [],
      oth_amt: [],
      othgst_amt: [],
      othgst_amt_total: [],
      transport_amt: [''],
      transportgst_amt: [''],
      transportgst_amt_total: [''],
      postage_amt: [''],
      postagegst_amt: [''],
      postagegst_amt_total: [''],
      packing_amt: [''],
      packinggst_amt: [''],
      packinggst_amt_total: [''],
      other_amt: [''],
      othergst_amt: [''],
      othergst_amt_total: [''],
      total_amt: [],
      grand_total_amt: [],
      final_grand_total_amt: [],
      ppvgst_amt_total: [],
      draft: [''],
      other_amt_text: [""],
      total_final_amount: [],
      inventoryItems: this.fb.array([
        // this.inventoryItemsForms()
      ]),
      inventory_item_array: this.fb.array([
        // this.inventoryItemsArrayForms(),
      ]),
      selectedCharges: [],
    })
    this.ngForm.controls['season'].disable();
    this.ngForm.controls['crop_text'].disable();
    this.ngForm.controls['search_click'].disable();
    this.ngForm.controls['totalgst_amt'].disable();
    this.ngForm.controls['year'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.hybridvariety = false;
        this.isDivVisible = false;
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false; 
        // this.searchClicked2 = false;
        this.ngForm.controls['season'].enable();
        this.ngForm.controls['season'].setValue('');
        this.ngForm.controls['crop_text'].disable();
        this.ngForm.controls['search_click'].disable(); 
        this.variety_code = ''
        this.selectCrop = "";
        this.selectVariety='' 
        this.ngForm.controls['indenter_array'].setValue([], { emitEvent: false });
        this.cropName=[]
        this.cropNameSecond=[]
        // this.generateSampleSlipData.clear();
        this.liftingSeasonData();
      }
    });

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.hybridvariety = false;
        this.isDivVisible = false;
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        // this.searchClicked2 = false;
        this.ngForm.controls['crop_text'].enable();
        this.ngForm.controls['search_click'].disable();
        // this.generateSampleSlipData.clear();
        this.cropName=[]
        this.cropNameSecond=[]
        this.selectCrop = ""; 
        this.ngForm.controls['indenter_array'].setValue([], { emitEvent: false });
        this.selectVariety=''
        this.variety_code = '';
        this.liftingCropData();
      }
    });

    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isDivVisible = false;
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        // this.searchClicked2 = false;
        this.ngForm.controls['search_click'].enable();
        this.cropName = this.cropNameSecond
        let response = this.cropName.filter(x => x.crop_name.toLowerCase().includes(newValue.toLowerCase()))
        this.cropName = response
      }
    });
    // this.ngForm.controls['variety_text'].valueChanges.subscribe(item => {
    //   if (item) {
    //     this.varietyData = this.varietyListSecond.filter(x =>
    //       x.variety_name.toLowerCase().includes(item.toLowerCase())
    //     );
    //   } else {
    //     this.varietyData = [...this.varietyListSecond]; // Reset to the full list
    //   }
    // });
    this.ngForm.controls['variety_text'].valueChanges.subscribe(item => {
      if (item) {
        let variertyFilterData = this.varietyData1.filter(x =>
          x.variety_name.toLowerCase().includes(item.toLowerCase())
        );
        this.varietyData1 = variertyFilterData;
      } else {
        this.varietyData1 = [...this.varietyListSecond]; // Reset to the full list
      }
    });
    this.ngForm.controls['district_text'].valueChanges.subscribe(item => {
      if (item) {
        let districtFilterData = this.districtData.filter(x =>
          x.district_name.toLowerCase().includes(item.toLowerCase())
        );
        this.districtData = districtFilterData;
      } else {
        this.districtData = [...this.districtDataSecond]; // Reset to the full list
      }
    });// Reset the dropdown data
    this.ngForm.controls['spa_text'].valueChanges.subscribe(item => {
      if (item) { 
        let spaFilterData = this.dropdownList22.filter(x =>
          x.spa_name.toLowerCase().includes(item.toLowerCase())
        );
        this.dropdownList22 = spaFilterData;
      } else {
        this.dropdownList22 = [...this.dropdownList22Second]; // Reset to the full list
      }
    });
    this.ngForm.controls['variety_level_2'].valueChanges.subscribe(newValue => {
      this.variety_code = '';
      // this.getPageData()
    });
    this.ngForm.controls['variety_array'].valueChanges.subscribe(newValue => {
      // this.variety_code='';
      this.liftingTableData()
    });
    this.ngForm.controls['indenter_array'].valueChanges.subscribe(newValue => {
      this.liftingTableData()
    });
    this.ngForm.controls['spa_array'].valueChanges.subscribe(newValue => {
      this.liftingTableData()
    });

    // this.ngForm.controls['district'].valueChanges.subscribe(newvalue => {
    //   if (newvalue) {
    //     this.ngForm.controls['selectSpa'].reset('');
    //     this.ngForm.controls['otherInput'].reset('');
    //     this.showOtherInputBox = false;
    //     this.ngForm.controls['selectSpa'].enable();
    //     this.getSpaData(newvalue);
    //   }
    // })
  }
  get bspc(): FormArray {
    return this.ngForm.get('bspc') as FormArray;
  }
  get inventoryItems(): FormArray {
    return this.ngForm.get('inventoryItems') as FormArray;
  }
  get inventory_item_array(): FormArray {
    return this.ngForm.get('inventory_item_array') as FormArray;
  }


  ngOnInit(): void {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.sppCode = data.code;
    this.liftingYearData();
    // this.getIndenter();
    // this.getBsp2ListVariety();
    // this.getPageData();

    // this.liftingTableData(null); 
    this.calculateGrandTotal();
      
  }
  liftingselfVariety() {
    const route = "get-lifting-self-variety";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.varietyListSecond = res.EncryptedResponse.data || []; // Update full list here
        this.varietyData1 = [...this.varietyListSecond]; // Use it as the filtered list
      } else {
        this.varietyListSecond = [];
        this.varietyData = [];
      }
    });
  }
  liftingselfVarietyLine() {
    const route = "get-lifting-self-variety-line";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        variety_code: this.ngForm.controls['variety_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.varietyLineData = res.EncryptedResponse.data || []; 
         this.hybrid = true
      } else {
        this.varietyLineData = []; 
         this.hybrid = true
      }
    });
  }
  inventoryItemsArrayForms() {
    let temp = this.fb.group({
      tag_no: ['',],
      lot_no: ['',],
      lot_id: [''],
      // bag_weight: ['100',],
      // no_of_bags: ['50',],
      bag_weight: [''],
      no_of_bags: [''],
      qnt_of_lifting: [''],
      mrp_per_unit: [''],
      total_amt: [''],
      tag_data: [''],
      // tag_data:['']
    });
    return temp;
  }

  inventoryItemsForms() {
    let temp = this.fb.group({
      tag_no: ['',],
      lot_no: ['',],
      bag_weight: [''],
      no_of_bags: [''],
      qnt_of_lifting: [''],
      mrp_per_unit: [''],
      total_amt: [''],
      lot_id: [''],
      tag_no_details_data: [''],
      bag_size: [''],
      tag_data: ['']
    });
    return temp;
  }
   getSelectedBagSizes(index: number): number[] {
      const inventoryArray = this.ngForm.get('inventoryItems') as FormArray;
      const row = inventoryArray.at(index).value;
  
      const selectedTags = row.tag_no || [];
      const allTagsData = row.tag_no_details_data || [];
  
      const bagSizes: number[] = [];
  
      selectedTags.forEach((selectedTag: any) => {
        const found = allTagsData.find((t: any) => t.tag_no === selectedTag.tag_no);
        if (found && found.bag_size) {
          bagSizes.push(found.bag_size);
        }
      });
  
      return bagSizes;
    }
  getPageData() {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    this._productionCenter.postRequestCreator("lifting-surplus-breeder-stock-details", {

      // pageSize: 100,
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value ? this.ngForm.controls['crop_code'].value : '',
        user_id: UserId ? UserId.toString() : '',
        variety_code: this.ngForm.controls['variety_level_2'].value ? this.ngForm.controls['variety_level_2'].value : '',
        // crop_group: (this.ngForm.controls["crop_group"].value),
        // crop_name: this.ngForm.controls["crop_name"].value,
        // variety_name: this.ngForm.controls["variety_name"].value,
        // variety_name_filter: this.ngForm.controls['variety_name_filter'].value ? this.ngForm.controls['variety_name_filter'].value : '',
        // user_id: this.userId.id
      }
    }).subscribe((apiResponse: any) => {
      if (apiResponse !== undefined
        && apiResponse.EncryptedResponse !== undefined
        && apiResponse.EncryptedResponse.status_code == 200) {
        this.dummyData = apiResponse.EncryptedResponse.data;
        // console.log('Dummy Data:', this.dummyData);
      }

    });

  }
  // getSpaData(spaCode: any) {
  //   const route = "getSpaList";
  //   const param = {
  //     "state_id": this.ngForm.controls['state'].value,
  //   }
  //   this.productioncenter.postRequestCreator(route, param, null).subscribe(data => {
  //     if (data.status === 200) {
  //       this.allSpaData = data && data.data? data.data: '';
  //       this.spalistSecond = this.allSpaData;
  //       // if (this.isEditMode) {
  //       //   const foundSpa = this.allSpaData.find(spa => spa.spa_code == spaCode);
  //       //   if (foundSpa) {
  //       //     this.ngForm.controls['selectSpa'].patchValue(foundSpa.spa_code);
  //       //   }
  //       // }
  //     }
  //   })
  // }
  liftingTableData(data = null): void {
    const route = "get-self-lifting-table-data";
    let variety = this.ngForm.controls['variety_array'].value;
    let indentor = this.ngForm.controls['indenter_array'].value;
    let spaArray = this.ngForm.controls['spa_array'].value;
    let selfIndentVarietyList = [];
    let indentorData = [];
    let spaData = []
    if (variety && variety.length > 0) {
      variety.forEach((el => {
        selfIndentVarietyList.push(el && el.variety_code ? el.variety_code : '')
      }))
    }
    if (indentor && indentor.length > 0) {
      indentor.forEach((el => {
        indentorData.push(el && el.indentor_id ? el.indentor_id : '')
      }))
    }
    if (spaArray && spaArray.length > 0) {
      spaArray.forEach((el => {
        spaData.push(el && el.spa_code ? el.spa_code : '')
      }))
    }

    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        // variety_id: varietyData && varietyData.length > 0 ? varietyData : '',
        variety_code: selfIndentVarietyList && selfIndentVarietyList.length > 0 ? selfIndentVarietyList : '',
        indenter_id: indentorData && indentorData.length > 0 ? indentorData : "",
        spa_code: spaData && spaData.length ? spaData : '',
        "production_type": this.productionType

      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        let response = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : "";
        const outputArray = response.map(item => ({
          variety_id: item.variety_id,
          variety_name: item.variety_name,
          variety_code: item.variety_code,
          variety_line_code: item.variety_line_code,
          m_crop_variety: item.m_crop_variety,
          allocation_to_indentor_for_lifting_seed_production_cnter: {
            id: item.allocation_to_indentor_for_lifting_seed_production_cnter.id,
            spas: item.spas,
            indent: item.allocation_to_indentor_for_lifting_seed_production_cnter.indent,
            user: item.allocation_to_indentor_for_lifting_seed_production_cnter.user
          }
        }));
        let transformedData = {};

        // Iterate through each object in the original data
        outputArray.forEach(item => {
          // Extract variety_id to use as key
          let varietyId = item.variety_id;

          // Check if this variety_id already exists in transformedData
          if (!transformedData[varietyId]) {
            // If not, initialize it with an array containing the first item
            transformedData[varietyId] = {
              ...item,
              allocation_to_indentor_for_lifting_seed_production_cnter: [item.allocation_to_indentor_for_lifting_seed_production_cnter]
            };
          } else {
            // If exists, push the allocation_to_indentor_for_lifting_seed_production_cnter to the array
            transformedData[varietyId].allocation_to_indentor_for_lifting_seed_production_cnter.push(item.allocation_to_indentor_for_lifting_seed_production_cnter);
          }
        });

        // Convert transformedData object back to array format
        let result = Object.values(transformedData);
        if (result && result.length > 0) {
          result.forEach(el => {
            el['allocation_to_indentor_for_lifting_seed_production_cnter'] = el['allocation_to_indentor_for_lifting_seed_production_cnter'].filter((arr, index, self) =>
              index === self.findIndex((t) => (t.indent === arr.indent)))

          })
        }

        if (result && result.length > 0) {
          result.forEach(el => {
            el['totoalSpas'] = []
          })
          result.forEach(el => {
            el['allocation_to_indentor_for_lifting_seed_production_cnter'].forEach((val => {
              el['totoalSpas'].push(...val.spas)
            }))
          })
        }
        // if(result && result.length>0){
        //   result.forEach(el=>{
        //         el['allocation_to_indentor_for_lifting_seed_production_cnter'] = el['allocation_to_indentor_for_lifting_seed_production_cnter'].filter((arr, index, self) =>
        //     index === self.findIndex((t) => (t.indent === arr.indent )))

        //   })
        // }
        // console.log('result', result)
        // this.allData = result;

        this.allData = response;

        // if (this.searchClicked1 === true && this.searchClicked2 === true) {
        //   console.log("12 cli");
        //   this.allData = result;
        // } else if (this.searchClicked2 === true) {
        //   console.log("11 cli");
        //   this.allData = response;
        // }


        // this.allData = response;
        let filerData = []
        // if(data){
        //   this.liftingDetails =  res.EncryptedResponse.data.filter(ele=>ele.Variety===data.Variety) || [];
        //   this.ngForm.controls['variety_code'].setValue(this.liftingDetails && this.liftingDetails[0] && this.liftingDetails[0].variety_code)       
        //   this.allData = res.EncryptedResponse.data || [];       
        // }else{
        //   this.allData = res.EncryptedResponse.data || [];
        //  
        // }

      } else {
        this.allData = [];
      }
    }, error => {
      console.error('API Error:', error);
      this.allData = [];
    });
  }
  // liftingTableData(data = null): void {
  //   const route = "get-lifting-surplus-breeder-stock-details";
  //   let variety = this.ngForm.controls['variety_array'].value;
  //   let indentor = this.ngForm.controls['indenter_array'].value;
  //   let spaArray = this.ngForm.controls['spa_array'].value;
  //   let varietyData = [];
  //   let indentorData = [];
  //   let spaData = []
  //   if (variety && variety.length > 0) {
  //     variety.forEach((el => {
  //       varietyData.push(el && el.variety_id ? el.variety_id : '')
  //     }))
  //   }
  //   if (indentor && indentor.length > 0) {
  //     indentor.forEach((el => {
  //       indentorData.push(el && el.indent_of_breeder_id ? el.indent_of_breeder_id : '')
  //     }))
  //   }
  //   if (spaArray && spaArray.length > 0) {
  //     spaArray.forEach((el => {
  //       spaData.push(el && el.spa_code ? el.spa_code : '')
  //     }))
  //   }
  //   // const matchedSPAs = [];
  //   // if (spaData && spaData.length > 0) {
  //   //   // this.allData.forEach(el=>)    
  //   //   this.allData.forEach(variety => {
  //   //     variety.allocation_to_indentor_for_lifting_seed_production_cnter.forEach(indentor => {
  //   //       indentor.spas.forEach(spa => {
  //   //         if (spaData.includes(spa.spa_code)) {
  //   //           matchedSPAs.push(indentor.indent);
  //   //         }
  //   //       });
  //   //     });
  //   //   });
  //   // }

  //   const param = {
  //     search: {
  //       year: this.ngForm.controls['year'].value,
  //       season: this.ngForm.controls['season'].value,
  //       crop_code: this.ngForm.controls['crop_code'].value,
  //       variety_id: varietyData && varietyData.length > 0 ? varietyData : '',
  //       indenter_id: indentorData && indentorData.length > 0 ? indentorData : "",
  //       spa_code: spaData && spaData.length ? spaData : '',
  //       indenter: indentorData && indentorData.length > 0 ? indentorData : '',
  //       is_self: true 
  //     }
  //   };

  //   this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
  //     if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
  //       let response = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : "";
  //       console.log('result',response)
  //       this.allData3 = response;
  //       const outputArray = response.map(item => ({
  //         variety_id: item.variety_id,
  //         variety_name: item.variety_name,
  //         variety_code: item.variety_code,
  //         variety_line_code: item.variety_line_code,
  //         m_crop_variety: item.m_crop_variety,
  //         allocation_to_indentor_for_lifting_seed_production_cnter: {
  //           id: item.allocation_to_indentor_for_lifting_seed_production_cnter.id,
  //           spas: item.spas,
  //           indent: item.allocation_to_indentor_for_lifting_seed_production_cnter.indent,
  //           user: item.allocation_to_indentor_for_lifting_seed_production_cnter.user
  //         }
  //       }));
  //       let transformedData = {};

  //       // Iterate through each object in the original data
  //       outputArray.forEach(item => {
  //         // Extract variety_id to use as key
  //         let varietyId = item.variety_id;

  //         // Check if this variety_id already exists in transformedData
  //         if (!transformedData[varietyId]) {
  //           // If not, initialize it with an array containing the first item
  //           transformedData[varietyId] = {
  //             ...item,
  //             allocation_to_indentor_for_lifting_seed_production_cnter: [item.allocation_to_indentor_for_lifting_seed_production_cnter]
  //           };
  //         } else {
  //           // If exists, push the allocation_to_indentor_for_lifting_seed_production_cnter to the array
  //           transformedData[varietyId].allocation_to_indentor_for_lifting_seed_production_cnter.push(item.allocation_to_indentor_for_lifting_seed_production_cnter);
  //         }
  //       });

  //       // Convert transformedData object back to array format
  //       let result = Object.values(transformedData);
  //       if (result && result.length > 0) {
  //         result.forEach(el => {
  //           el['allocation_to_indentor_for_lifting_seed_production_cnter'] = el['allocation_to_indentor_for_lifting_seed_production_cnter'].filter((arr, index, self) =>
  //             index === self.findIndex((t) => (t.indent === arr.indent)))

  //         })
  //       }

  //       if (result && result.length > 0) {
  //         result.forEach(el => {
  //           el['totoalSpas'] = []
  //         })
  //         result.forEach(el => {
  //           el['allocation_to_indentor_for_lifting_seed_production_cnter'].forEach((val => {
  //             el['totoalSpas'].push(...val.spas)
  //           }))
  //         })
  //       }
  //       if(result && result.length>0){
  //         result.forEach(el=>{
  //               el['allocation_to_indentor_for_lifting_seed_production_cnter'] = el['allocation_to_indentor_for_lifting_seed_production_cnter'].filter((arr, index, self) =>
  //           index === self.findIndex((t) => (t.indent === arr.indent )))

  //         })
  //       }
  //       console.log('result',result)
  //       this.allData = result;
  //       let filerData = []

  //       if(data){
  //         this.liftingDetails =  res.EncryptedResponse.data.filter(ele=>ele.Variety===data.Variety) || [];
  //         this.ngForm.controls['variety_code'].setValue(this.liftingDetails && this.liftingDetails[0] && this.liftingDetails[0].variety_code)       
  //         this.allData = res.EncryptedResponse.data || [];       
  //       }else{
  //         this.allData = res.EncryptedResponse.data || [];

  //       }

  //     } else {
  //       this.allData = [];
  //     }
  //   }, error => {
  //     console.error('API Error:', error);
  //     this.allData = [];
  //   });
  // }
  toggleDiv() { 
    this.isDivVisible = !this.isDivVisible;
    this.toggleSearchFirst(null, null, null)
    this.getIndenter()
  }
  // Function to calculate rowspan
  getRowSpan(data: any): number {
    return data.spas.reduce((acc, currentSpa) => acc + currentSpa.lifting_details.length, 0);
  }
  getSpaRowSpan(spas: any[], spaIndex: number): number {
    let count = 0;
    const currentSpaName = spas[spaIndex].name;

    for (let i = spaIndex; i < spas.length; i++) {
      // Count rows for the same SPA within the same indenter
      if (spas[i].name === currentSpaName) {
        count += spas[i].lifting_details?.length || 1; // Count lifting details or 1 if none
      } else {
        break;
      }
    }

    return count;
  }
  // lotNoData()
  liftingVarietyData(): void {
    const route = "get-lifting-surplus-breeder-variety";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.varietyListSecond = res.EncryptedResponse.data || []; // Update full list here
        this.varietyData = [...this.varietyListSecond]; // Use it as the filtered list


      } else {
        this.varietyListSecond = [];
        this.varietyData = [];
      }
    });

  }
  getIndenter() {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData);
    let UserId = data.id;

    this.masterService.postRequestCreator("indentor-list", null, {
      search: {
        is_self: true
      }
    }).subscribe((apiResponse: any) => {
      if (apiResponse?.EncryptedResponse?.status_code === 200) {
        let allData = apiResponse.EncryptedResponse.data.rows;

        if (allData === undefined) {
          allData = [];
        }

        // Bind the fetched data to the dropdown list
        this.dropdownList21 = allData.map((item: any) => ({
          id: item.user_id,
          state_code: item.state_id,
          itemName: item.agency_name
        }));
        // console.log();
        
        // Patch the indentor_id value from the first item in the response (if exists)
        if (allData.length > 0) {
          const firstIndentorId = allData[0].id; // Get the ID of the first item
          this.ngForm.controls['indentor_id'].patchValue(firstIndentorId); // Patch the ID into the form
          // console.log('Patched Indentor ID:', firstIndentorId);
        } else {
          // console.warn('No indentor data found to patch.');
        }

        // console.log('Indenter List:', this.dropdownList21);
      } else {
        console.error('Error fetching indenter list:', apiResponse);
        this.dropdownList21 = []; // Reset dropdown if there's an error
      }
    });
  }


  getDistrictList(stateCode: number) {
    const param = {
      search: {
        state_code: stateCode
      }
    };

    this.masterService.postRequestCreator('get-district-list', null, param).subscribe(data => {
      // this.districtData = data?.EncryptedResponse?.data || [];
      this.districtDataSecond = data?.EncryptedResponse?.data || [];
      this.districtData =  [...this.districtDataSecond];
      // console.log('District Data:', this.districtData);
    });
  }

  district(item: any) {
    this.selectDistrict = item && item.district_name ? item.district_name : ''
    this.ngForm.controls['district_text'].setValue('', { emitEvent: false })
    this.districtData = [...this.districtDataSecond];
    this.ngForm.controls['district'].setValue(item && item.district_code ? item.district_code : '')
    if (item && item.state_code && item.district_code) {
      this.selectDistrict = item.district_name; // Set the selected district name
      this.liftingselfSPAData(item.state_code, item.district_code); // Fetch SPA data
    } else {
      console.error("Invalid district selected.");
    }
  }
  onVarietySelect(item: any) {
    // console.log('Variety selected:', item);  // Assuming `id` or `value` is the unique identifier
    this.liftingTableData();
  }
  onVarietySelectAll(items: any) {
    // console.log('All varieties selected:', items); // Assuming null means no filtering
    this.liftingTableData();
  }

  liftingIndenterData(): void {
    const route = "get-lifting-surplus-breeder-indenter";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.dropdownList2 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : ''
      } else {
        this.dropdownList2 = [];
      }
    }, error => {
      this.dropdownList2 = [];
    });
  }

  onIndenterSelect(item: any) {
    // console.log('Indenter selected:', item);
    this.liftingTableData();
  }
  // onIndenterSelect1(item: any) {
  //   console.log('Indenter selected:', item);
  //   const stateCode = item.state_code; 
  //   this.indenter_id1=item.id;
  //   console.log("this.indenter_id1",this.indenter_id1);
    

  //   if (stateCode) {
  //     this.getDistrictList(stateCode);
  //   }

  //   this.liftingTableData();
  // }
  onIndenterSelect1(selected: any) {
    const fullItem = this.dropdownList21.find(item => item.id === selected.id);
    // console.log('Full selected item with all fields:', fullItem);
  
    this.indenter_id1 = fullItem?.id;
    // console.log('Full selected item intenterid:', this.indenter_id1);
    if (fullItem?.state_code) {
      this.getDistrictList(fullItem.state_code);
    }
  
    // this.liftingTableData();
  }
  onIndenterSelectAll(items: any) {
    // console.log('All indenters selected:', items);
  }
  liftingselfSPAData(state_code: number, district_code: number): void {
    const route = "get-lifting-surplus-breeder-spa-details";
    const param = {
      search: {
        state_code: state_code,
        district_code: district_code
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.dropdownList22Second = res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        this.dropdownList22=[...this.dropdownList22Second]
        // Patch the state_code into the form
        this.ngForm.controls['state_code'].patchValue(state_code);
        // console.log('Patched state_code:', state_code);
      } else {
        console.error('Failed to fetch SPA details or no data available.');
      }
    });
  }


  liftingSPAData(): void {
    
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id 
    const route = "get-lifting-surplus-breeder-spa";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        user_id: UserId ? UserId.toString() : '' 
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.dropdownList3 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
      }
    })
  }

  onSPASelect(item: any) {
    // console.log('SPA selected:', item);
    this.liftingTableData();
  }

  onSPASelectAll(items: any) {
    // console.log('All SPAs selected:', items);
    this.liftingTableData();
  }
  liftingTagNoData1(): void {
    const route = "get-lifting-tag-no";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
        parental_line: this.variety_line_code ? this.variety_line_code : '',
        is_self: true
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.dropdownList4 = (res.EncryptedResponse.data || []).map(item => {
          return { id: item.tag_no, tag_no: item.tag_no, lot_id: item.lot_id, lot_no: item.lot_no, no_of_bags: item.no_of_bags, bag_size: item.bag_size, tag_id: item.tag_id };
        });
      } else {
        this.dropdownList4 = [];
      }
    }, error => {
      this.dropdownList4 = [];
    });
    // console.log(this.dropdownList4, 'this.dropdownList4')
    if (this.dropdownList4 && this.dropdownList4.length > 0) {
      this.dropdownList4 = this.dropdownList4.sort((a, b) => b.tag_id - a.tag_id)
    }
  }
   
  getAvailableLots(currentIndex: number) {
    
        const usedTags = this.getUsedTags();
    
        const selectedLots = this.ngForm.controls['inventoryItems'].value
          .map((item, idx) => idx !== currentIndex ? item.lot_no : null)
          .filter(lot => lot);
    
        return this.lotNoDetailsData.filter(lot => {
    
          const lotKey = lot.lot_no_bag_size;
    
          /** prevent same lot in another input row */
          if (selectedLots.includes(lotKey)) {
            return false;
          }
    
          /** get all tags belonging to this lot */
          const lotTags = this.dropdownList4.filter(tag =>
            tag.lot_no === lot.lot_no &&
            String(tag.bag_size) === String(lot.bag_size)
          );
    
          /** check which tags already used in TABLE */
          const usedLotTags = lotTags.filter(tag =>
            usedTags.includes(tag.tag_no)
          );
    
          /** hide lot if ALL its tags are already used */
          if (lotTags.length > 0 && usedLotTags.length === lotTags.length) {
            return false;
          }
    
          return true;
    
        });
    
  }
  getUsedTags() {
    
        let usedTags: string[] = [];
    
        if (this.inventory_item_array?.controls) {
    
          this.inventory_item_array.controls.forEach(row => {
    
            const tags = row.get('tag_no')?.value;
    
            if (Array.isArray(tags)) {
              tags.forEach(tag => {
                if (tag?.tag_no) usedTags.push(tag.tag_no);
              });
            }
    
          });
    
        }
    
        return usedTags;
    
  }
  tagNoArrayDataRowIndex: number | null = null;
  onTagNoSelect(item: any, i: number) {
      
          /** Reset tag array if user switched rows */
          if (this.tagNoArrayDataRowIndex !== i) {
            this.tagNoArrayData = [];
            this.tagNoArrayDataRowIndex = i;
          }
      
          this.tagNoArrayData.push(item);
      
          let tagArrayData = [];
      
          this.tagNoArrayData.forEach(tag => {
      
            const matchedTag = this.dropdownList4.find(
              t => t.tag_no === tag.tag_no
            );
      
            if (matchedTag) {
              tagArrayData.push(matchedTag.bag_size);
            }
      
          });
      
          /** Set bag size */
          this.ngForm.controls['inventoryItems']['controls'][i]
            .controls['bag_size']
            .setValue(tagArrayData?.[0] || '');
      
          /** Validate bag size */
          if (this.tagNoArrayData.length > 1) {
      
            const uniqueData = [...new Set(tagArrayData)];
      
            if (uniqueData.length > 1) {
      
              this.tagNoArrayData.pop();
      
              Swal.fire({
                title: '<p style="font-size:25px;">Only tags of the same bag size can be selected together.</p>',
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#E97E15'
              });
      
              return;
            }
      
          }
      
          this.isUnique = true;
      
  }
  setTagDataForRow(i: number, selectedLot: any) {
    const row = this.ngForm.controls['inventoryItems']['controls'][i];

    const tagNoDetailsData = this.dropdownList4.filter(item =>
      !this.usedTagNos.includes(item.tag_no)
    )
    .sort((a, b) => a.tag_no.localeCompare(b.tag_no));

    row.controls['tag_no_details_data'].setValue(tagNoDetailsData);
  }

  selectTagDetails(event: any, i: number) {

  const row = this.ngForm.controls['inventoryItems']['controls'][i];

  row.controls['tag_no'].setValue([]);
  row.controls['bag_size'].setValue('');

  this.tagNoArrayData = [];
  this.tagNoArrayDataRowIndex = i;

  const tagNoArray: any[] = [];

  const value = event?.target?.value || '';

  const match = value.match(/^(.*)\s\(([\d.]+)\s*Kg\)$/);

  const lotNo = match?.[1] || '';
  const bagSize = match?.[2] || '';

  const lotDetails = this.lotNoDetailsData.find(
    item =>
      item.lot_no === lotNo &&
      String(item.bag_size) === String(bagSize)
  );

  this.tagNoArrayData.forEach(ele => {
    tagNoArray.push(ele.tag_no);
  });

  if (lotDetails) {

    row.controls['lot_id'].setValue(lotDetails.lot_id || '');

    row.controls['bag_size'].setValue(
      lotDetails.bag_weight
        ? lotDetails.bag_weight
        : lotDetails.bag_size
    );

    // this.setMrpPerUnit(row);

    this.liftingTagNoData(
      lotDetails.lot_id,
      i,
      lotDetails,
      tagNoArray
    );

  } else {

    row.controls['tag_no_details_data'].setValue([]);

  }
  }
  selectTagDetailsold(event: any, i: number) {
    
        const row = this.ngForm.controls['inventoryItems']['controls'][i];
    
        /** Reset row tag + bag size */
        row.controls['tag_no'].setValue([]);
        row.controls['bag_size'].setValue('');
    
        /** Reset tag tracking for this row */
        this.tagNoArrayData = [];
        this.tagNoArrayDataRowIndex = i;
    
        let tagNoArray: any[] = [];
        let tagNoDetailsData: any[] = [];
    
        const value = event?.target?.value || '';
    
        const match = value.match(/^(.*)\s\(([\d.]+)\s*Kg\)$/);
        const lotNo = match?.[1] || '';
        const bagSize = match?.[2] || '';
    
        const lotDetails = this.lotNoDetailsData.find(
          item => item.lot_no === lotNo && String(item.bag_size) === String(bagSize)
        );
    
        /** collect already selected tags in same row */
        this.tagNoArrayData.forEach((ele) => {
          tagNoArray.push(ele.tag_no);
        });
    
        if (lotDetails) {
    
          /** Set lot id */
          row.controls['lot_id'].setValue(lotDetails.lot_id || '');
    
          /** Set bag size (old logic restored) */
          row.controls['bag_size'].setValue(
            lotDetails.bag_weight ? lotDetails.bag_weight : lotDetails.bag_size
          );
    
          /** Collect tags already used globally */
          const usedTags = this.getUsedTags();
    
          /** Filter tags */
          let tempTags = this.dropdownList4.filter(tag =>
            tag.lot_no === lotDetails.lot_no &&
            String(tag.bag_size) === String(lotDetails.bag_size) &&
            !usedTags.includes(tag.tag_no)
          );
    
          /** Remove row selected tags (old logic) */
          if (tagNoArray.length) {
            tempTags = tempTags.filter(tag =>
              !tagNoArray.includes(tag.tag_no)
            );
          }
    
          tagNoDetailsData = tempTags.sort((a, b) =>
            a.tag_no.localeCompare(b.tag_no)
          );
    
          row.controls['tag_no_details_data'].setValue(tagNoDetailsData);
    
        } else {
    
          /** fallback like old code */
          tagNoDetailsData = this.dropdownList4
            .filter(tag => tag.lot_no === lotNo)
            .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
    
          row.controls['tag_no_details_data'].setValue(tagNoDetailsData);
        }
    
  }
  usedTagNos: string[] = [];
  addToTable(inventoryItems) {
      
          let validData = true;
      
          inventoryItems.forEach((el) => {
      
            const lotNo = el.controls['lot_no'].value;
            const tags = el.controls['tag_no'].value;
            const bagSize = el.controls['bag_size'].value;
      
            if (!lotNo || !tags || tags.length === 0 || !bagSize) {
              validData = false;
              return;
            }
      
            // store used tag numbers
            tags.forEach((tag: any) => {
              if (!this.usedTagNos.includes(tag.tag_no)) {
                this.usedTagNos.push(tag.tag_no);
              }
            });
          });
      
          if (!validData) {      
            Swal.fire({
              title: '<p style="font-size:25px;">Please Select Lots & Tags.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
      
            return;
          }
      
          /** * ðŸ”´ PERMANENTLY REMOVE USED TAGS FROM TAG MASTER */
          this.dropdownList4 = this.dropdownList4.filter(tag =>
            !this.usedTagNos.includes(tag.tag_no)
          );
      
          /** * Remove lots where all tags are already used */
          // this.lotNoDetailsData = this.lotNoDetailsData.filter(lot => {      
          //   const remainingTags = this.dropdownList4.filter(tag =>
          //     tag.lot_no === lot.lot_no &&
          //     tag.bag_size === lot.bag_size &&
          //     !this.usedTagNos.includes(tag.tag_no)
          //   );      
          //   return remainingTags.length > 0;
          // });  
    inventoryItems.forEach((el: any) => {
      const lotNoValue = el.controls['lot_no'].value;

      if (!lotNoValue) {
        return;
      }

      const match = lotNoValue.match(/^(.*)\s\(([\d.]+)\s*Kg\)$/);
      const selectedLotNo = match?.[1] || '';
      const selectedBagSize = match?.[2] || '';

      // dropdownList4 currently contains tags of selected lot only

      const remainingTags = this.dropdownList4.filter(tag =>
        !this.usedTagNos.includes(tag.tag_no)
      );

      console.log('Selected Lot:', selectedLotNo);
      console.log('Remaining Tags:', remainingTags.length);

      // Remove only this selected lot if all tags exhausted
      if (remainingTags.length === 0) {
        this.lotNoDetailsData = this.lotNoDetailsData.filter(lot =>
          !(lot.lot_no === selectedLotNo && String(lot.bag_size) === String(selectedBagSize)));
      }

    });
      
          this.visibleTable = true;      
          this.fetchInviceData();
      
          /** reset entry rows AFTER pushing to table */
          inventoryItems.forEach(row => {      
            row.controls['lot_no'].setValue('');
            row.controls['tag_no'].setValue([]);
            row.controls['bag_size'].setValue('');
            row.controls['tag_no_details_data'].setValue([]);      
          });
      
          this.tagNoArrayData = [];
          this.tagNoArrayDataRowIndex = null;
  }
  onTagNoSelectAll(items: any, i: number) {
      
          const row = this.ngForm.controls['inventoryItems']['controls'][i];
      
          const tagControl = row.controls['tag_no'];
          const bagWeightControl = row.controls['bag_weight'];
          const bagCountControl = row.controls['no_of_bags'];
      
          /** Find bag sizes */
          const bagSizes = items.map(tag => {
            const matchedTag = this.dropdownList4.find(t => t.tag_no === tag.tag_no);
            return Number(matchedTag?.bag_size || 0);
          });
      
          const uniqueBagSizes = [...new Set(bagSizes)];
      
          /** Prevent mixed bag sizes */
          if (uniqueBagSizes.length > 1) {
      
            Swal.fire({
              title: '<p style="font-size:20px;">Only tags of the same bag size can be selected together.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
      
            tagControl.setValue([]);
            bagWeightControl.setValue('');
            bagCountControl.setValue('');
            return;
          }
      
          /** Set tag values */
          tagControl.setValue(items);
      
          /** Set bag weight */
          const bagWeight = Number(uniqueBagSizes?.[0] ?? 0);
          bagWeightControl.setValue(bagWeight);
      
          /** Set number of bags */
          bagCountControl.setValue(items.length);
      
          this.isUnique = true;
  }
  onItemDeSelectTagData(items: any) {
          this.tagNoArrayData.pop(items);
          let tagArrayData = [];
          if (this.tagNoArrayData.length > 1) {
            let uniqueData = tagArrayData.filter((value, index, self) => self.indexOf(value) === self.lastIndexOf(value));
            // Find values that appear more than once (duplicate values)
            let duplicateData = tagArrayData.filter((value, index, self) => self.indexOf(value) !== self.lastIndexOf(value));
            // Handle case if no unique data found
            if (uniqueData.length === 0) {
              // console.log("No unique data found.");
              this.isUnique = true
            } else {
              this.isUnique = false
              Swal.fire({
                title: '<p style="font-size:25px;">Only tags of the same bag size can be selected together.</p>',
                icon: 'warning',
                confirmButtonText:
                  'OK',
                confirmButtonColor: '#E97E15'
              });
              return;
            }
            // Handle case if there are any duplicate data
            if (duplicateData.length === 0) {
              // console.log("No duplicate data found.");
              // this.isUnique = false
            } else {
              // console.log("Duplicate data:", duplicateData);
              this.isUnique = true
            }
          } else {
            this.isUnique = true
          }
  }
  onDeSelectAllonItemDeSelect(items: any) {
        // console.log('All Tag Nos deselectedAll:', items);
        this.tagNoArrayData.pop(items);
        // console.log('this.tagNoArrayData deselectedAll', this.tagNoArrayData);
  }
  liftingLotNoData() {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    // let route = "get-lifting-lot-no-data-v1";
      // let route = "get-surplus-indent-lot-number-v2"; 
       let route = "get-self-lifting-lot-no-v2";

      let param = {
  
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
        veriety_array: this.ngForm.controls['variety_array'].value, 
        variety_line_code: this.variety_line_code,
        user_id: UserId ? UserId.toString() : '',
  
      }
      this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
        if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
          this.lotNoDetailsData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        }
      });
  }
  liftingTagNoData(lot_id: any, i: number, lotDetails: any, tagNoArray: any[]): void {

  const route = "get-lifting-tag-no";

  const param = {
    search: {
      year: this.ngForm.controls['year'].value,
      season: this.ngForm.controls['season'].value,
      crop: this.ngForm.controls['crop_code'].value,
      variety_code: this.variety_code
        ? this.variety_code
        : this.ngForm.controls['variety_code'].value,
      parental_line: this.variety_line_code ? this.variety_line_code : '',
      lot_id: lot_id,
      is_self: true
    }
  };

  this._productionCenter.postRequestCreator(route, param, null)
    .subscribe(
      res => {

        const row = this.ngForm.controls['inventoryItems']['controls'][i];

        if (
          res &&
          res.EncryptedResponse &&
          res.EncryptedResponse.status_code === 200
        ) {

          this.dropdownList4 = (res.EncryptedResponse.data || [])
            .map(item => ({
              id: item.tag_no,
              tag_no: item.tag_no,
              lot_id: item.lot_id,
              lot_no: item.lot_no,
              no_of_bags: item.no_of_bags,
              bag_size: item.bag_size,
              tag_id: item.tag_id || 0
            }))
            .sort((a, b) => b.tag_id - a.tag_id);

          const usedTags = this.getUsedTags();

          let tempTags = this.dropdownList4.filter(tag =>
            tag.lot_no === lotDetails.lot_no &&
            String(tag.bag_size) === String(lotDetails.bag_size) &&
            !usedTags.includes(tag.tag_no)
          );

          if (tagNoArray.length) {
            tempTags = tempTags.filter(
              tag => !tagNoArray.includes(tag.tag_no)
            );
          }

          const tagNoDetailsData = tempTags.sort((a, b) =>
            a.tag_no.localeCompare(b.tag_no)
          );

          row.controls['tag_no_details_data'].setValue(tagNoDetailsData);

        } else {
          this.dropdownList4 = [];
          row.controls['tag_no_details_data'].setValue([]);
        }

      },
      () => {
        this.dropdownList4 = [];
      }
    );
}
  liftingTagNoDataold(): void {
      const route = "get-lifting-tag-no";
      const param = {
        search: {
          year: this.ngForm.controls['year'].value,
          season: this.ngForm.controls['season'].value,
          crop: this.ngForm.controls['crop_code'].value,
          variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
          parental_line: this.variety_line_code ? this.variety_line_code : ''
        }
      };
  
      this._productionCenter.postRequestCreator(route, param, null).subscribe(
        res => {
          if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
            // Extract and sort the response data
            const data = res.EncryptedResponse.data || [];
            // console.log(data, 'Response Data');
  
            // Sort data by `tag_id` (ensure `tag_id` exists in the response objects)
            const sortedData = data.sort((a, b) => {
              if (a.tag_id && b.tag_id) {
                return b.tag_id - a.tag_id;
              }
              return 0; // No sorting if `tag_id` is undefined
            });
            // console.log(sortedData, 'Sorted Data');
            // Map sorted data to dropdownList4
            this.dropdownList4 = sortedData.map(item => ({
              id: item.tag_no,
              tag_no: item.tag_no,
              lot_id: item.lot_id,
              lot_no: item.lot_no,
              no_of_bags: item.no_of_bags,
              bag_size: item.bag_size,
              tag_id: item.tag_id
            }));
            // console.log(this.dropdownList4, 'Final dropdownList4');
          } else {
            this.dropdownList4 = [];
            // console.log('No data found or invalid response');
          }
        },
        error => {
          console.error('Error fetching data:', error);
          this.dropdownList4 = [];
        }
      );
  }
  decimalConverter(value) {
      if (value === null || value === undefined || isNaN(value)) {
        return "0.000";   // default value
      }
      return parseFloat(value).toFixed(3);
  }
  selectNoOfBag(event, i) {
      let bagSize = this.dropdownList4.filter(item => item.tag_no == event.tag_no);
      let datas;
      if (bagSize && bagSize.length > 0) {
        bagSize.forEach((el => {
          el['key'] = i
        }))
      }
      this.bagData.push(bagSize)
      if (this.bagData && this.bagData.length > 0) {
        datas = this.bagData ? this.bagData.flat() : '';
      }
      if (datas && datas.length > 0) {
        let sum = 0
        datas.forEach((val => {
          if (val.key == i) {
            sum += val.bag_size;
            // this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(sum)
          }
        }))
  
      }
      // this.ngForm.controls['inventory_item_array']['controls'][i].controls['tag_data'].setValue(bagSize)
      this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_data'].setValue(bagSize)
      this.ngForm.controls['inventoryItems']['controls'][i].controls['no_of_bags'].setValue(bagSize[0].no_of_bags)
      this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_weight'].setValue(bagSize[0].bag_size)
  }
  fetchInviceData() {
  
      // console.log('this.ngForm.controls[\'inventoryItems\']: ', this.ngForm.controls['inventoryItems']);
      if (this.ngForm.controls['inventoryItems'].value) {
        this.ngForm.controls['inventoryItems'].value.forEach(ele => {
          this.lotDetailsArray.push(ele);
        })
        let finalArray = [];
        if (this.lotDetailsArray && this.lotDetailsArray.length) {
          finalArray = this.lotDetailsArray;
        }
        // console.log('finalArray=====', finalArray);
        for (let i = 0; i < finalArray.length; i++) {
          if (finalArray.length > 1) {
            this.remove(i);
          }
          this.addMore();
          // Filter array1 to include only objects that are in array2 based on 'id' property
          // const filteredArray = this.dropdownList4.filter(obj1 =>
          //   finalArray[i].tag_no.some(obj2 => obj2.tag_no === obj1.tag_no)
          // );
  
          const tagList = (finalArray[i].tag_no || []).map(t => t.tag_no);
  
          const filteredArray = this.dropdownList4.filter(obj1 =>
            tagList.includes(obj1.tag_no)
          );
  
          // let bagSize = this.dropdownList4.filter(item => item.tag_no == event.tag_no);
          // this.ngForm.controls['inventory_item_array']['controls'][i].controls['tag_data'].setValue(filteredArray)
  
          this.ngForm.controls['inventory_item_array']['controls'][i]
            .get('tag_data')
            ?.setValue(finalArray[i].tag_data || []);
  
          // let lotDetails = this.lotNoDetailsData.filter(item => item.lot_id == this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_id'].value)
          // console.log('lotDetails===', filteredArray)
          // if (lotDetails && lotDetails.length) {
          // this.ngForm.controls['inventory_item_array']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_id ? lotDetails[0].lot_id : '')
          // let sum = 0
          // if (filteredArray && filteredArray.length > 0) {
          //   filteredArray.forEach(el => {
          //     sum += el.bag_size;
          //     this.ngForm.controls['inventory_item_array']['controls'][i].controls['bag_weight'].setValue(el.bag_size)
          //     // this.ngForm.controls['inventory_item_array']['controls'][i].controls['qnt_of_lifting'].setValue(el.tag_no.length *sum )
          //   })
          //
          // }
  
          // let bagWeight = 0;
          // if (filteredArray && filteredArray.length > 0) {
          //   bagWeight = filteredArray[0].bag_size;
          // }
          //
          // const bagCount = tagList.length;
  
          const bagWeight = finalArray[i].bag_weight || 0;
          const bagCount = tagList.length;
  
          this.ngForm.controls['inventory_item_array']['controls'][i].patchValue({
            lot_no: finalArray[i].lot_no ?  finalArray[i].lot_no.split(' (')[0] : '',
            lot_id: finalArray[i].lot_id || '',
            tag_no: finalArray[i].tag_no || [],
            bag_weight: bagWeight,
            no_of_bags: bagCount,
            qnt_of_lifting: bagCount * bagWeight,
            // mrp_per_unit: finalArray[i].mrp_per_unit || 0,
            // total_amt: finalArray[i].total_amt || 0
            mrp_per_unit: [this.perUnitPrice ? this.perUnitPrice.toFixed(3) : 0],
            // total_amt: [finalArray[i].tag_no ? (finalArray[i].tag_no.length * this.perUnitPrice) : 0],
             total_amt: [(Number(finalArray[i]?.tag_no?.length || 0) * Number(this.perUnitPrice || 0)) || 0]
            
          });
  
        }
        let inventory_item_arrayData = this.ngForm.value && this.ngForm.value.inventory_item_array ? this.ngForm.value.inventory_item_array : ''
        // console.log(inventory_item_arrayData, 'inventory_item_arrayDatainventory_item_arrayData')
        let sum = 0
        if (inventory_item_arrayData && inventory_item_arrayData.length > 0) {
          inventory_item_arrayData.forEach((el => {
            sum += el['mrp_per_unit'][0]
          }))
        }
        this.ngForm.controls['grand_total_amt'].setValue(sum)
  
        this.inventoryItems.clear();
        this.addItem();
      }
  }   
  
  liftingYearData() {
    let route = "get-lifting-self-year";

    let param = {
      "production_type": this.productionType
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.yearOfIndent = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      }
    });
  }
  // generateSampleSlipVarietyData() {
  //   let route = "get-generate-sample-slip-variety-data";
  //   let param = {
  //     "year": this.ngForm.controls['year'].value,
  //     "season": this.ngForm.controls['season'].value,
  //     "crop_code": this.ngForm.controls['crop_code'].value,
  //   }
  //   this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
  //     if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
  //       this.dropdownList1 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
  //     }
  //   });
  // }

  liftingSeasonData() {
    let route = "get-lifting-self-season";
    let param = {
      "search": {
        "year": this.ngForm.controls['year'].value,
        "production_type": this.productionType
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.seasonlist = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      }
    });
  }

  liftingCropData() {
    let route = "get-lifting-self-crop";
    let param = {
      "search": {
        "year": this.ngForm.controls['year'].value,
        "season": this.ngForm.controls['season'].value,
        // "crop_code": "A0120"
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.cropName = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : [];
        this.cropNameSecond = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : [];

      }
    });
  }
  liftingLotNoData1() {
    // let route = "get-lifting-lot-no-data-v1";
    let route = "get-lifting-lot-no-data";
    let param = {

      year: this.ngForm.controls['year'].value,
      season: this.ngForm.controls['season'].value,
      crop_code: this.ngForm.controls['crop_code'].value,
      variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
      veriety_array: this.ngForm.controls['variety_array'].value,
      is_self: true

    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.lotNoDetailsData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      }
    });
  }

  selcetAll(event) {
    if (event && event.length > 0) {
      this.ngForm.controls["variety_array"].patchValue(event);
      this.seedProcessRegisterData(null)
    }
  }
  seedProcessRegisterData(item) {
    let varietyCodeValue = [];
    if (this.ngForm.controls['variety_array'].value && this.ngForm.controls['variety_array'].value.length) {
      this.ngForm.controls['variety_array'].value.forEach(ele => {
        varietyCodeValue.push(ele.variety_code);
      })
    }
    let route = "get-seed-processing-register-data";
    let param = {
      "search": {
        "year": this.ngForm.controls['year'].value,
        "season": this.ngForm.controls['season'].value,
        "crop_code": this.ngForm.controls['crop_code'].value,
        "variety_code_array": varietyCodeValue && varietyCodeValue.length ? varietyCodeValue : []
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.seedProcessRegisterDataList = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        // this.generateSampleSlipData.clear();
        // this.fetchDataValue(null);
      }
    });
  }

  // generateSampleSlipVarietyData() {
  //   let route = "get-generate-sample-slip-variety-data";
  //   let param = {
  //     "year": this.ngForm.controls['year'].value,
  //     "season": this.ngForm.controls['season'].value,
  //     "crop_code": this.ngForm.controls['crop_code'].value,
  //   }
  //   this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
  //     if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
  //       this.dropdownList1 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
  //     }
  //   });
  // }
   
  // tag_no_details_data
   selectTagDetails1(event, i) {
    let tagNoArray = [];
    let tagNoDetailsData = [];
    let temp = [];
    let lotDetails = this.lotNoDetailsData.filter(item => item.lot_no == event.target.value)
    if (lotDetails && lotDetails.length) {
      this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_id ? lotDetails[0].lot_id : '')
      this.tagNoArrayData && this.tagNoArrayData.forEach((ele) => {
        tagNoArray.push(ele.tag_no);
      })
      if (tagNoArray && tagNoArray.length) {
        temp = this.dropdownList4.filter(item =>
          !tagNoArray.includes(item.tag_no)
        );
        tagNoDetailsData = temp
          .filter(item => item.lot_no === lotDetails[0]?.lot_no)
          .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
        this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
      } else {
        tagNoDetailsData = this.dropdownList4
          .filter(item => item.lot_no === lotDetails[0]?.lot_no)
          .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
        this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
      }
      this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(lotDetails && lotDetails[0] && lotDetails[0].bag_weight ? lotDetails[0].bag_weight : '')
    } else {
      tagNoDetailsData = this.dropdownList4
        .filter(item => item.lot_no === lotDetails[0]?.lot_no)
        .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
      this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
    }
  }
  selectNoOfBag1(event, i) {
    let bagSize = this.dropdownList4.filter(item => item.tag_no == event.tag_no);
    let datas;
    if (bagSize && bagSize.length > 0) {
      bagSize.forEach((el => {
        el['key'] = i
      }))
    }
    this.bagData.push(bagSize)
    if (this.bagData && this.bagData.length > 0) {
      datas = this.bagData ? this.bagData.flat() : '';
    }
    if (datas && datas.length > 0) {
      let sum = 0
      datas.forEach((val => {
        if (val.key == i) {
          sum += val.bag_size;
          // this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(sum)
        }
      }))

    }
    // this.ngForm.controls['inventory_item_array']['controls'][i].controls['tag_data'].setValue(bagSize)
    this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_data'].setValue(bagSize)
    this.ngForm.controls['inventoryItems']['controls'][i].controls['no_of_bags'].setValue(bagSize[0].no_of_bags)
    this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_weight'].setValue(bagSize[0].bag_size)
  }
  getFilteredOptions() {
    let tagNoArray = [];
    this.tagNoArrayData.forEach((ele) => {
      tagNoArray.push(ele.tag_no);
    })
    let temp = this.dropdownList4.filter(item =>
      !tagNoArray.includes(item.tag_no)
    );
  }
  addItem() {
    this.inventoryItems.push(this.inventoryItemsForms());
      setTimeout(() => {
      this.gstCalculateValue('', 'per_unit_price');
    }, 0);
  }


  deleteItem(index: number) {
    this.inventoryItems.removeAt(index);
  }
  addToTable1(inventoryItems: any) {


      // console.log("11112",this.remainingquantity);
    let validData = false
    inventoryItems.forEach((el, i) => {
      console.log(el.controls['bag_size'].value);

          if (el.controls['bag_size'].value || el.controls['lot_no'].value && el.controls['tag_no'].value) {
        validData = true;
      } else {
        validData = false;
      }

      if (!validData) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Lots & Tags.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
    this.visibleTable = true;
    this.fetchInviceData();


    })

  }
  grandTotal = 0;

   
  onItemSelect(item: any) {
    switch (item.id) {
      case 1:
        this.visibleMouCharges = true
        break;
      case 2:
        this.visibleLicenceCharges = true;
        break;
      case 3:
        this.visibleppvCharges = true;
        break;
      case 4:
        this.visiblerltCharges = true;
        break;
      case 5:
        this.visibleTransportCharges = true;
        break;
      case 6:
        this.visiblePostageCharges = true;
        break;
      case 7:
        this.visiblePackingCharges = true;
        break;
      case 8:
        this.visibleOtherCharges = true;
        break;
      default:
        this.visibleMouCharges = false
        this.visibleLicenceCharges = false;
        this.visibleppvCharges = false;
        this.visiblerltCharges = false;
        this.visibleTransportCharges = false;
        this.visiblePostageCharges = false;
        this.visiblePackingCharges = false;
        this.visibleOtherCharges = false;
    }
  }

  onItemDeSelect(item: any) {
    switch (item.id) {
      case 1:
        this.visibleMouCharges = false;
        this.removeChargeRow('mou_amt', 'mougst_amt', 'mougst_amt_total');
        break;
      case 2:
        this.visibleLicenceCharges = false;
        this.removeChargeRow('licence_amt', 'licencegst_amt', 'licencegst_amt_total');
        break;
      case 3:
        this.visibleppvCharges = false;
        this.removeChargeRow('ppv_amt', 'ppvgst_amt', 'ppvgst_amt_total');
        break;
      case 4:
        this.visiblerltCharges = false;
        this.removeChargeRow('rlt_amt', 'rltgst_amt', 'rltgst_amt_total');
        break;
      case 5:
        this.visibleTransportCharges = false;
        this.removeChargeRow('transport_amt', 'transportgst_amt', 'transportgst_amt_total');
        break;
      case 6:
        this.visiblePostageCharges = false;
        this.removeChargeRow('postage_amt', 'postagegst_amt', 'postagegst_amt_total');
        break;
      case 7:
        this.visiblePackingCharges = false;
        this.removeChargeRow('packing_amt', 'packinggst_amt', 'packinggst_amt_total');
        break;
      case 8:
        this.visibleOtherCharges = false;
        this.removeChargeRow('other_amt', 'othergst_amt', 'othergst_amt_total');
        break;
    }
  }

  removeChargeRow(arg0: string, arg1: string, arg2: string) {
    this.ngForm.controls[arg0].reset();
    this.ngForm.controls[arg1].reset();
    this.ngForm.controls[arg2].reset();
    this.calculateCharges();
  }
  gstCalculateValue(event, key = null) {
    if (event == "sum") {
      this.ngForm.controls['totalgst_amt'].setValue((this.ngForm.controls['grand_total_amt'].value * this.ngForm.controls['totalgst_per'].value) / 100);
      this.grandTotal = this.ngForm.controls['totalgst_amt'].value + this.ngForm.controls['grand_total_amt'].value;
    } else {
      let data = this.ngForm.value.inventory_item_array;
      let sum = 0;
      if (data && data.length > 0) {
        data.forEach(el => {
          sum += Number(el.total_amt)
        })
      }
      if ((this.ngForm.controls['totalgst_per'].value == 0) && key == 'per_unit_price') {
        this.grandTotal = Number(sum ? sum : 0);
        let amount = this.amount ? this.amount : 0;
        let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount);
        this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
      } else {
        if (key == null) {
          this.ngForm.controls['totalgst_amt'].setValue((sum * event.target.value) / 100);
        }

        this.grandTotal = Number(sum ? sum : 0) + parseFloat(this.ngForm.controls['totalgst_amt'].value);
        let amount = this.amount ? this.amount : 0;
        if (this.ngForm.controls['final_grand_total_amt'].value) {
          let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount);
          this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
        }
      }
    }
  }

  calculateCharges() {
    // console.log('calculate', this.ngForm.controls['grand_total_amt'].value);
    const controls = this.ngForm.controls;
    // Helper function to get number safely
    const val = (key: string) => +controls[key].value || 0;
    this.grandTotal = val('grand_total_amt') + (val('grand_total_amt') * val('totalgst_per') / 100);
    this.ngForm.controls['totalgst_amt'].setValue(val('grand_total_amt') * val('totalgst_per') / 100);
    // Calculate GST-inclusive amount
    const totalAmount =
      val('licence_amt') + (val('licence_amt') * val('licencegst_amt') / 100) +
      val('mou_amt') + (val('mou_amt') * val('mougst_amt') / 100) +
      val('ppv_amt') + (val('ppv_amt') * val('ppvgst_amt') / 100) +
      val('rlt_amt') + (val('rlt_amt') * val('rltgst_amt') / 100) +
      val('transport_amt') + (val('transport_amt') * val('transportgst_amt') / 100) +
      val('postage_amt') + (val('postage_amt') * val('postagegst_amt') / 100) +
      val('packing_amt') + (val('packing_amt') * val('packinggst_amt') / 100) +
      val('other_amt') + (val('other_amt') * val('othergst_amt') / 100) +
      val('grand_total_amt') + (val('grand_total_amt') * val('totalgst_per') / 100);

    // Set value with 2 decimal rounding
    controls['final_grand_total_amt'].setValue(+totalAmount.toFixed(2));
  }
  onDeSelect(item) {
    // this.selectedItems = [];
    switch (item) {
      case 1:
        this.visibleMouCharges = false
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('mou_amt', 'mougst_amt', 'mougst_amt_total');
        break;
      case 2:
        this.visibleLicenceCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('licence_amt', 'licencegst_amt', 'licencegst_amt_total');
        break;
      case 3:
        this.visibleppvCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('ppv_amt', 'ppvgst_amt', 'ppvgst_amt_total');
        break;
      case 4:
        this.visiblerltCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('rlt_amt', 'rltgst_amt', 'rltgst_amt_total');
        break;
      case 5:
        this.visibleTransportCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('transport_amt', 'transportgst_amt', 'transportgst_amt_total');
        break;
      case 6:
        this.visiblePostageCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('postage_amt', 'postagegst_amt', 'postagegst_amt_total');
        break;
      case 7:
        this.visiblePackingCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('packing_amt', 'packinggst_amt', 'packinggst_amt_total');
        break;
      case 8:
        this.visibleOtherCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.removeChargeRow('other_amt', 'othergst_amt', 'othergst_amt_total');
        break;
      default:
    }

  }

  onSelectAll(item: any) {
    this.visibleMouCharges = true
    this.visibleLicenceCharges = true;
    this.visibleppvCharges = true;
    this.visiblerltCharges = true;
    this.visibleTransportCharges = true;
    this.visiblePostageCharges = true;
    this.visiblePackingCharges = true;
    this.visibleOtherCharges = true;
  }

  onDeSelectAll(item) {
    // this.selectedItems = [];
    this.visibleMouCharges = false
    this.visibleLicenceCharges = false;
    this.visibleppvCharges = false;
    this.visiblerltCharges = false;
    this.visibleTransportCharges = false;
    this.visiblePostageCharges = false;
    this.visiblePackingCharges = false;
    this.visibleOtherCharges = false;
    this.removeChargeRow('mou_amt', 'mougst_amt', 'mougst_amt_total');
    this.removeChargeRow('licence_amt', 'licencegst_amt', 'licencegst_amt_total');
    this.removeChargeRow('ppv_amt', 'ppvgst_amt', 'ppvgst_amt_total');
    this.removeChargeRow('rlt_amt', 'rltgst_amt', 'rltgst_amt_total');
    this.removeChargeRow('transport_amt', 'transportgst_amt', 'transportgst_amt_total');
    this.removeChargeRow('postage_amt', 'postagegst_amt', 'postagegst_amt_total');
    this.removeChargeRow('packing_amt', 'packinggst_amt', 'packinggst_amt_total');
    this.removeChargeRow('other_amt', 'othergst_amt', 'othergst_amt_total');
  }

   
  // Method to handle radio button change
  toggleTableDisplay() {
    this.showTable = true;
  }
  toggleTableDisplay1() {
    this.showTable1 = true;
  }
  toggleTableDisplay2() {
    this.showTable2 = true;
  }

   

  fetchData() {
    // this.getPageData();

  }

  // getCropData() {
  //   this.cropNameSecond
  // }



  initSearchAndPagination() {
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }
    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }

  save(data) {
    // console.log(data)

  }
  get items(): FormArray {
    return this.ngForm.get('bsp2Arr') as FormArray;
  }
  cgClick() {
    document.getElementById('crop_group').click();
  }
  formatTagNumbers(tagNumbers: any[]): string {
    // console.log('Raw tagNumbers:', tagNumbers);

    if (!tagNumbers || !Array.isArray(tagNumbers) || tagNumbers.length === 0) {
      console.warn('Tag numbers array is null or empty');
      return 'NA';
    }

    // Flatten the nested array
    const flattenedTags = tagNumbers.flat(); // Flatten one level
    // console.log('Flattened tags:', flattenedTags);

    // Extract tag_no values
    const extractedTags = flattenedTags
      .map(tag => tag?.tag_no?.toString()) // Extract `tag_no` as string
      .filter(Boolean); // Remove invalid entries
    // console.log('Extracted tags:', extractedTags);

    if (extractedTags.length === 0) return 'NA';

    // Sort tags in ascending order
    extractedTags.sort();

    // Combine into ranges
    const formattedRanges: string[] = [];
    let rangeStart = extractedTags[0];
    let lastTag = rangeStart;

    for (let i = 1; i <= extractedTags.length; i++) {
      const currentTag = extractedTags[i];
      const currentNumber = currentTag?.split('/').pop();
      const lastNumber = lastTag.split('/').pop();

      if (currentNumber && lastNumber && +currentNumber === +lastNumber + 1) {
        lastTag = currentTag;
      } else {
        const range = rangeStart === lastTag
          ? rangeStart
          : `${rangeStart}-${lastTag.split('/').pop()}`;
        formattedRanges.push(range);
        rangeStart = currentTag;
        lastTag = currentTag;
      }
    }

    return formattedRanges.join(', ');
  }
  cropNameValue(item: any) {
    this.selectCrop = item.crop_name;
    this.ngForm.controls["crop_text"].setValue("");
    this.ngForm.controls['crop_code'].setValue(item.crop_code);
    this.selectCrop_crop_code = item.crop_code;
    this.crop_name_data = item.crop_name;
    this.selectCrop_group = "";
    this.getUnit(item.crop_code)
    // this.ngForm.controls['crop_name'].setValue('')
    this.crop_text_check = 'crop_group'
  }
  cropdatatext() {
    this.cropNameSecond;
  }
  onScanSuccess(data: any) {
    // console.log('Scanned data:', data);
  }
  startScan() {
    // console.log('Starting scan...');
  }
  addTagNoItem1() {
    if (!this.isRadioSelected) {
      this.addItem();
      this.isRadioSelected = true; // Disable further additions
    }
  }
  addTagNoItem() {
    this.inventory_item_array.clear();
    this.inventoryItems.clear();
    this.tagNoArrayData = [];
    this.lotDetailsArray = [];
    //  this.resetFormByVariety();
    this.additionalChargesData();
    if (!this.isRadioSelected) {
      if (this.inventoryItems.length < 1) {
        this.addItem();
        this.isRadioSelected = true; // Disable further additions
      } else {
        this.inventory_item_array.removeAt(0);
      }
    }
    if (this.inventoryItems.length == 0) {
      this.inventoryItems.push(this.inventoryItemsForms());
    }
  }
  additionalChargesData() {
    // additional charge
    this.ngForm.controls['selectedCharges'].setValue('');
    this.ngForm.controls['totalgst_per'].setValue(0);
    this.ngForm.controls['final_grand_total_amt'].setValue('');
    this.ngForm.controls['licence_amt'].setValue(''); this.ngForm.controls['licencegst_amt'].setValue('');
    this.ngForm.controls['mou_amt'].setValue(''); this.ngForm.controls['mougst_amt'].setValue('');
    this.ngForm.controls['ppv_amt'].setValue(''); this.ngForm.controls['ppvgst_amt'].setValue('');
    this.ngForm.controls['rlt_amt'].setValue(''); this.ngForm.controls['rltgst_amt'].setValue('');
    this.ngForm.controls['transport_amt'].setValue(''); this.ngForm.controls['transportgst_amt'].setValue('');
    this.ngForm.controls['postage_amt'].setValue(''); this.ngForm.controls['postagegst_amt'].setValue('');
    this.ngForm.controls['packing_amt'].setValue(''); this.ngForm.controls['packinggst_amt'].setValue('');
    this.ngForm.controls['other_amt'].setValue(''); this.ngForm.controls['othergst_amt'].setValue('');
    this.grandTotal = 0; this.ngForm.controls['grand_total_amt'].setValue('');

    this.visibleMouCharges = false
    this.visibleLicenceCharges = false;
    this.visibleppvCharges = false;
    this.visiblerltCharges = false;
    this.visibleTransportCharges = false;
    this.visiblePostageCharges = false;
    this.visiblePackingCharges = false;
    this.visibleOtherCharges = false;

  }
  fetchInviceData1() {
    if (this.ngForm.controls['inventoryItems'].value) {
      this.ngForm.controls['inventoryItems'].value.forEach(ele => {
        this.lotDetailsArray.push(ele);
      })
      let finalArray = [];
      if (this.lotDetailsArray && this.lotDetailsArray.length) {
        finalArray = this.lotDetailsArray;
      }
      // console.log('finalArray=====', finalArray);
      for (let i = 0; i < finalArray.length; i++) {
        if (finalArray.length > 1) {
          this.remove(i);
        }
        this.addMore();
        // Filter array1 to include only objects that are in array2 based on 'id' property
        const filteredArray = this.dropdownList4.filter(obj1 =>
          finalArray[i].tag_no.some(obj2 => obj2.tag_no === obj1.tag_no)
        );
        // let bagSize = this.dropdownList4.filter(item => item.tag_no == event.tag_no);
        this.ngForm.controls['inventory_item_array']['controls'][i].controls['tag_data'].setValue(filteredArray)
        // let lotDetails = this.lotNoDetailsData.filter(item => item.lot_id == this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_id'].value)
        // console.log('lotDetails===', filteredArray)
        // if (lotDetails && lotDetails.length) {
        // this.ngForm.controls['inventory_item_array']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_id ? lotDetails[0].lot_id : '')
        let sum = 0
        if (filteredArray && filteredArray.length > 0) {
          filteredArray.forEach(el => {
            sum += el.bag_size;
            this.ngForm.controls['inventory_item_array']['controls'][i].controls['bag_weight'].setValue(el.bag_size)
            // this.ngForm.controls['inventory_item_array']['controls'][i].controls['qnt_of_lifting'].setValue(el.tag_no.length *sum )
          })

        }
        this.ngForm.controls['inventory_item_array']['controls'][i].patchValue({
          lot_no: [finalArray[i].lot_no ? finalArray[i].lot_no : 0],
          lot_id: [finalArray[i].lot_id ? finalArray[i].lot_id : 0],
          tag_no: [finalArray[i].tag_no ? finalArray[i].tag_no : 0],
          // bag_weight: [finalArray[i].bag_weight ? finalArray[i].bag_weight : 0],
          no_of_bags: [finalArray[i].tag_no ? finalArray[i].tag_no.length : 0],
          qnt_of_lifting: [finalArray[i].bag_weight ? (finalArray[i].tag_no.length * finalArray[i].bag_weight) : 0],
          mrp_per_unit: [this.perUnitPrice ? this.perUnitPrice : 0],
          total_amt: [finalArray[i].tag_no ? (finalArray[i].tag_no.length * this.perUnitPrice) : 0],

        });

      }
      let inventory_item_arrayData = this.ngForm.value && this.ngForm.value.inventory_item_array ? this.ngForm.value.inventory_item_array : ''
      // console.log(inventory_item_arrayData, 'inventory_item_arrayDatainventory_item_arrayData')
      let sum = 0
      if (inventory_item_arrayData && inventory_item_arrayData.length > 0) {
        inventory_item_arrayData.forEach((el => {
          sum += el['mrp_per_unit'][0]
        }))
      }
      this.ngForm.controls['grand_total_amt'].setValue(sum)

      this.inventoryItems.clear();
      this.addItem();
    }
  }
  getTagNo(data, i) {
    let tagNo = []
    if (data && data[i] && data[i].length) {
      data[i].forEach(ele => {
        tagNo.push(ele.tag_no);
      })
    }
    let tagNoArray = tagNo.toString();

    return tagNoArray;
  }
  selectOption(option: string) {
    this.selectedOption = option;
  }
  addMore() {
    this.inventory_item_array.push(this.inventoryItemsArrayForms());
  }

  remove(index: number) {
    this.inventory_item_array.removeAt(index);
  }
  calculateGrandTotal() {
    const controls = this.ngForm.get('bspc') as FormArray;
    if (controls) {
      const sumOfTotal = controls.controls.reduce((sum, control) => {
        return sum + control.get('total_amount_for_each_bag_weight').value;
      }, 0);
      this.ngForm.get('grand_total_amt').setValue(sumOfTotal);
    }
  }

  sumValue(event, i) {
    // alert('h111')
    this.ngForm.controls['inventory_item_array']['controls'][i].controls['total_amt'].setValue((event.target.value) * (this.ngForm.controls['inventory_item_array']['controls'][i].controls['no_of_bags'].value));
    let sumOfTotal = 0;
    this.ngForm.controls['inventory_item_array'].value.forEach((ele, i) => {
      sumOfTotal += parseInt(this.ngForm.controls['inventory_item_array']['controls'][i].controls['total_amt'].value);
    });
    this.ngForm.controls['grand_total_amt'].setValue(sumOfTotal);
  }
  gstCalculateValue1(event, key = null) {
    // console.log(event, 'event')

    if (event == "sum") {
      this.ngForm.controls['totalgst_amt'].setValue((this.ngForm.controls['grand_total_amt'].value * this.ngForm.controls['totalgst_per'].value) / 100);
      this.grandTotal = this.ngForm.controls['totalgst_amt'].value + this.ngForm.controls['grand_total_amt'].value;
      // alert('hii')

    } else {
      // alert('hii2')
      // licencegst_amt
      let data = this.ngForm.value.inventory_item_array;
      let sum = 0;
      if (data && data.length > 0) {
        data.forEach(el => {
          sum += Number(el.total_amt)
        })
      }
      if (key == null) {
        this.ngForm.controls['totalgst_amt'].setValue((sum * event.target.value) / 100);
      }
      this.grandTotal = Number(sum) + parseFloat(this.ngForm.controls['totalgst_amt'].value);
      let amount = this.amount ? this.amount : 0;
      if (this.ngForm.controls['final_grand_total_amt'].value) {

        let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount);
        // console.log(totalAmount, 'totalAmounttotalAmount')
        this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
        // console.log(this.ngForm.controls['total_final_amount'].value, 'vvv')
      }

    }
  } 

  toggleSearch() {
    // this.ngForm.get('variety_array')?.setValue([]);
    // this.ngForm.get('indenter_array')?.setValue([]);
    // this.ngForm.get('spa_array')?.setValue([]);
    // this.resetFormData(); 
    // console.log("hello");
    this.hybridvariety = false;
    this.searchClicked1 = false;
    this.isRadioSelected = false;
    this.visibleTable = false;
    this.isDivVisible = false;
    this.searchClicked = true;
    this.selectVariety=''
    this.ngForm.controls['indenter_array'].setValue([], { emitEvent: false });
    this.ngForm.get('variety_array')?.setValue([], { emitEvent: false });
    this.ngForm.get('indenter_array')?.setValue([], { emitEvent: false });
    this.ngForm.get('indenter_array1')?.setValue([], { emitEvent: false });
    this.ngForm.get('spa_array')?.setValue([], { emitEvent: false });
    this.liftingselfVariety();
    // this.getPageData();
    this.liftingTableData(null);
    this.liftingVarietyData();
    this.liftingIndenterData();
    this.liftingSPAData();
  
    this.getVarietyDetails();
    this.getTotalProductionDetails();
    this.getTotalLifting();
  }
   resetFormData() {
    this.selectVariety = ''
    this.tagNoArrayData = [];
    // this.selectIndentor = "";
    this.ngForm.controls['variety_text'].setValue('', { emitEvent: false });
    this.ngForm.controls['spa_text'].setValue('', { emitEvent: false })
    this.variety_code = '';
    this.variety_name = '';
    this.indentorId = '';
    this.spaId = '';
    this.state_code = '';
    this.variety_line_code = '';
    this.indentor_name = 'NA';
    this.spaName = "NA"
    this.allocated_quantity = "NA";

    this.ngForm.controls['address'].patchValue('NA');
    this.ngForm.controls['mobile_no'].patchValue('NA');
    this.selectSpa = '';
    this.allSpaData = [];
    this.ngForm.controls['selectSpa'].setValue('');
    this.address = '';
    this.mobile_number = '';
    this.ngForm.controls['spa_code'].setValue('');
    this.ngForm.controls['spa_id'].setValue('');
    this.ngForm.controls['address'].setValue('NA');
    this.ngForm.controls['mobile_no'].setValue('NA');

    // indenter input field
    // this.ngForm.controls['indenter_array'].setValue('');
    this.dropdownList21 = [];

    // district input field
    this.ngForm.controls['district_text'].setValue('')
    // this.districtData = this.districtDataSecond;
    this.ngForm.controls['district'].setValue('')
    this.selectDistrict = ''; // Set the selected district name

    // additional charge
    this.ngForm.controls['selectedCharges'].setValue('');
    this.ngForm.controls['totalgst_per'].setValue(0);
    this.ngForm.controls['final_grand_total_amt'].setValue('');
    this.ngForm.controls['licence_amt'].setValue(''); this.ngForm.controls['licencegst_amt'].setValue('');
    this.ngForm.controls['mou_amt'].setValue(''); this.ngForm.controls['mougst_amt'].setValue('');
    this.ngForm.controls['ppv_amt'].setValue(''); this.ngForm.controls['ppvgst_amt'].setValue('');
    this.ngForm.controls['rlt_amt'].setValue(''); this.ngForm.controls['rltgst_amt'].setValue('');
    this.ngForm.controls['transport_amt'].setValue(''); this.ngForm.controls['transportgst_amt'].setValue('');
    this.ngForm.controls['postage_amt'].setValue(''); this.ngForm.controls['postagegst_amt'].setValue('');
    this.ngForm.controls['packing_amt'].setValue(''); this.ngForm.controls['packinggst_amt'].setValue('');
    this.ngForm.controls['other_amt'].setValue(''); this.ngForm.controls['othergst_amt'].setValue('');
    this.grandTotal = 0; this.ngForm.controls['grand_total_amt'].setValue('');

    this.visibleMouCharges = false
    this.visibleLicenceCharges = false;
    this.visibleppvCharges = false;
    this.visiblerltCharges = false;
    this.visibleTransportCharges = false;
    this.visiblePostageCharges = false;
    this.visiblePackingCharges = false;
    this.visibleOtherCharges = false;

    // reason
    this.ngForm.controls['reason_id'].setValue('');
    this.ngForm.controls['draft'].setValue('');
    this.ngForm.controls['dd_no'].setValue('');
    this.inventoryItems.clear();
    this.visibleTable = false;
    this.inventory_item_array.clear();
    this.liftingTableData(null);
    if (this.inventoryItems.length == 0) {
      this.inventoryItems.push(this.inventoryItemsForms());
    }
    this.searchClicked = true; 
    // this.getPageData();
    this.liftingTableData(null); 
    this.liftingIndenterData();
    this.liftingSPAData();
  }
   getVarietyDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-direct-lifting-total-variety";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        user_id: UserId ? UserId.toString() : '',       
        "production_type": this.productionType,
        
      }

    }

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.response1 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        this.varietycount = Number(this.response1?.[0]?.total_varieties ?? 0);
        // console.log("this.varietycount",this.varietycount);
        
      }
    })
  }
   

    getTotalProductionDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-direct-lifting-total-production";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        user_id: UserId ? UserId.toString() : '',       
        "production_type": this.productionType,
        
      }

    }

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.response2 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';

      }
      // console.log("this.response",this.response);
      
    })
  }    
    getTotalLifting(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-direct-total-lifting";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        user_id: UserId ? UserId.toString() : '',       
        "production_type": this.productionType,
        
      }

    }

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.response3 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
          //  this.totallifting = Number(this.response3?.[0]?.total_lifting ?? 0);
          if (this.unit == 'Qt') {
          this.totallifting = Number(this.response3?.[0]?.total_lifting ?? 0)/100;
         } else{
          this.totallifting = Number(this.response3?.[0]?.total_lifting ?? 0);
         } 
      }
      // console.log("this.response",this.response);
      
    })
  }
 
 get remainingQty() {
    return (
      Number(this.response2?.total_production || 0) -
      Number(this.totallifting || 0)
    );
  }
  toggleSearchFirst(data, item, val = null) {
    // this.renderer.setProperty(window, 'scrollTo', { top: 0, behavior: 'smooth' });
    // this.liftingTagNoData();
    // this.liftingLotNoData();
    this.inventory_item_array.clear();
        this.lotDetailsArray = [];
        const inventoryItems = this.ngForm.get('inventoryItems') as FormArray;
    
        inventoryItems.controls.forEach((row: FormGroup) => {
    
          row.get('lot_no')?.setValue('');
          row.get('tag_no')?.setValue([]);
          row.get('bag_size')?.setValue('');
          row.get('tag_no_details_data')?.setValue([]);
    
        });
    this.variety_code = data && data.variety_code ? data.variety_code : '';
    this.variety_name = data && data.variety_name ? data.variety_name : '';
    this.indentorId = item && item.indent ? item.indent : '';
    this.spaId = val && val.spa_code ? val.spa_code : '';
    this.state_code = val && val.state_code ? val.state_code : '';
    this.variety_line_code = data && data.variety_line_code ? data.variety_line_code : '';
    this.indentor_name = item && item.user && item.user.n ? item.user.n : 'NA';
    this.spaName = val && val.name ? val.name : "NA"
    this.allocated_quantity = val && val.allocated_quantity ? val.allocated_quantity : "NA";
    // this.liftingTableData(data);
    // this.getVarietyData()
    this.getInvoiceData()
    this.searchClicked1 = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

  }
  // calculateRowspan(data: any): number {
  //   if (!data || !data.allocation_to_indentor_for_lifting_seed_production_cnter1) {
  //     return 0;
  //   }

  //   let totalRowspan = 0;

  //   data.allocation_to_indentor_for_lifting_seed_production_cnter1.forEach((item: any) => {
  //     item.spas.forEach((spa: any) => {
  //       totalRowspan += spa.details.length;
  //     });
  //   });

  //   return totalRowspan;
  // }

  calculateRowspan(data: any): number {
    if (!data || !data.spas) {
      return 1;
    }
    return data.spas.length || 1;
  }

  // getVarietyData() {
  //   const param = {
  //     search: {
  //       variety_code: this.variety_code,
  //       variety_line_code: this.variety_line_code,
  //       crop: this.ngForm.controls['crop_code'].value,
  //       year:this.ngForm.controls['year'].value,
  //       season:this.ngForm.controls['season'].value,
  //       // crop:this.ngForm.controls['crop_code'].value,
  //     }
  //   }
  //   this._productionCenter.postRequestCreator('get-variety-price-data', param).subscribe(apiResponse => {
  //     let result = apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data ? apiResponse.EncryptedResponse.data : '';
  //     this.response = result;
  //     this.Variety = this.response  ;
  //     this.VarietyList1 = this.Variety;
  //     // let datas=result && result.package_data ? result.package_data:'';
  //     // let datas = []
  //     // if (result && result.length > 0) {
  //     //   result.forEach((el => {
  //     //     datas.push(el.package_data)
  //     //   }))
  //     // }
  //     // console.log(datas, 'datas')
  //     // let res;
  //     // if (datas && datas.length > 0) {
  //     //   res = datas ? datas.flat() : ''
  //     // }
  //     // this.varietyPricelist=[]
  //     // this.varietyPricelist.push(datas)
  //     if (result && result.length > 0) {
  //       let sum = 0;
  //       result.forEach(el => {
  //         sum += el.per_qnt_mrp;
  //       })
  //       this.perUnitPrice = sum
  //       // this.ngForm.controls['totalgst_per'].setValue(sum)
  //       console.log(result, 'resultresult')
  //     }
  //   })
  // }

  saveFormData1() {
    if (this.ngForm.invalid) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select All Required Fields.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }

    if(!this.ngForm.controls['dd_no'].value && this.ngForm.controls['draft'].value == 'demand_draft'){
      Swal.fire({
        title: '<p style="font-size:25px;">Please Enter DD Number.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }

    let route = "add-lifting-data";
    let data = []
    let additionCharges = [];
    if (this.ngForm.controls['selectedCharges'].value) {
      this.ngForm.controls['selectedCharges'].value.forEach(ele => {
        if (ele && ele.charges === "Mou charges") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['mougst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['mou_amt'].value,
              after_apply_gst: ((this.ngForm.controls['mou_amt'].value) + (this.ngForm.controls['mou_amt'].value * this.ngForm.controls['mougst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "License fee") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['licencegst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['licence_amt'].value,
              after_apply_gst: ((this.ngForm.controls['licence_amt'].value) + (this.ngForm.controls['licence_amt'].value * this.ngForm.controls['licencegst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "PPV fee") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['ppvgst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['ppv_amt'].value,
              after_apply_gst: ((this.ngForm.controls['ppv_amt'].value) + (this.ngForm.controls['ppv_amt'].value * this.ngForm.controls['ppvgst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "Royalty") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['rltgst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['rlt_amt'].value,
              after_apply_gst: ((this.ngForm.controls['rlt_amt'].value) + (this.ngForm.controls['rlt_amt'].value * this.ngForm.controls['rltgst_amt'].value) / 100)
            }
          );
        }
      })
    }
    for (let key of this.ngForm.controls['inventory_item_array'].value) {
      let tagNoArray = [];
      if (key.tag_no && key.tag_no.length) {
        key.tag_no.forEach((element, i) => {
          if (element) {
            element.forEach(ele => {
              tagNoArray.push({ "tag_no": ele.tag_no, "tag_size": parseFloat(key.bag_weight) })
            })
          }
        });
      }
      // this.variety_code = data && data.variety_code ? data.variety_code:'';
      // this.indentorId = item && item.indent ? item.indent:'';
      // this.spaId = val && val.spa_code ? val.spa_code:'';
      // this.state_code = val && val.state_code ? val.state_code:'';
      // console.log('tres1', key)
      // const indentorId = this.ngForm.controls['spa_id'].value;
      const indentorId = this.indenter_id1
      const stateCode = this.ngForm.controls['state_code'].value;
      const spaCode = this.ngForm.controls['spa_code'].value;
      const spaID = this.ngForm.controls['spa_id'].value;
      // console.log('indentorId0', indentorId)
      data.push({
        "year": this.ngForm.controls['year'].value,
        "season": this.ngForm.controls['season'].value,
        "crop_code": this.ngForm.controls['crop_code'].value,
        "variety_code": this.ngForm.controls['variety_code'].value,
        "variety_line_code": this.variety_line_code ? this.variety_line_code : null,
        "indentor_id": indentorId,
        "spa_state_code": stateCode,
        "spa_code": spaCode, 
        "spa_id": spaID,
        "reason_id": this.ngForm.controls['reason_id'].value,
        "paid_by": this.ngForm.controls['draft'].value,
        "payment_method_no": this.ngForm.controls['dd_no'].value,
        "per_unit_price": key.mrp_per_unit,
        "breeder_class": key.breeder_class ? key.breeder_class : 'Breeder I',
        "bag_weight": key.bag_weight ? key.bag_weight : '',
        "no_of_bag": key.no_of_bags ? key.no_of_bags : '',
        "total_price": key.total_amt ? key.total_amt : '',
        "tag_data": key.tag_data ? key.tag_data : '',
        "production_type": this.productionType,
        "final_amt": this.ngForm.controls['final_grand_total_amt'].value - this.amount,
        "is_self": 1,
        "gst": this.ngForm.controls['totalgst_amt'].value,
        "total_lifting_price": this.ngForm.controls['final_grand_total_amt'].value ? this.ngForm.controls['final_grand_total_amt'].value : this.ngForm.controls['grand_total_amt'].value,
        "lifting_lots": [
          {
            "lot_no": key && key.lot_no ? key.lot_no.toString() : '',
            "lot_id": key && key.lot_id ? key.lot_id.toString() : '',

          }
        ],
        "lifting_tags": tagNoArray ? tagNoArray : [],

        "lifting_charges": additionCharges ? additionCharges : []
      });
    }
    const lifting_lots = data.flatMap(item => item.lifting_lots);

    // 2. Combine all tag_data
    const tag_data = data.flatMap(item => item.tag_data);

    // 3. Use the first item as the base and extend it
    const result =

    {
      ...data[0],
      lifting_lots,
      tag_data
    };

    // 4. Remove duplicated lifting_tags
    result.lifting_tags = data.flatMap(item => item.lifting_tags);
    // console.log('tres', result)


    this._productionCenter.postRequestCreator(route, { "data": result }, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        let liftingData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        let liftingId = liftingData && liftingData.id ? liftingData.id : ''
        // Swal.fire({
        //   title: '<p style="font-size:25px;">View Bill Receipt</p>',
        //   icon: 'success',
        //   confirmButtonText:
        //     'OK',
        //   confirmButtonColor: '#E97E15'
        // }.then(is));
        Swal.fire({
          title: '<p style="font-size:25px;">Lifting Data Saved Successfully </p>',
          showDenyButton: false,
          showCancelButton: false,
          confirmButtonText: "View Bill Receipt",
          // denyButtonText: `Don't save`,
          confirmButtonColor: '#E97E15'
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {
            this.isDivVisible1 = false;
            this.liftingTableData();
            let data = {
              year: this.ngForm.controls["year"].value ? this.ngForm.controls["year"].value : "",
              season: this.ngForm.controls["season"].value ? this.ngForm.controls["season"].value : "",
              crop_code: this.ngForm.controls['crop_code'].value ? this.ngForm.controls['crop_code'].value : "",
              variety_code: this.ngForm.controls['variety_code'].value ? this.ngForm.controls['variety_code'].value : "",
            };
            this._productionCenter.liftingData = data ? data : [];
            // console.log(this.AESKey, 'this.AESKey')
            const encryptedForm = CryptoJS.AES.encrypt(JSON.stringify({ id: liftingId }), this.AESKey).toString();
            let encryptedData = encodeURIComponent(encryptedForm);
            // console.log('encryptedData=================>', encryptedData)
            const decryptedBytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), this.AESKey);
            let decryptedId = JSON.parse(decryptedBytes.toString(CryptoJS.enc.Utf8)).id;
            // console.log('decryptedId=================>', decryptedId)
            encryptedData = encryptedData ? encryptedData.trim() : '';
            this.route.navigate(['Bill-Receipt/' + encryptedData]);
          } else if (result.isDenied) {
            Swal.fire("Changes are not saved", "", "info");
          }
        });
        // this.checkRunningNumber();

      } else if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 400) {
        Swal.fire({
          title: '<p style="font-size:25px;">Please Fill All Mandatory Field And Lot Details.</p>',
          icon: 'warning',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        });
      }
    })
  }

  async saveFormData() {    
          const controls = this.ngForm.controls; 
          console.log("this.ngForm.invalid",this.ngForm.invalid);
              
          if (this.ngForm.invalid) {
            Object.keys(controls).forEach(key => {
            const control = controls[key];

            if (control.invalid) {
              console.log(`❌ Field: ${key}`);
              console.log("   Value:", control.value);
              console.log("   Errors:", control.errors);
              console.log("   Touched:", control.touched);
              console.log("   Dirty:", control.dirty);
            }
          });
          }
          if (this.selectedvarietytype?.toLowerCase() == 'hybrid' && !this.variety_line_code) {
          Swal.fire({
            title: '<p style="font-size:25px;">Please Select Parental Line.</p>',
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });
          return;
          }
          if (this.ngForm.invalid) {
            Swal.fire({
              title: '<p style="font-size:25px;">Please Select All Required Fields.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
      
          if (!controls['dd_no'].value && controls['draft'].value === 'demand_draft') {
            Swal.fire({
              title: '<p style="font-size:25px;">Please Enter DD Number.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
           
          const inventoryItems = controls['inventory_item_array'].value || [];    
          const invalidItem = inventoryItems.find(item => !item.total_amt || item.total_amt <= 0);    
          if (invalidItem) {
            Swal.fire({
              title: '<p style="font-size:25px;">Per Unit MRP cannot be zero.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
      
          // const finalAmt = controls['final_grand_total_amt'].value - this.amount;
       const finalAmt =this.ngForm.controls['final_grand_total_amt'].value 
      //  console.log("finalAmt...",finalAmt);
       
       
          if (!finalAmt || finalAmt <= 0) {
            Swal.fire({
              title: '<p style="font-size:25px;">Final amount cannot be zero.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
       
          const chargeMap: any = {
            "Mou charges": ["mou_amt", "mougst_amt"],
            "License fee": ["licence_amt", "licencegst_amt"],
            "PPV fee": ["ppv_amt", "ppvgst_amt"],
            "Royalty": ["rlt_amt", "rltgst_amt"],
            "Transportation": ["transport_amt", "transportgst_amt"],
            "Postage": ["postage_amt", "postagegst_amt"],
            "Packing": ["packing_amt", "packinggst_amt"],
            "Other": ["other_amt", "othergst_amt"]
          };
      
          const additionCharges = (controls['selectedCharges'].value || [])
            .map(ele => {
      
              const config = chargeMap[ele.charges];
              if (!config) return null;
      
              const [amtKey, gstKey] = config;
      
              const amount = +controls[amtKey].value || 0;
              const gst = +controls[gstKey].value || 0;
      
              return {
                name: amtKey === 'other_amt' ? (controls['other_amt_text'].value || '') : '',
                gst,
                additional_charges_id: ele.id,
                total_amount: amount,
                after_apply_gst: amount + (amount * gst / 100)
              };
      
            })
            .filter(Boolean);    
           
          const data = inventoryItems.map(key => {
      
            let bagWeight = key.bag_size || key.bag_weight;
      
            if (!bagWeight && key.lot_no) {
              const lotValue = Array.isArray(key.lot_no) ? key.lot_no[0] : key.lot_no;
              const match = lotValue.match(/\(([\d.]+)\s*Kg\)/);
              bagWeight = match ? parseFloat(match[1]) : '';
            }
      
            const tagNoArray = (key.tag_no || []).map(tag => ({
              tag_no: tag.tag_no,
              tag_size: parseFloat(bagWeight)
            }));
            // console.log("this.spaId",this.spaId);
            const indentorId = this.indenter_id1;
            const stateCode = this.ngForm.controls['state_code'].value;
            const spaCode = this.ngForm.controls['spa_code'].value;
            const spaID = this.ngForm.controls['spa_id'].value;
            // const spaOther = this.ngForm.controls['spas_type'].value
                
            return {
      
              year: controls['year'].value,
              season: controls['season'].value,
              crop_code: controls['crop_code'].value,
              otherSpaName: this.ngForm.controls['otherSpaName'].value,
              otherSpaMobile: this.ngForm.controls['otherSpaMobile'].value, 
              otherSpaEmail: this.ngForm.controls['otherSpaEmail'].value ,
              otherSpaAddress: this.ngForm.controls['otherSpaAddress'].value,
              variety_code: this.ngForm.controls['variety_code'].value,
              variety_line_code: this.variety_line_code ? this.variety_line_code : null,
      
              indentor_id: indentorId ?indentorId :  null,
              spa_state_code: stateCode ? stateCode : null,
              spa_code: spaCode? spaCode : null,
      
              reason_id: controls['reason_id'].value ,
              paid_by: controls['draft'].value,
              payment_method_no: controls['dd_no'].value,
      
              per_unit_price: key.mrp_per_unit,
              breeder_class: key.breeder_class || 'Breeder I',
              is_surplus: 0,
              spas_type: this.showOtherInput ? 'OTHER': 'NORMAL', 
              // spa_id:  this.spa_id ? this.spa_id : null,
              spa_id: spaID ? spaID : null,
              bag_weight: bagWeight,
              no_of_bag: key.no_of_bags || '',
              total_price: controls['final_grand_total_amt'].value || '',
              tag_data: key.tag_data || '',
      
              final_amt: controls['final_grand_total_amt'].value,
      
              is_self: 1,
              production_type: this.productionType,
      
              gst: controls['totalgst_amt'].value,
      
              total_lifting_price:  
                controls['final_grand_total_amt'].value ||
                controls['grand_total_amt'].value,
      
              lifting_lots: [{
                lot_no: key.lot_no?.toString() || '',
                lot_id: key.lot_id?.toString() || ''
              }],
      
              lifting_tags: tagNoArray,
      
              lifting_charges: additionCharges
      
            };
      
          });
       
          const payload = await this.transformLiftingData(data);
      
          const route = "add-lifting-data-v2";
       
          this._productionCenter
            .postRequestCreator(route, payload, null)
            .subscribe(res => {
      
              const response = res?.EncryptedResponse;
      
              if (response?.status_code === 200) {
      
                const liftingId = response?.data?.id;
      
                Swal.fire({
                  title: '<p style="font-size:25px;">Lifting Data Saved Successfully</p>',
                  confirmButtonText: "View Bill Receipt",
                  confirmButtonColor: '#E97E15'
                }).then(result => {
      
                  if (!result.isConfirmed) return;
      
                  const encryptedForm = CryptoJS.AES.encrypt(
                    JSON.stringify({ id: liftingId }),
                    this.AESKey
                  ).toString();
      
                  const encryptedData = encodeURIComponent(encryptedForm);
      
                  this.route.navigate(['Bill-Receipt/' + encryptedData]);
      
                });
      
              }
      
              else if (response?.status_code === 400) {
      
                Swal.fire({
                  title: '<p style="font-size:25px;">Please Fill All Mandatory Field And Lot Details.</p>',
                  icon: 'warning',
                  confirmButtonText: 'OK',
                  confirmButtonColor: '#E97E15'
                });
      
              }
      
            });
      
    }
    async transformLiftingData(data: any[]): Promise<any> {
    
        if (!data || !data.length) {
          return { common_data: {}, items: {} };
        }
         
        const commonKeys = [
          "otherSpaName",
          "otherSpaMobile",
          "otherSpaEmail",
          "otherSpaAddress",
          "year",
          "season",
          "crop_code",
          "variety_code",
          "variety_line_code",
          "indentor_id",
          "spa_state_code",
          "spa_code",
          "is_surplus",
          "spas_type",
          "spa_id",
          "reason_id",
          "per_unit_price",
          "paid_by",
          "total_price",
          "payment_method_no",
          "breeder_class",
          "final_amt",
          "is_self",
          "production_type",
          "gst",
          "total_lifting_price",
          "lifting_charges"
        ];
     
        const common_data: any = {};
    
        commonKeys.forEach(key => {
          common_data[key] = data[0][key];
        });
        
      const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
      const data1 = JSON.parse(BHTCurrentUser);
      this.loggedUserId = data1.id 
      common_data.user_id = this.loggedUserId;   
        const items: any = {};  
        data.forEach(row => {  
          const lot = row.lifting_lots?.[0] || {};
          const lotNo = lot.lot_no;  
          const item: any = { ...row };  
          /* remove common fields */
          commonKeys.forEach(key => delete item[key]);  
          /* remove unwanted fields */
          delete item.tag_data;  
          /* convert lifting_lots → lifting_lot */
          item.lifting_lot = lot;
          delete item.lifting_lots;
    
          if (!items[lotNo]) {
            items[lotNo] = [];
          }
    
          items[lotNo].push(item);
    
        });
    
        return {
          common_data,
          items
        };
    }
  toggleSearchFirst1(data) {
    // console.log("data", data);

    // this.renderer.setProperty(window, 'scrollTo', { top: 0, behavior: 'smooth' });
    const encryptedForm = CryptoJS.AES.encrypt(JSON.stringify({ id: data }), this.AESKey).toString();
    let encryptedData = encodeURIComponent(encryptedForm);
    // console.log('encryptedData=================>', encryptedData)
    const decryptedBytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), this.AESKey);
    let decryptedId = JSON.parse(decryptedBytes.toString(CryptoJS.enc.Utf8)).id;
    // console.log('decryptedId=================>', decryptedId)
    encryptedData = encryptedData ? encryptedData.trim() : '';
    this.route.navigate(['Bill-Receipt/' + encryptedData]);

  }
  getUnit(item) {
    let value = this.ngForm.controls['crop_code'].value && (this.ngForm.controls['crop_code'].value.slice(0, 1)) == 'A' ? 'Qt' : 'Kg';
    this.unit = value
    return value

  }
  Cancel() {
    this.searchClicked1 = false;
    this.visibleTable = false;
    this.selectedOption = '';
    this.isDivVisible = false;
  }
  // getReason() {
    // this._productionCenter.postRequestCreator('get-commnets-list', null).subscribe(apiresponse => {
    //   let res = apiresponse && apiresponse.EncryptedResponse && apiresponse.EncryptedResponse.data ? apiresponse.EncryptedResponse.data : '';
    //   this.reasonData = res;
    // })
  // }
  getInvoiceData() {
    const param = {
      search: {
        variety_code: this.variety_code,
        variety_line_code: this.variety_line_code,
        crop_code: this.ngForm.controls['crop_code'].value,
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        indenter_id: this.indentorId ? this.indentorId : '',
        spa_code: this.spaId ? this.spaId : '',
        state_code: this.state_code ? this.state_code : ''
        // crop:this.ngForm.controls['crop_code'].value,
      }
    }
    this._productionCenter.postRequestCreator('get-generate-invoice-data', param).subscribe(apiResponse => {
      let data = apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data ? apiResponse.EncryptedResponse.data : '';
      this.breederStack = data;
      let res = data.filter((arr, index, self) =>
        index === self.findIndex((t) => (t.receipt_requestsid === arr.receipt_requestsid)))
      this.totalAmount = res && res[0] && res[0].grand_total ? res[0].grand_total : '';
      this.payment_method = res && res[0] && res[0].payment_method ? res[0].payment_method : '';
      this.amount = res && res[0] && res[0].amount ? res[0].amount : 0
      // console.log(data, 'datadatadata')
    })

  }
  // validateInput(event: Event): void {
  //   const inputElement = event.target as HTMLInputElement;
  //   const inputValue = inputElement.value;
  //   const numericValue = inputValue.replace(/[^0-9]/g, '');
  //   inputElement.value = numericValue;
  // }
  validateInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    const numericValue = inputValue.replace(/[^0-9]/g, ''); // Keep only numeric characters

    inputElement.value = numericValue; // Update the input field to display only numbers

    // Manually update the mobile_no form control value with the cleaned numeric value
    this.ngForm.controls['mobile_no'].setValue(numericValue, { emitEvent: false });

    // Log the saved mobile_no to the console
    // console.log('Saved Mobile No:', this.ngForm.controls['mobile_no'].value);
  }

  // otherClicked(): void {
  //   console.log("Other option selected. Preparing to enter custom SPA name.");
  //   this.selectSpa = 'Other'; // Set the dropdown button text
  //   this.showOtherInput = true; // Show the input box
  //   this.ngForm.controls['spa_code'].patchValue(null); // Clear spa_code for "Other"
  //   this.ngForm.controls['spa_id'].patchValue(null);   // Clear spa_id for "Other"
  //   this.ngForm.controls['spa_text'].setValue(null);   // Clear spa_text for "Other"
  //   console.log("Cleared SPA-related form controls: spa_code, spa_id, spa_text.");
  // }

  // updateOtherSpa(): void {
  //   const otherSpaName = this.ngForm.get('otherSpaName')?.value?.trim();
  //   console.log("Value of otherSpaName at blur event:", otherSpaName);

  //   if (otherSpaName && otherSpaName !== '') {
  //     console.log(`Custom SPA name entered: ${otherSpaName}`);
  //     this.ngForm.controls['selectSpa'].patchValue(otherSpaName, { emitEvent: false });
  //     console.log("Custom SPA name patched to form control 'selectSpa':", otherSpaName);
  //   } else {
  //     console.warn("Custom SPA name is empty or invalid. No update applied.");
  //     this.ngForm.controls['selectSpa'].patchValue(null, { emitEvent: false });
  //   }
  // }
  otherClicked(): void {
    this.selectSpa = 'Other'; // Set the dropdown button text
    this.showOtherInput = true; // Show the input box
    this.ngForm.controls['spas_type'].setValue('OTHER')
    // console.log("this.ngForm.controls['spas_type']",this.ngForm.controls['spas_type']);
    // console.log("this.ngForm.controls['spas_type'111]",this.ngForm.controls['spas_type'].value);

    this.ngForm.controls['spa_code'].patchValue(null); // Clear spa_code for "Other"
    this.ngForm.controls['spa_id'].patchValue(null);   // Clear spa_id for "Other"
    this.ngForm.controls['spa_text'].setValue(null);   // Clear spa_text for "Other"
    this.ngForm.controls['mobile_no'].setValue(null);
    this.ngForm.controls['address'].setValue(null);
    this.makeOtherSpaFieldsRequired(false);
    this.applyOtherSpaValidators(true);
  }
    private makeOtherSpaFieldsRequired(isRequired: boolean): void {
    const controls = ['otherSpaName', 'otherSpaMobile', 'otherSpaEmail', 'otherSpaAddress'];

    controls.forEach(controlName => {
      const control = this.ngForm.get(controlName);
      if (isRequired) {
        control?.setValidators([Validators.required]);
      } else {
        control?.clearValidators();
      }
      control?.updateValueAndValidity();
    });
  }
    private applyOtherSpaValidators(isRequired: boolean): void {
    const nameCtrl = this.ngForm.get('otherSpaName');
    const mobileCtrl = this.ngForm.get('otherSpaMobile');
    const emailCtrl = this.ngForm.get('otherSpaEmail');
    const addressCtrl = this.ngForm.get('otherSpaAddress');

    if (isRequired) {
      nameCtrl?.setValidators([Validators.required]);
      mobileCtrl?.setValidators([
        Validators.required,
        Validators.pattern('^[0-9]{10}$')  // exactly 10 digits
      ]);
      emailCtrl?.setValidators([
        Validators.required,
        Validators.email
      ]);
      addressCtrl?.setValidators([Validators.required]);
    } else {
      nameCtrl?.clearValidators();
      mobileCtrl?.clearValidators();
      emailCtrl?.clearValidators();
      addressCtrl?.clearValidators();
    }

    nameCtrl?.updateValueAndValidity();
    mobileCtrl?.updateValueAndValidity();
    emailCtrl?.updateValueAndValidity();
    addressCtrl?.updateValueAndValidity();
  }
  updateOtherSpa(): void {
    const otherSpaName = this.ngForm.get('otherSpaName')?.value?.trim();
    if (otherSpaName && otherSpaName !== '') {
      this.ngForm.controls['selectSpa'].patchValue(otherSpaName, { emitEvent: false });
    } else {
      this.ngForm.controls['selectSpa'].patchValue(null, { emitEvent: false });
    }
  }

  onInputChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const newValue = inputElement.value.toUpperCase();
    this.ngForm.controls['address'].setValue(newValue);
    // console.log('Saved address:', this.ngForm.controls['address'].value);
  }

  spa(item: any): void {

    // console.log("item ", item);
    this.showOtherInput = false;
    this.selectSpa = item && item.spa_name ? item.spa_name : '';
    this.ngForm.controls['spa_text'].setValue('', { emitEvent: false }); // Clear search input
    this.allSpaData = [...this.spalistSecond];  
    this.dropdownList22=[...this.dropdownList22Second]// Reset the dropdown data
    this.ngForm.controls['selectSpa'].setValue(item && item.spa_id ? item.spa_id : '');
    // console.log("spa_code selected ",this.ngForm.controls['selectSpa'].setValue(item && item.spa_code ? item.spa_code : ''))
    this.address = item.address || ''; // Map address
    // console.log("item?.address", item.address);

    this.mobile_number = item?.mobile_number || ''; // Map mobile number

    // Check if the SPA ID exists for the selected item
    if (item.spa_id) {
      // console.log("item?.spa_id", item.spa_id);   // Set address in the form  
      this.ngForm.controls['address'].patchValue(item.address); // Set address in the form
      this.ngForm.controls['mobile_no'].patchValue(item.mobile_number); // Set mobile in the form

      this.ngForm.controls['spa_code'].patchValue(item.spa_code);
      this.ngForm.controls['spa_id'].patchValue(item.spa_id);
      // console.log("SPA code patched successfully:", this.ngForm.controls['spa_code'].value);
    } else {
      // console.error('Invalid SPA selected or missing details.');
      this.ngForm.controls['address'].patchValue('');
      this.ngForm.controls['mobile_no'].patchValue('');
    }
  }



  spaClick() {
    document.getElementById('selectSpa').click();
  }
  varietyClick() {
    document.getElementById('selectVariety').click();
  }
  dClick() {
    document.getElementById('selectDistrict').click();
  }
  variety(item): void {
    this.selectVariety = item && item.variety_name ? item.variety_name : '';
    this.selectedvarietytype =item.variety_type 
    this.ngForm.controls['variety_text'].setValue('', { emitEvent: false }); // Fix typo
    this.varietyData1 = [...this.varietyListSecond]; // Reset the filtered list
    this.ngForm.controls['variety'].setValue(item && item.variety_code ? item.variety_code : '');
    this.ngForm.controls['variety_code'].patchValue(item.variety_code);
    if ( this.selectedvarietytype == "Hybrid" || this.selectedvarietytype == "hybrid") {
      this.liftingselfVarietyLine();
      this.hybridvariety = true;
    } else {
      this.hybridvariety = false;
    } 
    // this.liftingselfVarietyLine()
    this.liftingLotNoData();
    // this.liftingTagNoData();
    // console.log("this.ngForm.controls['variety_code']",this.ngForm.controls['variety_code'].value);    
  }
  varietyLine(item): void { 
    // console.log("item22",item);    
    // this.ngForm.controls['variety_line'].patchValue(item.line_variety_code);
    this.variety_line_code = item.line_variety_code;
    this.liftingLotNoData();
  }

  // getVarietyDetails() {
  //   const getLocalData = localStorage.getItem('BHTCurrentUser');
  //   let data = JSON.parse(getLocalData)
  //   let UserId = data.id
  //   // let route = "get-carry-over-variety";
  //   let route = "get-bsp-proforma-1s-varieties-level-1";
  //   const param = {
  //     search: {
  //       year: this.ngForm.controls['year'].value,
  //       season: this.ngForm.controls['season'].value,
  //       crop_code: this.ngForm.controls['crop'].value,
  //       user_id: UserId ? UserId.toString() : '',
  //       production_type: this.productionType
  //     }

  //   }
  //   ''
  //   this.productionService.postRequestCreator(route, param).subscribe(data => {
  //     let response = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
  //     this.response = response;
  //     this.Variety = response && response.varietyList ? response.varietyList : '';
  //     this.VarietySecond = this.Variety;
  //     this.VarietyList1 = this.Variety;
  //     this.VarietyList = this.Variety;
  //     // if (this.ngForm.controls['variety'].value) {
  //     //   this.varietyListDetails = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
  //     // }
  //   })
  // } 

  productionTypeValue(value) {
    if (value) {
      this.productionType = value;
      if (this.productionType == "National") {
        // this.router.navigate(['lifting']); 
        this.isDisableNational = false;
        this.isDisableDirect = true;
        this.isDisableNormalTemp = true;
        this.isSelfSurplusIndent = true;
        this.isDisableNormalSurplus = true;
      } else if (this.productionType == "direct") {
        // this.router.navigate(['lifting']); 
        this.isDisableNational = true;
        this.isDisableDelay = false; 
        this.isDisableNormalTemp = true;
        this.isSelfSurplusIndent = true;
        this.isDisableNormalSurplus = true;
      } else if (this.productionType == "Surplus") {
        this.isDisableNational = true;
        this.isDisableDirect = true;
        this.isDisableNormalTemp = true;
        this.isSelfSurplusIndent = true;
        this.isDisableNormalSurplus = false;
      } else if (this.productionType == "national_temp") {
        this.isDisableNational = true;
        this.isDisableDirect = true;
        this.isDisableNormalSurplus = true;
        this.isSelfSurplusIndent = true;
        this.isDisableNormalTemp = false;
      } else if (this.productionType == "self_surplus_indent") {
        this.isDisableNational = true;
        this.isDisableDirect = true;
        this.isDisableNormalSurplus = true;
        this.isDisableNormalTemp = true;
        this.isSelfSurplusIndent = false;
      } else {
        // this.isDisableNormal= false;
        // this.isDisableDelay= false;
        // this.isDisableNormalReallocate= true;
      }
    }
    // this.getYear();
  }
  resetRadioBtn() {
    window.location.reload();
    this.productionType = ""
  }
  allowDecimal(event: KeyboardEvent) {
  const charCode = event.which ? event.which : event.keyCode;
  const value = (event.target as HTMLInputElement).value;

  // Allow only digits and one decimal point
  if (
    charCode !== 46 && // .
    (charCode < 48 || charCode > 57)
  ) {
    event.preventDefault();
  }

  // Prevent multiple decimal points
  if (charCode === 46 && value.includes('.')) {
    event.preventDefault();
  }
}
}