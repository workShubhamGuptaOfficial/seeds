import { Component, Input, OnInit, Renderer2, ViewChild } from '@angular/core';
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
@Component({
  selector: 'app-lifting',
  templateUrl: './lifting.component.html',
  styleUrls: ['./lifting.component.css']
})

export class LiftingComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  @Input() productionType: string;
  ngForm: FormGroup = new FormGroup([]);
  loggedUserId: any;
  inventoryYearData: any;
  inventorySeasonData: any;
  inventoryVarietyData: any;
  isRadioSelected = false;
  datatodisplay = [];
  isSearch: boolean;
  visibleTable: boolean = false;
  isCrop: boolean;
  showTab: boolean;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  inventoryData = [];
  dropdownSettings: IDropdownSettings = {};
  dropdownSettings2: IDropdownSettings = {};
  dropdownSettings3: IDropdownSettings = {};
  dropdownSettings4: IDropdownSettings = {}
  dropdownSettingsVariety: IDropdownSettings = {};
  // allData: any;

  dropdownSettings1 = {
    singleSelection: false,
    idField: 'id',
    textField: 'charges',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 2,
    allowSearchFilter: true,
    maxHeight: 70,
  };
  dropdownTagSettings2: IDropdownSettings = {};
  dropdownSettingsTests: IDropdownSettings = {};
  dropdownSettingsTag: IDropdownSettings = {};
  selectedItems: any;
  dropdownList = [];
  dropdownList1: any;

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
  allData: any;


  // dropdownSettings: IDropdownSettings = {};
  // cropName = [
  //   {
  //     crop_name: 'Wheat',
  //     crop_code: 'A01012'
  //   },
  //   {
  //     crop_name: 'Paddy (Dhan)',
  //     crop_code: 'A01012'
  //   },
  // ];
  // cropNameSecond = [
  //   {
  //     crop_name: 'Wheat',
  //     crop_code: 'A01012'
  //   },
  //   {
  //     crop_name: 'PADDY (Dhan)',
  //     crop_code: 'A01012'
  //   },
  // ];


  // yearOfIndent = [
  //   {
  //     'year': '2024-25',
  //     'value': '2024'
  //   },
  //   {
  //     'year': '2023-24',
  //     'value': '2023'
  //   },
  //   {
  //     'year': '2022-23',
  //     'value': '2022'
  //   },
  //   {
  //     'year': '2021-22',
  //     'value': '2021'
  //   }
  // ]
  // seasonlist = [
  //   {
  //     season: 'Kharif',
  //     season_code: 'K'
  //   },
  //   {
  //     season: 'Rabi',
  //     season_code: 'R'
  //   },
  // ];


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

  // lotNoDetailsData: any = [
  //   { lot_id: 810, lot_no: "SEP23-0001-001-2 (i)" },
  //   { lot_id: 811, lot_no: "SEP23-0001-001-2 (ii)" },
  //   { lot_id: 812, lot_no: "SEP23-0001-001-2 (iii)" },
  //   { lot_id: 813, lot_no: "SEP23-0001-001-2 (iv)" },
  //   { lot_id: 814, lot_no: "SEP23-0001-001-2 (v)" },
  //   { lot_id: 815, lot_no: "SEP23-0001-001-2 (vi)" },
  // ];


  showTable = false;
  showTable1 = false;
  showTable2 = false;
  varietyCategories: any[];
  addVarietySubmission: any[];
  varietyList: any;
  dummyData: { variety_id: string; variety_name: string; indent_quantity: number; bsp2Arr: any[]; }[];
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
  paymentMethod = [
    {
      value: 'Cash',
      name: 'Cash'
    },
    {
      value: 'Demand Draft',
      name: 'Demand Draft'
    },
    {
      value: 'Online',
      name: 'Online/UPI'
    }
  ];
  variety_name: any;
  indentor_name: any;
  spaName: any;
  allocated_quantity: any;
  breederStack: any;
  totalAmount: any;
  payment_method: any;
  amount: any;
  isButtonDisabled: boolean;
  searchClicked2: boolean;
  tagNoDetailsDatasecond: any[];
  tagNoArrayData: any = [];
  response: any;
  Variety: any;
  response3: any;
  response2: any;
  isUnique: boolean;
  visiblePackingCharges: boolean;
  visibleTransportCharges: boolean;
  visiblePostageCharges: boolean;
  spa_id: any;
  parental_name: any;
  totallifting: any;
  varietycount: number;
  varietyPriceList: any;
  mrptotal: number;
  grandtotal1: number;
  totalAmount1: any;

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
  constructor(private service: SeedServiceService, private productionService: ProductioncenterService, private fb: FormBuilder, private formBuilder: FormBuilder, private _productionCenter: ProductioncenterService, private route: Router,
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
      selectSpa: [''],
      indent_qnt: [''],
      otherInput: [''],
      state_text: [''],
      district_text: [''],
      variety_text: [''],
      indenter_text: [''],
      spa_code: [''],
      spa_id: [''],
      spa_text: [''],
      variety_notification_year: [''],
      state: [''],
      state_code: [''],
      otherSpaName: [''],
      address: ['NA'],
      district: [''],
      mobile_no: ['NA'],
      // [Validators.pattern(/^[6-9]\d{9}$/)]
      reason_id: [''],
      dd_no: [''],
      variety_line_code: [''],
      crop_code: [''],
      variety_array: [''],
      indenter_array: [''],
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
      draft: [""],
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
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        this.searchClicked2 = false;
        this.ngForm.controls['season'].enable();
        this.ngForm.controls['season'].setValue('');
        this.ngForm.controls['crop_text'].disable();
        this.ngForm.controls['search_click'].disable();
        this.variety_code = ''
        this.selectCrop = "";
        this.seasonlist=[]
        // this.generateSampleSlipData.clear();
        this.liftingSeasonData();
      }
    });

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        this.searchClicked2 = false;
        this.ngForm.controls['crop_text'].enable();
        this.ngForm.controls['search_click'].disable();
        // this.generateSampleSlipData.clear();
        this.selectCrop = "";
        this.variety_code = '';
        this.liftingCropData();
      }
    });

    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        this.searchClicked2 = false;
        this.ngForm.controls['search_click'].enable();
        this.cropName = this.cropNameSecond
        let response = this.cropName.filter(x => x.crop_name.toLowerCase().includes(newValue.toLowerCase()))
        this.cropName = response
      }
    });
    this.ngForm.controls['variety_array'].valueChanges.subscribe(newValue => {
      this.variety_code = '';
      this.liftingTableData()
    });
    this.ngForm.controls['indenter_array'].valueChanges.subscribe(newValue => {
      this.liftingTableData()
    });
    this.ngForm.controls['spa_array'].valueChanges.subscribe(newValue => {
      this.liftingTableData()
    });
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
    this.loggedUserId = data.id
    this.sppCode = data.code;
    this.liftingYearData();
    // this.liftingTableData(null);
    // this.lotNoData();
    this.fetchData();
    this.calculateGrandTotal();

    this.dropdownSettings = {
      singleSelection: false,
      idField: 'tag_no',
      textField: 'tag_no',
      allowSearchFilter: true
    };

    this.dropdownSettingsVariety = {
      singleSelection: false,
      idField: 'variety_id',
      textField: 'variety_name',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

    this.dropdownSettings3 = {
      singleSelection: false,
      idField: 'indent_of_breeder_id',
      textField: 'state_name',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

    this.dropdownSettings4 = {
      singleSelection: false,
      idField: 'spa_code',
      textField: 'agency_name',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };
    // this.getReason()
  }

  liftingTableData(data = null): void {
    const route = "get-lifting-table-data";
    let variety = this.ngForm.controls['variety_array'].value;
    let indentor = this.ngForm.controls['indenter_array'].value;
    let spaArray = this.ngForm.controls['spa_array'].value;
    let varietyData = [];
    let indentorData = [];
    let spaData = []
    if (variety && variety.length > 0) {
      variety.forEach((el => {
        varietyData.push(el && el.variety_id ? el.variety_id : '')
      }))
    }
    if (indentor && indentor.length > 0) {
      indentor.forEach((el => {
        indentorData.push(el && el.indent_of_breeder_id ? el.indent_of_breeder_id : '')
      }))
    }
    if (spaArray && spaArray.length > 0) {
      spaArray.forEach((el => {
        spaData.push(el && el.spa_code ? el.spa_code : '')
      }))
    }
    const matchedSPAs = [];
    if (spaData && spaData.length > 0) {
      // this.allData.forEach(el=>)
      this.allData.forEach(variety => {
        variety.allocation_to_indentor_for_lifting_seed_production_cnter.forEach(indentor => {
          indentor.spas.forEach(spa => {
            if (spaData.includes(spa.spa_code)) {
              matchedSPAs.push(indentor.indent);
            }
          });
        });
      });
    }
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data1 = JSON.parse(getLocalData)
    let UserId = data1.id
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        variety_id: varietyData && varietyData.length > 0 ? varietyData : '',
        indenter_id: indentorData && indentorData.length > 0 ? indentorData : "",
        spa_code: spaData && spaData.length ? spaData : '',
        indenter: matchedSPAs && matchedSPAs.length > 0 ? matchedSPAs : '',
        user_id: UserId ? UserId.toString() : '', 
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
        // this.allData = result;
        this.allData = response;

        // if (this.searchClicked1 === true && this.searchClicked2 === true) {
        //   this.allData = result;
        // } else if (this.searchClicked2 === true) {
        //   this.allData = response;
        // }


        // this.allData = response;
        let filerData = []
        this.checkIfButtonShouldBeDisabled();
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
      this.allData = [];
    });
  }
  getRowSpanForVariety(data: any[], currentVarietyName: string): number {
    // Filter the rows with the same variety_name
    return data.filter(item => item.variety_name === currentVarietyName).reduce((totalRows, item) => {
      // Sum the rows for each SPA and its lifting details
      return totalRows + item.spas.reduce((spaRows, spa) => {
        return spaRows + (spa.lifting_details?.length || 1); // Default to 1 if no lifting details
      }, 0);
    }, 0);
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


  shouldShowSpaCell(spas: any[], spaIndex: number): boolean {
    const currentSpaName = spas[spaIndex]?.name?.trim();
    const previousSpaName = spaIndex > 0 ? spas[spaIndex - 1]?.name?.trim() : null;

    return currentSpaName !== previousSpaName;
  }


  // lotNoData()
  liftingVarietyData(): void {
    const route = "get-lifting-variety";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.varietyData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
      }
    })
  }

  onVarietySelect(item: any) {
  }

  onVarietySelectAll(items: any) {
  }

  liftingIndenterData(): void {
    const route = "get-lifting-indenter";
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
  }

  onIndenterSelectAll(items: any) {
  }

  liftingSPAData(): void {
    const route = "get-lifting-spa";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.dropdownList3 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
      }
    })
  }

  onSPASelect(item: any) {
  }

  onSPASelectAll(items: any) {
  }
  // liftingTagNoData(): void {
  //   const route = "get-lifting-tag-no";
  //   const param = {
  //     search: {
  //       year: this.ngForm.controls['year'].value,
  //       season: this.ngForm.controls['season'].value,
  //       crop: this.ngForm.controls['crop_code'].value,
  //       variety_code: this.variety_code ?   this.variety_code : this.ngForm.controls['variety_code'].value,
  //       parental_line:this.variety_line_code ? this.variety_line_code:''
  //     }
  //   };

  //   this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
  //     if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
  //       // this.dropdownList4 = (res.EncryptedResponse.data || []).map(item => {
  //       //   return { id: item.tag_no, tag_no: item.tag_no, lot_id: item.lot_id, lot_no: item.lot_no, no_of_bags: item.no_of_bags, bag_size: item.bag_size, tag_id: item.tag_id };
  //       // });

  //       this.dropdownList4 =  res.EncryptedResponse.data || []
  //     } else {
  //       this.dropdownList4 = [];
  //     }
  //   }, error => {
  //     this.dropdownList4 = [];
  //   });
  //   if(this.dropdownList4 && this.dropdownList4.length>0){
  //     this.dropdownList4= this.dropdownList4.sort((a, b) => b.tag_id - a.tag_id)
  //   }
  // }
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



  onTagNoSelectOld(item: any) {
    // console.log('Tag No selected:', item);
    this.tagNoArrayData.push(item);
    // console.log('this.tagNoArrayData', this.tagNoArrayData);
  }
  // onTagNoSelect(item: any, i) {
  //   this.tagNoArrayData.push(item);
  //   let tagArrayData = [];
  //   this.tagNoArrayData.forEach(tag => {
  //     const matchedTag = this.dropdownList4.find(item => item.tag_no === tag.tag_no);
  //     tagArrayData.push(matchedTag.bag_size)
  //   });
  //   this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(tagArrayData && tagArrayData[0] ? tagArrayData[0] : '')
  //   console.log('this.tagNoArrayData===', this.tagNoArrayData);
  //   console.log('tagArrayData=', tagArrayData[0]);
  //
  //   if (this.tagNoArrayData.length > 1) {
  //     let uniqueData = tagArrayData.filter((value, index, self) => self.indexOf(value) === self.lastIndexOf(value));
  //     // Find values that appear more than once (duplicate values)
  //     let duplicateData = tagArrayData.filter((value, index, self) => self.indexOf(value) !== self.lastIndexOf(value));
  //     // Handle case if no unique data found
  //     if (uniqueData.length === 0) {
  //       console.log("No unique data found.");
  //       this.isUnique = true
  //     } else {
  //       this.isUnique = false
  //       Swal.fire({
  //         title: '<p style="font-size:25px;">Only tags of the same bag size can be selected together.</p>',
  //         icon: 'warning',
  //         confirmButtonText:
  //           'OK',
  //         confirmButtonColor: '#E97E15'
  //       });
  //       return;
  //     }
  //     // Handle case if there are any duplicate data
  //     if (duplicateData.length === 0) {
  //       console.log("No duplicate data found.");
  //       // this.isUnique = false
  //     } else {
  //       console.log("Duplicate data:", duplicateData);
  //       this.isUnique = true
  //     }
  //   } else {
  //     this.isUnique = true
  //   }
  // }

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

  // onTagNoSelectAll(items: any) {
  //   this.tagNoArrayData.push(items);
  // }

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


  onItemDeSelectTagDataOld(items: any) {
    // console.log('All Tag Nos deselected:', items);
    this.tagNoArrayData.pop(items);
    // console.log('this.tagNoArrayData deselected', this.tagNoArrayData);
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

  formatTagNumbers(tagNumbers: any[]): string {
    // console.log('Raw tagNumbers:', tagNumbers);

    if (!tagNumbers || !Array.isArray(tagNumbers) || tagNumbers.length === 0) {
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

  liftingYearData() {
    let route = "get-lifting-year";
    let param = {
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
    let route = "get-lifting-season";
    let param = {
      "search": {
        "year": this.ngForm.controls['year'].value,
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.seasonlist = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      }
    });
  }

  liftingCropData() {
    let route = "get-lifting-crop-data";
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
  liftingLotNoData() {
    let route = "get-lifting-lot-no-data-v2";
    let param = {

      year: this.ngForm.controls['year'].value,
      season: this.ngForm.controls['season'].value,
      crop_code: this.ngForm.controls['crop_code'].value,
      variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
      veriety_array: this.ngForm.controls['variety_array'].value,
      parental_line:this.variety_line_code ? this.variety_line_code:''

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
      bag_weight: ['',],
      no_of_bags: ['',],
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
  // tag_no_details_data
  // selectTagDetails(event, i) {
  //   let lotDetails = this.lotNoDetailsData.filter(item => item.lot_no == event.target.value)
  //   console.log(lotDetails,'lotDetails')
  //   if (lotDetails && lotDetails.length) {
  //     // this.ngForm.controls['inventory_item_array']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_no ? lotDetails[0].lot_no:'' )
  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_id ? lotDetails[0].lot_id : '')
  //     // let tagNoDetailsData = this.dropdownList4.filter(item => item.lot_no == this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_no'].value);
  //     // this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData)
  //     // Filter and sort the tagNoDetailsData array
  //    let tagNoDetailsData = this.dropdownList4.filter(item => item.lot_no === this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_no'].value).sort((a, b) => a.tag_no.localeCompare(b.tag_no)); // Sort by tag_no in ascending order

  //    // Set the sorted data in the form control
  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);

  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(lotDetails && lotDetails[0] && lotDetails[0].bag_weight ? lotDetails[0].bag_weight : '')
  //   }
  // }
   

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
    // console.log("usedTags",usedTags); 
    return usedTags;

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

  // selectTagDetails(event, i) {
  //   let tagNoArray = [];
  //   let tagNoDetailsData = [];
  //   let temp = [];
  //   let lotDetails = this.lotNoDetailsData.filter(item => item.lot_no == event.target.value)
  //   if (lotDetails && lotDetails.length) {
  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['lot_id'].setValue(lotDetails && lotDetails[0] && lotDetails[0].lot_id ? lotDetails[0].lot_id : '')
  //     this.tagNoArrayData.forEach((ele) => {
  //       tagNoArray.push(ele.tag_no);
  //     })
  //     if (tagNoArray && tagNoArray.length) {
  //       temp = this.dropdownList4.filter(item =>
  //         !tagNoArray.includes(item.tag_no)
  //       );
  //       tagNoDetailsData = temp
  //         .filter(item => item.lot_no === lotDetails[0]?.lot_no)
  //         .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
  //       this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
  //     } else {
  //       tagNoDetailsData = this.dropdownList4
  //         .filter(item => item.lot_no === lotDetails[0]?.lot_no)
  //         .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
  //       this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
  //     }
  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue(lotDetails && lotDetails[0] && lotDetails[0].bag_weight ? lotDetails[0].bag_weight : '')
  //   } else {
  //     tagNoDetailsData = this.dropdownList4
  //       .filter(item => item.lot_no === lotDetails[0]?.lot_no)
  //       .sort((a, b) => a.tag_no.localeCompare(b.tag_no));
  //     this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no_details_data'].setValue(tagNoDetailsData);
  //   }
  // }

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

    this.setMrpPerUnit(row);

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
      this.setMrpPerUnit(row);
      /** Collect tags already used globally */
      const usedTags = this.getUsedTags();

      /** Filter tags */
      let tempTags =  this.dropdownList4.filter(tag =>
        tag.lot_no === lotDetails.lot_no &&
        String(tag.bag_size) === String(lotDetails.bag_size) &&
        !usedTags.includes(tag.tag_no)
      );
      console.log("tempTags",tempTags);
      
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
 setMrpPerUnit(row: FormGroup) {
  const bagSize = Number(row.get('bag_weight')?.value); // use bag_weight
  if (!bagSize || !this.varietyPriceList?.length) {
    row.patchValue({ mrp_per_unit: 0 });
    return;
  }
  const priceObj = this.varietyPriceList.find(
    p => Number(p.bag_size) === bagSize
  );
  // console.log('MRP match:', priceObj);
  if (priceObj) {
    const mrpValue = Number(priceObj.per_qnt_mrp);
    // console.log(' MRP FOUND', mrpValue); 
    this.mrptotal =mrpValue
    this.grandTotal= this.mrptotal ? this.mrptotal : 0;
    row.patchValue({
      mrp_per_unit: mrpValue
    });
  } else {
    // console.log(' NO MRP FOUND');
    row.patchValue({
      mrp_per_unit: 0
    });
  }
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

  addItem() {
    this.inventoryItems.push(this.inventoryItemsForms());
      setTimeout(() => {
      this.gstCalculateValue('', 'per_unit_price');
    }, 0);
  }


  deleteItem(index: number) {
    this.inventoryItems.removeAt(index);
  }
  // getFilteredOptions() {
  //   let tagNoArray = [];
  //   this.tagNoArrayData.forEach((ele) => {
  //     tagNoArray.push(ele.tag_no);
  //   })
  //   let temp = this.dropdownList4.filter(item =>
  //     !tagNoArray.includes(item.tag_no)
  //   );
  // }

  getFilteredOptions() {

    let tagNoArray = [];

    this.tagNoArrayData.forEach(ele => {
      tagNoArray.push(ele.tag_no);
    });

    let temp = this.dropdownList4.filter(item =>
      !tagNoArray.includes(item.tag_no)
    );

    return temp;

  }


  addToTableOld(inventoryItems) {
    this.visibleTable = true;
    this.fetchInviceData();
  }

  // addToTable(inventoryItems) {
  //   let validData = false
  //   inventoryItems.forEach((el, i) => {
  //     console.log(el.controls['bag_size'].value);
  //     if (el.controls['bag_size'].value || el.controls['lot_no'].value && el.controls['tag_no'].value) {
  //       validData = true;
  //     } else {
  //       validData = false;
  //     }
  //   })
  //
  //   if (!validData) {
  //     Swal.fire({
  //       title: '<p style="font-size:25px;">Please Select Lots & Tags.</p>',
  //       icon: 'warning',
  //       confirmButtonText:
  //         'OK',
  //       confirmButtonColor: '#E97E15'
  //     });
  //     return;
  //   }
  //   this.visibleTable = true;
  //   this.fetchInviceData();
  // }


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

    /**
     * ðŸ”´ PERMANENTLY REMOVE USED TAGS FROM TAG MASTER
     */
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

   
   grandTotal= 0;
    
  

  calculateChargesOld() {
    this.ngForm.controls['final_grand_total_amt'].setValue(
      parseFloat(this.ngForm.controls['licence_amt'].value ? this.ngForm.controls['licence_amt'].value : 0) +
      parseFloat(this.ngForm.controls['mou_amt'].value ? this.ngForm.controls['mou_amt'].value : 0) +
      parseFloat(this.ngForm.controls['ppv_amt'].value ? this.ngForm.controls['ppv_amt'].value : 0) +
      parseFloat(this.ngForm.controls['rlt_amt'].value ? this.ngForm.controls['rlt_amt'].value : 0) +
      parseFloat(this.grandTotal ? this.grandTotal : this.ngForm.controls['grand_total_amt'].value ? this.ngForm.controls['grand_total_amt'].value : 0));
  }
  calculateCharges() { 
    const grandTotalAmt = Number(this.ngForm.controls['grand_total_amt'].value);
    const controls = this.ngForm.controls;
    // Helper function to get number safely
    const val = (key: string) => +controls[key].value || 0;
    if (!grandTotalAmt || isNaN(grandTotalAmt)) {
      this.grandTotal = (this.totalAmount1 + (this.totalAmount1 * (val('totalgst_per') || 0) / 100)) ;
      this.ngForm.controls['grand_total_amt'].setValue(this.grandTotal); 
    } else {
      this.grandTotal = (val('grand_total_amt') + (val('grand_total_amt') * val('totalgst_per') / 100)) 
    }
    
    // this.grandTotal = (val('grand_total_amt') + (val('grand_total_amt') * val('totalgst_per') / 100)) ||  (this.totalAmount1 + (this.totalAmount1 * (val('totalgst_per') || 1) / 100)) ;
    this.ngForm.controls['totalgst_amt'].setValue((val('grand_total_amt') * val('totalgst_per') / 100));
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

  calculategstCharges(event) {
    this.ngForm.controls['final_grand_total_amt'].setValue(
      parseFloat(((this.ngForm.controls['licence_amt'].value) + (this.ngForm.controls['licence_amt'].value * this.ngForm.controls['licencegst_amt'].value) / 100)) +
      parseFloat(((this.ngForm.controls['mou_amt'].value) + (this.ngForm.controls['mou_amt'].value * this.ngForm.controls['mougst_amt'].value) / 100)) +
      parseFloat(((this.ngForm.controls['ppv_amt'].value) + (this.ngForm.controls['ppv_amt'].value * this.ngForm.controls['ppvgst_amt'].value) / 100)) +
      parseFloat(((this.ngForm.controls['rlt_amt'].value) + (this.ngForm.controls['rlt_amt'].value * this.ngForm.controls['rltgst_amt'].value) / 100)) +
      // parseFloat(((this.ngForm.controls['ppv_amt'].value) + (this.ngForm.controls['ppv_amt'].value * this.ngForm.controls['ppvgst_amt'].value) / 100)) +
      // parseFloat(((this.ngForm.controls['rlt_amt'].value) + (this.ngForm.controls['rlt_amt'].value * this.ngForm.controls['rltgst_amt'].value) / 100)) +
      parseFloat(this.grandTotal ? this.grandTotal : this.ngForm.controls['grand_total_amt'].value ? this.ngForm.controls['grand_total_amt'].value : 0));
  }
  
  onDeSelectAll(event) {
    this.visibleMouCharges = false;
    this.visibleLicenceCharges = false;
    this.visibleppvCharges = false;
    this.visiblerltCharges = false;
    this.visibleTransportCharges = false;
    this.visiblePostageCharges = false;
    this.visiblePackingCharges = false;
    this.visibleOtherCharges = false;
  }

  onItemSelectOld(item: any) {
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
        this.visibleOtherCharges = true;
        break;
      default:
        this.visibleMouCharges = false
        this.visibleLicenceCharges = false;
        this.visibleppvCharges = false;
        this.visiblerltCharges = false;
        this.visibleOtherCharges = true;
    }
  }
  // Method to handle item deselection from the dropdown
  onItemDeSelectOld(item: any) {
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
    }
  }
  removeChargeRowOld(arg0: string, arg1: string, arg2: string) {
    throw new Error('Method not implemented.');
  }
  onDeSelectOld(item) {
    // this.selectedItems = [];
    switch (item) {
      case 1:
        this.visibleMouCharges = false
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.ngForm.controls['mou_amt'].reset();
        this.ngForm.controls['mougst_amt'].reset();
        this.ngForm.controls['mougst_amt_total'].reset();
        break;
      case 2:
        this.visibleLicenceCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.ngForm.controls['licence_amt'].reset();
        this.ngForm.controls['licencegst_amt'].reset();
        this.ngForm.controls['licencegst_amt_total'].reset();
        break;
      case 3:
        this.visibleppvCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.ngForm.controls['ppv_amt'].reset();
        this.ngForm.controls['ppvgst_amt'].reset();
        this.ngForm.controls['ppvgst_amt_total'].reset();
        break;
      case 4:
        this.visiblerltCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);
        this.ngForm.controls['rlt_amt'].reset();
        this.ngForm.controls['rltgst_amt'].reset();
        this.ngForm.controls['rltgst_amt_total'].reset();
        break;
      case 5:
        this.visibleOtherCharges = false;
        this.selectedItems = this.selectedItems.filter(ele => ele.id !== item);

        break;
      default:
      // this.visibleMouCharges = false
      // this.visibleLicenceCharges = false;
      // this.visibleppvCharges = false;
      // this.visiblerltCharges = false;
      // this.visibleOtherCharges = true;
    }
  }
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

  // Method to handle item deselection from the dropdown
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

  onSelectAll(items: any) {
    this.visibleMouCharges = true
    this.visibleLicenceCharges = true;
    this.visibleppvCharges = true;
    this.visiblerltCharges = true;
    this.visibleTransportCharges = true;
    this.visiblePostageCharges = true;
    this.visiblePackingCharges = true;
    this.visibleOtherCharges = true;
    // this.visibleOtherCharges = true;
    // this.visibleOtherCharges = true;
  }

  fetchData() {
    // this.getPageData();e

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
  addTagNoItem() {
    if (!this.isRadioSelected) {
      this.addItem();
      this.isRadioSelected = true; // Disable further additions
    }
  }
  addTagNoItemOld() {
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
       const row = this.inventory_item_array.at(i) as FormGroup;
        this.ngForm.controls['inventory_item_array']['controls'][i].patchValue({
          lot_no: finalArray[i].lot_no ?  finalArray[i].lot_no.split(' (')[0] : '',
          lot_id: finalArray[i].lot_id || '',
          tag_no: finalArray[i].tag_no || [],
          bag_weight: bagWeight,
          no_of_bags: bagCount,
          qnt_of_lifting: bagCount * bagWeight,
          // mrp_per_unit: finalArray[i].mrp_per_unit || 0,
          // total_amt: finalArray[i].total_amt || 0
          // mrp_per_unit: [this.perUnitPrice ? this.perUnitPrice.toFixed(3) : 0], 
          // total_amt: [finalArray[i].tag_no ? (finalArray[i].tag_no.length * this.perUnitPrice) : 0],
           
          
        });
        //  CALL THIS AFTER PATCH
        this.setMrpPerUnit(row);

        //  NOW CALCULATE TOTAL USING UPDATED VALUE
        const mrp = Number(row.get('mrp_per_unit')?.value || 0);

        row.patchValue({
          total_amt: bagCount * mrp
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

  gstCalculateValueOld(event, key = null) {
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
      // console.log(this.ngForm.controls['totalgst_amt'].value, 'totalgstAmount')
      let amount = this.amount ? this.amount : 0;
      if (this.ngForm.controls['final_grand_total_amt'].value) {

        let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount);
        // console.log(totalAmount, 'totalAmounttotalAmount')
        this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
        // console.log(this.ngForm.controls['total_final_amount'].value, 'vvv')
      }

    }
  }
   
  gstCalculateValue(event=null, key = null) {  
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
        this.ngForm.controls['final_grand_total_amt'].setValue(this.grandTotal) 
        let amount = this.amount ? this.amount : 0; 
        let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount); 
        this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
      } else {
        if (key == null) {
          this.ngForm.controls['totalgst_amt'].setValue((sum * event.target.value) / 100);
        }
        this.grandTotal = Number(sum ? sum : 0) + (parseFloat(this.ngForm.controls['totalgst_amt'].value  ) || 0);
         
        this.grandtotal1=this.grandTotal;
        this.ngForm.controls['final_grand_total_amt'].setValue(this.grandTotal);
        let amount = this.amount ? this.amount : 0;
        if (this.ngForm.controls['final_grand_total_amt'].value) {
          let totalAmount = Number(this.ngForm.controls['final_grand_total_amt'].value) - Number(amount);
          this.ngForm.controls['total_final_amount'].setValue(totalAmount ? totalAmount : 0)
          this.totalAmount1=this.ngForm.controls['total_final_amount'].value;
        }
      }
    }
  }

  toggleSearch() {
    this.searchClicked1 = false;
    this.isRadioSelected = false;
    this.visibleTable = false;
    this.searchClicked = true;
    this.searchClicked2 = true;
    this.liftingTableData(null);
    this.liftingVarietyData();

    this.getVarietyDetails();
    this.getTotalProductionDetails();
    this.getTotalLifting();
    this.liftingIndenterData();
    this.liftingSPAData();
  }
  getVarietyDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-national-lifting-total-variety";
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
        this.response = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
          this.varietycount = Number(this.response?.[0]?.total_varieties ?? 0);
      }
    })
  }


  getTotalProductionDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-national-lifting-total-production";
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
      // console.log("this.response", this.response);

    })
  }

  getTotalLifting(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-national-total-lifting";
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
         if (this.unit == "Qt") {
          this.totallifting = Number(this.response3?.[0]?.total_lifting ?? 0)/100;
         } else {
          this.totallifting = Number(this.response3?.[0]?.total_lifting ?? 0);
         }
      }
      // console.log("this.response", this.response);

    })
  }
 
  get remainingQty() {
    return (
      Number(this.response2?.total_production || 0) -
      Number(this.totallifting || 0)
    );
  }
  toggleSearchFirst(data, spa, lift) {
      //For Reset Table After Choose another Lifting Button
      this.inventory_item_array.clear();
      this.lotDetailsArray = [];
      this.visibleTable = false;
      const inventoryItems = this.ngForm.get('inventoryItems')['controls'];

      inventoryItems.forEach(row => {

        row.controls['lot_no'].setValue('');
        row.controls['tag_no'].setValue([]);
        row.controls['bag_size'].setValue('');
        row.controls['tag_no_details_data'].setValue([]);

      });
    // this.renderer.setProperty(window, 'scrollTo', { top: 0, behavior: 'smooth' });
    this.variety_code = data && data.variety_code ? data.variety_code : '';
    this.variety_name = data && data.variety_name ? data.variety_name : '';
    this.parental_name = data && data.variety_line_name ? data.variety_line_name : '';
    this.indentorId = data.allocation_to_indentor_for_lifting_seed_production_cnter && data.allocation_to_indentor_for_lifting_seed_production_cnter.indent ? data.allocation_to_indentor_for_lifting_seed_production_cnter.indent : '';
    this.spaId = spa && spa.spa_code ? spa.spa_code : '';
    this.spa_id = spa && spa.spa_id ? spa.spa_id : '';
    this.state_code = spa && spa.state_code ? spa.state_code : '';
    this.variety_line_code = data && data.variety_line_code ? data.variety_line_code : '';
    // this.indentor_name = spa && spa.user && spa.user.n ? spa.user.n : 'NA';
    this.indentor_name = data.allocation_to_indentor_for_lifting_seed_production_cnter.user.n ? data.allocation_to_indentor_for_lifting_seed_production_cnter.user.n : 'NA';
    this.spaName = spa && spa.name ? spa.name : "NA"
    this.allocated_quantity = spa && spa.allocated_quantity ? spa.allocated_quantity : "NA";
    // this.liftingTableData(data);
    this.getVarietyData()
    this.getInvoiceData()
    // this.liftingTagNoData();
    this.liftingLotNoData();
    this.searchClicked1 = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });    

  }
  toggleSearchFirst1(data) {
    // this.renderer.setProperty(window, 'scrollTo', { top: 0, behavior: 'smooth' });
    const encryptedForm = CryptoJS.AES.encrypt(JSON.stringify({ id: data }), this.AESKey).toString();
    let encryptedData = encodeURIComponent(encryptedForm);
    const decryptedBytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), this.AESKey);
    let decryptedId = JSON.parse(decryptedBytes.toString(CryptoJS.enc.Utf8)).id;
    encryptedData = encryptedData ? encryptedData.trim() : '';
    this.route.navigate(['Bill-Receipt/' + encryptedData]);

  }
  // Function to check the condition
  checkIfButtonShouldBeDisabled(): void {
    this.allData.spas.forEach((spa: any) => {
      const breederStockTotal = spa?.breeder_stock_details?.total_quantity || 0;
      const liftingDetailsTotal = spa.lifting_details.reduce((sum: number, lifting: any) => {
        return sum + (lifting?.bill_details?.total_quantity || 0);
      }, 0);
      let totalleftquantity = (breederStockTotal - liftingDetailsTotal)
      if (breederStockTotal === liftingDetailsTotal) {
        this.isButtonDisabled = true;
      }
    });
  }
  getVarietyData() {
    const param = {
      search: {
        variety_code: this.variety_code,
        variety_line_code: this.variety_line_code,
        crop: this.ngForm.controls['crop_code'].value,
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value  
      }
    }
    this._productionCenter.postRequestCreator('get-variety-price-data', param).subscribe(apiResponse => {
      let result = apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data ? apiResponse.EncryptedResponse.data : '';
      // let datas=result && result.package_data ? result.package_data:'';
      // let datas = []
      // if (result && result.length > 0) {
      //   result.forEach((el => {
      //     datas.push(el.package_data)
      //   }))
      // }
      // let res;
      // if (datas && datas.length > 0) {
      //   res = datas ? datas.flat() : ''
      // }
      // this.varietyPricelist=[]
      // this.varietyPricelist.push(datas)
      this.varietyPriceList = result || [];
      if (result && result.length > 0) {
        // let sum = 0;
        // result.forEach(el => {
        //   sum += el.per_qnt_mrp;
        // })
        // this.perUnitPrice = sum

        // this.ngForm.controls['totalgst_per'].setValue(sum)
      }
    })
  }
  saveFormDataV1() {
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
        confirmButtonText:'OK',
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

      let bagWeight = key.bag_size || key.bag_weight;

      if (!bagWeight && key.lot_no) {
        const lotValue = Array.isArray(key.lot_no) ? key.lot_no[0] : key.lot_no;
        const match = lotValue.match(/\(([\d.]+)\s*Kg\)/);
        bagWeight = match ? parseFloat(match[1]) : '';
      }

      let tagNoArray = (key.tag_no || []).map(tag => ({
        tag_no: tag.tag_no,
        tag_size: parseFloat(bagWeight)
      }));
      // this.variety_code = data && data.variety_code ? data.variety_code:'';
      // this.indentorId = item && item.indent ? item.indent:'';
      // this.spaId = val && val.spa_code ? val.spa_code:'';
      // this.state_code = val && val.state_code ? val.state_code:'';
      data.push({
        "year": this.ngForm.controls['year'].value,
        "season": this.ngForm.controls['season'].value,
        "crop_code": this.ngForm.controls['crop_code'].value,
        "variety_code": this.variety_code,
        "variety_line_code": this.variety_line_code ? this.variety_line_code : null,
        "indentor_id": this.indentorId ? this.indentorId : null,
        "spa_state_code": this.state_code ? this.state_code : null,
        "spa_code": this.spaId ? this.spaId : null,
        "reason_id": this.ngForm.controls['reason_id'].value,
        "paid_by": this.ngForm.controls['draft'].value,
        "payment_method_no": this.ngForm.controls['dd_no'].value,
        "per_unit_price": key.mrp_per_unit,
        "breeder_class": key.breeder_class ? key.breeder_class : 'Breeder I',
        // "bag_weight": key.bag_weight ? key.bag_weight : '',
        "bag_weight": bagWeight,
        "no_of_bag": key.no_of_bags ? key.no_of_bags : '',
        "total_price": key.total_amt ? key.total_amt : '',
        "tag_data": key.tag_data ? key.tag_data : '',
        "final_amt": this.ngForm.controls['final_grand_total_amt'].value - this.amount,
        "is_self": 0,
        "spas_type": "NORMAL",
        "production_type": this.productionType,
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
            let data = {
              year: this.ngForm.controls["year"].value ? this.ngForm.controls["year"].value : "",
              season: this.ngForm.controls["season"].value ? this.ngForm.controls["season"].value : "",
              crop_code: this.ngForm.controls['crop_code'].value ? this.ngForm.controls['crop_code'].value : "",
              variety_code: this.ngForm.controls['variety_code'].value ? this.ngForm.controls['variety_code'].value : "",
            };
            this._productionCenter.liftingData = data ? data : [];
            const encryptedForm = CryptoJS.AES.encrypt(JSON.stringify({ id: liftingId }), this.AESKey).toString();
            let encryptedData = encodeURIComponent(encryptedForm);
            const decryptedBytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), this.AESKey);
            let decryptedId = JSON.parse(decryptedBytes.toString(CryptoJS.enc.Utf8)).id;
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

    /* ---------------- FORM VALIDATION ---------------- */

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

    /* ---------------- PRICE VALIDATION ---------------- */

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

    const finalAmt = controls['final_grand_total_amt'].value - this.amount;

    if (!finalAmt || finalAmt <= 0) {
      Swal.fire({
        title: '<p style="font-size:25px;">Final amount cannot be zero.</p>',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }

    /* ---------------- ADDITIONAL CHARGES ---------------- */
     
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

    /* ---------------- BUILD DATA ---------------- */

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
      return {

        year: controls['year'].value,
        season: controls['season'].value,
        crop_code: controls['crop_code'].value,

        variety_code: this.variety_code,
        variety_line_code: this.variety_line_code || null,

        indentor_id: this.indentorId || null,
        spa_state_code: this.state_code || null,
        spa_code: this.spaId || null,

        reason_id: controls['reason_id'].value ,
        paid_by: controls['draft'].value,
        payment_method_no: controls['dd_no'].value,

        per_unit_price: key.mrp_per_unit,
        breeder_class: key.breeder_class || 'Breeder I',
        
        spas_type: "NORMAL",
        spa_id:  this.spa_id ? this.spa_id : null,
        bag_weight: bagWeight,
        no_of_bag: key.no_of_bags || '',
        total_price: key.total_amt || '',
        tag_data: key.tag_data || '',

        final_amt: finalAmt,

        is_self: 0,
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

    /* ---------------- PAYLOAD OPTIMIZATION ---------------- */

    const payload = await this.transformLiftingData(data);

    const route = "add-lifting-data-v2";

    /* ---------------- API CALL ---------------- */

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
      "year",
      "season",
      "crop_code",
      "variety_code",
      "variety_line_code",
      "indentor_id",
      "spa_state_code",
      "spa_code",
      "spas_type",
      "spa_id",
      "reason_id",
      "paid_by",
      "payment_method_no",
      "breeder_class",
      "final_amt",
      "is_self",
      "production_type",
      "gst",
      "total_lifting_price",
      "lifting_charges"
    ];

    /* ---------- COMMON DATA ---------- */

    const common_data: any = {};

    commonKeys.forEach(key => {
      common_data[key] = data[0][key];
    });

    common_data.user_id = this.loggedUserId;

    /* ---------- ITEMS GROUPING ---------- */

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
  
  getUnit(item) {
    let value = this.ngForm.controls['crop_code'].value && (this.ngForm.controls['crop_code'].value.slice(0, 1)) == 'A' ? 'Qt' : 'Kg';
    this.unit = value
    return value

  }
  // getReason() {
  //   this._productionCenter.postRequestCreator('get-commnets-list', null).subscribe(apiresponse => {
  //     let res = apiresponse && apiresponse.EncryptedResponse && apiresponse.EncryptedResponse.data ? apiresponse.EncryptedResponse.data : '';
  //     this.reasonData = res;
  //   })
  // }
  Cancel() {
    this.searchClicked1 = false;
    this.visibleTable = false;
    this.selectedOption = '';
  }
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
    })

  }
  decimalConverter(value) {
    if (value === null || value === undefined || isNaN(value)) {
      return "0.000";   // default value
    }
    return parseFloat(value).toFixed(3);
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

