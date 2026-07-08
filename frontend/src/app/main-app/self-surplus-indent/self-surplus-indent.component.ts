import { Component, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { MasterService } from 'src/app/services/master/master.service';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-self-surplus-indent',
  templateUrl: './self-surplus-indent.component.html',
  styleUrls: ['./self-surplus-indent.component.css']
})
export class SelfSurplusIndentComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  ngForm: FormGroup = new FormGroup([]);
  AESKey: string = environment.AESKey;
  isRadioSelected = false;
  visibleTable: boolean = false;
  selectedItems: any;
  isShowLiftBreederStockDetails1: boolean = true;
  isShowLiftBreederStockDetails: boolean = false;
  productionType: any;
  dropdownList2 = [];
  dropdownList3 = [];
  dropdownList4 = [];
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
  selectedOption: any;
  tagNoArrayData: any = [];
  allData: any;
  varietyList: any;
  surplusBreederStock: any;
  selectCrop: any;
  crop_name_data: any;
  selectCrop_group: string;
  crop_text_check: string;
  croupGroup: any;
  selectCrop_crop_code: any;
  formGroup: FormGroup;
  seedProcessRegisterDataList: any;
  sppCode: any;
  selectSpa: any;
  showOtherInputBox: boolean;
  showOtherInput: boolean;
  varietyListSecond: any;
  dropdownList21: any;
  dropdownList22: any;
  address: any;
  mobile_number: any;
  liftingselfVarietyList: any[];
  indenter_id1: any;
  dropdownList22_new: any;
  districtData: any;
  districtDataSecond: any;
  visibleTransportCharges: boolean;
  visiblePostageCharges: boolean;
  visiblePackingCharges: boolean;
  isUnique: boolean;
  dropdownList21_new: any;
  selectIndentor: any;
  lotDetailsArray: any = [];
  lotNoDetailsData: any;
  liftingDetails: any;
  variety_code: any;
  state_code: any;
  indentorId: any;
  spaId: any;
  variety_line_code: any;
  surplusIndentVarietyList: any;
  bagData = [];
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
  isDisableDelay: boolean;
  isDisableNational: boolean;
  isDisableDirect: boolean;
  isDisableNormalSurplus: boolean;
  selectVariety: any;
  VarietyList: any;
  selectDistrict: any;
  grandTotal = 0;
  allSpaData: any;
  spaListSecond: any;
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
  dropdownSettings6 = {
    singleSelection: true,
    idField: 'line_variety_code',
    textField: 'line_variety_name',
    // closeDropDownOnSelection: true,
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
  dropdownSettingsVariety1 = {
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
  surplusDataVisible: boolean = false;
  surplusName: string = '';
  surplusAmount: number = 0;
  response3: any;
  remainingquantity: any;
  loggedUserId: any;
  response: any;
  response2: any;
  liftedquantity: any;
  varietyLineData: any;
  selectedvarietytype: any;
  hybridvariety: boolean;

  constructor(private productioncenter: ProductioncenterService, private masterService: MasterService, private productionService: ProductioncenterService, private service: SeedServiceService, private fb: FormBuilder, private formBuilder: FormBuilder, private _productionCenter: ProductioncenterService, private router: Router, private route: Router, private renderer: Renderer2) {
    this.createForm();
    this.formGroup = this.formBuilder.group({
      checkboxOption: [false]
    });
  }

  ngOnInit(): void {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.sppCode = data.code;
    this.liftingYearData(); 
    // this.liftingTableData(null);
    // this.getPageData();
    // this.calculateGrandTotal();
    // this.getReason()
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
      variety: [''],
      variety_level_2: [''],
      variety_code: [''],
      selectSpa: [''],
      otherInput: [''],
      district_text: [''],
      variety_text: [''],
      indenter_text: [''],
      // spa_code: ['', Validators.required],
      spa_code: [''],
      spa_id: [''],
      spa_text: [''],
      state: [''],
      state_code: [''],
      otherSpaName: [''],
      otherSpaMobile: [''],
      // otherSpaEmail: [''],
      otherSpaEmail: ['', [Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/)]],
      otherSpaAddress: [''],
      address: ['NA'],
      district: [''],
      mobile_no: ['NA', [Validators.pattern(/^[6-9]\d{9}$/)]],
      reason_id: [''],
      dd_no: [''],
      variety_line_code: [''],
      crop_code: [''],
      variety_array: [''],
      variety_array1: [''],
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
      spas_type:['']
    })
    this.ngForm.controls['season'].disable();
    this.ngForm.controls['crop_text'].disable();
    this.ngForm.controls['search_click'].disable();
    this.ngForm.controls['totalgst_amt'].disable();
    this.ngForm.controls['address'].disable();
    this.ngForm.controls['mobile_no'].disable();
    this.ngForm.controls['year'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.hybridvariety = false;
        this.isShowLiftBreederStockDetails = false;
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        // this.searchClicked2 = false;
        this.ngForm.controls['season'].enable();
        this.ngForm.controls['season'].reset();
        this.ngForm.controls['season'].setValue('');
        this.ngForm.controls['crop_text'].disable();
        this.ngForm.controls['search_click'].disable();
        this.variety_code = ''
        this.selectCrop = "";
        this.cropName=[]
        this.cropNameSecond=[] 
        this.liftingSeasonData();
        this.resetFormDataFilter();
      }
    });

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.hybridvariety = false;
        this.isShowLiftBreederStockDetails = false;
        this.searchClicked1 = false;
        this.isRadioSelected = false;
        this.visibleTable = false;
        this.searchClicked = false;
        // this.searchClicked2 = false;
        this.ngForm.controls['crop_text'].enable();
        this.ngForm.controls['search_click'].disable();
        this.selectCrop = "";
        this.variety_code = '';
        this.cropName=[]
        this.cropNameSecond=[]
        this.liftingCropData();
        this.resetFormDataFilter();
      }
    });

    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isShowLiftBreederStockDetails = false;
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
    //     let variertyFilterData = this.liftingselfVarietyList.filter(x =>
    //       x.variety_name.toLowerCase().includes(item.toLowerCase())
    //     );
    //     this.liftingselfVarietyList = variertyFilterData;
    //   } else {
    //     this.liftingselfVarietyList = [...this.varietyListSecond];
    //   }
    // });
    this.ngForm.controls['variety_text'].valueChanges.subscribe(item => {
      if (item) {
        let variertyFilterData = this.surplusIndentVarietyList.filter(x =>
          x.variety_name.toLowerCase().includes(item.toLowerCase())
        );
        this.surplusIndentVarietyList = variertyFilterData;
      } else {
        this.surplusIndentVarietyList = [...this.varietyListSecond]; // Reset to the full list
      }
    });

    this.ngForm.controls['indenter_text'].valueChanges.subscribe(item => {
      if (item) {
        let indenterData = this.dropdownList21.filter(x =>
          x.itemName.toLowerCase().includes(item.toLowerCase())
        );
        this.dropdownList21 = indenterData
      } else {
        this.dropdownList21 = [...this.dropdownList21_new];
      }
    });

    this.ngForm.controls['spa_text'].valueChanges.subscribe(item => {
      if (item) {
        this.allSpaData = this.dropdownList22.filter(x =>
          x.spa_name.toLowerCase().includes(item.toLowerCase()));
        this.dropdownList22 = this.allSpaData
      } else {
        this.dropdownList22 = [...this.dropdownList22_new];
      }
    });
    this.ngForm.controls['variety_level_2'].valueChanges.subscribe(newValue => {
      this.variety_code = '';
      this.getPageData()
    });
    this.ngForm.controls['variety_array'].valueChanges.subscribe(newValue => {
      // this.variety_code='';
      this.liftingTableData()
    });
    this.ngForm.controls['variety_array1'].valueChanges.subscribe(newValue => {
      // this.variety_code='';
      this.getPageData()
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

  getliftingselfVarietyList() {
    // const route = "get-lifting-self-variety";
    const route = "get-lifting-self-variety-surplus-lifting";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        radio_type: "national-temp"
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.varietyListSecond = res.EncryptedResponse.data || [];
        this.liftingselfVarietyList = res.EncryptedResponse.data || [];
      } else {
        this.varietyListSecond = [];
        this.liftingselfVarietyList = [];
      }
    });
  }

  getSurplusIndentVariety(): void {
    const route = "get-surplus-indent-variety";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
      }
    };

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
         this.varietyListSecond = res.EncryptedResponse.data || []; // Update full list here
        this.surplusIndentVarietyList = res.EncryptedResponse.data || [];
      } else {
        this.varietyListSecond = [];
        this.surplusIndentVarietyList = [];
      }
    });
  }

  getPageData() {
    let variety = this.ngForm.controls['variety_array1'].value; 
    let surplusIndentVarietyList2 = []; 
    if (variety && variety.length > 0) {
      variety.forEach((el => {
        surplusIndentVarietyList2.push(el && el.variety_code ? el.variety_code : '')
      }))
    } 
 
    this._productionCenter.postRequestCreator("get-surplus-indent-details", {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value ? this.ngForm.controls['crop_code'].value : '',
        variety_code: surplusIndentVarietyList2 && surplusIndentVarietyList2.length > 0 ? surplusIndentVarietyList2 : '',
        // variety_code: this.ngForm.controls['variety_level_2'].value ? this.ngForm.controls['variety_level_2'].value : '',
      }
    }).subscribe((apiResponse: any) => {
      if (apiResponse !== undefined && apiResponse.EncryptedResponse !== undefined && apiResponse.EncryptedResponse.status_code == 200) {
        this.surplusBreederStock = apiResponse.EncryptedResponse.data;
      } else {
        this.surplusBreederStock = [];
      }
    });
  }

  liftingTableData(data = null): void {
    const route = "get-surplus-lifting-table-data";
    let variety = this.ngForm.controls['variety_array'].value;
    let indentor = this.ngForm.controls['indenter_array'].value;
    let spaArray = this.ngForm.controls['spa_array'].value;
    let surplusIndentVarietyList1 = [];
    let indentorData = [];
    let spaData = []
    if (variety && variety.length > 0) {
      variety.forEach((el => {
        surplusIndentVarietyList1.push(el && el.variety_code ? el.variety_code : '')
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
    // const matchedSPAs = [];
    // if (spaData && spaData.length > 0) {
    //   this.allData.forEach(variety => {
    //     variety.allocation_to_indentor_for_lifting_seed_production_cnter.forEach(indentor => {
    //       indentor.spas.forEach(spa => {
    //         if (spaData.includes(spa.spa_code)) {
    //           matchedSPAs.push(indentor.indent);
    //         }
    //       });
    //     });
    //   });
    // }

    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        variety_code: surplusIndentVarietyList1 && surplusIndentVarietyList1.length > 0 ? surplusIndentVarietyList1 : '',
        indenter_id: indentorData && indentorData.length > 0 ? indentorData : "",
        spa_code: spaData && spaData.length ? spaData : '',
        // indenter: matchedSPAs && matchedSPAs.length > 0 ? matchedSPAs : '',
        production_type: this.productionType,
        radio_type: "national-temp"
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
        outputArray.forEach(item => {
          let varietyId = item.variety_id;
          if (!transformedData[varietyId]) {
            transformedData[varietyId] = {
              ...item,
              allocation_to_indentor_for_lifting_seed_production_cnter: [item.allocation_to_indentor_for_lifting_seed_production_cnter]
            };
          } else {
            transformedData[varietyId].allocation_to_indentor_for_lifting_seed_production_cnter.push(item.allocation_to_indentor_for_lifting_seed_production_cnter);
          }
        });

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
        this.allData = response;
      } else {
        this.allData = [];
      }
      // console.log("this.allData====", this.allData);
    }, error => {
      this.allData = [];
    });
  }

  showLiftBreederStock() {
    this.getIndenter();
    this.isShowLiftBreederStockDetails = !this.isShowLiftBreederStockDetails;
    this.toggleSearchFirst(null, null, null) 
  }

  getRowSpan(data: any): number {
    return data.spas.reduce((acc, currentSpa) => acc + currentSpa.lifting_details.length, 0);
  }
  
  getSpaRowSpan(spas: any[], spaIndex: number): number {
    if (!Array.isArray(spas) || spaIndex >= spas.length) return 1;
    const currentSpa = spas[spaIndex];
    const currentSpaKey = `${currentSpa.name}_${currentSpa.spa_code || ''}`;
    let count = 0;
    for (let i = spaIndex; i < spas.length; i++) {
      const spaKey = `${spas[i].name}_${spas[i].spa_code || ''}`;
      if (spaKey === currentSpaKey) {
        count += Array.isArray(spas[i].lifting_details) ? spas[i].lifting_details.length : 1;
      } else {
        break;
      }
    }
    return count;
  }

  getIndenter() {
    this.masterService.postRequestCreator("indentor-list", null, {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        // radio_type: "national-temp",
        // variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
        parental_line: this.variety_line_code ? this.variety_line_code : '',
        is_self: true
      }
    }).subscribe((apiResponse: any) => {
      if (apiResponse?.EncryptedResponse?.status_code === 200) {
        let allData = apiResponse.EncryptedResponse.data.rows;
        if (allData === undefined) {
          allData = [];
        }
        this.dropdownList21 = allData.map((item: any) => ({
          id: item.user_id,
          state_code: item.state_id,
          itemName: item.agency_name
        }));
        this.dropdownList21_new = allData.map((item: any) => ({
          id: item.user_id,
          state_code: item.state_id,
          itemName: item.agency_name
        }));
        if (allData.length > 0) {
          const firstIndentorId = allData[0].id;
          this.ngForm.controls['indentor_id'].patchValue(firstIndentorId);
        }
      } else {
        this.dropdownList21 = [];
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
      this.districtData = data?.EncryptedResponse?.data || [];
      this.districtDataSecond = data?.EncryptedResponse?.data || [];
    });
  }

  district(item: any) {
    this.selectDistrict = item && item.district_name ? item.district_name : ''
    this.ngForm.controls['district_text'].setValue('', { emitEvent: false })
    this.districtData = this.districtDataSecond;
    this.ngForm.controls['district'].setValue(item && item.district_code ? item.district_code : '')
    if (item && item.state_code && item.district_code) {
      this.selectDistrict = item.district_name; // Set the selected district name
      this.liftingselfSPAData(item.state_code, item.district_code); // Fetch SPA data
    } else {
    }
  }
  onVarietySelect1(item: any) {
    this.getPageData()
  }

  onVarietySelectAll1(items: any) {
    this.getPageData()
  }
  onVarietySelect(item: any) {
    this.liftingTableData();
  }

  onVarietySelectAll(items: any) {
    this.liftingTableData();
  }

  liftingIndenterData(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id      
    // const route = "get-lifting-surplus-breeder-indenter";
    const route = "get-lifting-surplus-breeder-indenter-self-surplus-lifting";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop: this.ngForm.controls['crop_code'].value,
        radio_type: "national-temp",
        user_id: UserId ? UserId.toString() : '' 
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
    this.liftingTableData();
  }

  onIndenterSelect1(selected: any) {
    const fullItem = this.dropdownList21.find(item => item.id === selected.id);
    this.indenter_id1
      = fullItem?.id;
    this.selectIndentor = "";
    if (fullItem.itemName)
      this.selectIndentor = fullItem.itemName;
    if (fullItem?.state_code) {
      this.selectSpa = "";
      this.liftingselfSPAData(fullItem.state_code, null);
      this.getDistrictList(fullItem.state_code);
    }
    this.ngForm.controls['district_text'].setValue('')
    this.districtData = this.districtDataSecond;
    this.ngForm.controls['district'].setValue('')
    this.selectDistrict = ''; // Set the selected district name
    // this.liftingTableData();
  }

  onIndenterSelectAll(items: any) {
    this.liftingTableData();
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
        this.dropdownList22 = res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        this.dropdownList22_new = res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        this.ngForm.controls['state_code'].patchValue(state_code);
      } else {
        this.dropdownList22 = [];
        this.dropdownList22_new = [];
      }
    });
  }

  liftingSPAData(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id 
    // const route = "get-lifting-surplus-breeder-spa";
    const route = "get-lifting-surplus-breeder-spa-surplus-lifting";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value ,
        radio_type: "national-temp",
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
    this.liftingTableData();
  }

  onSPASelectAll(items: any) {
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
    if (this.dropdownList4 && this.dropdownList4.length > 0) {
      this.dropdownList4 = this.dropdownList4.sort((a, b) => b.tag_id - a.tag_id)
    }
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


  onTagNoSelect1(item: any, i: number) {

    // const selectedBagSizes1 = this.getSelectedBagSizes();
    const sizes = this.getSelectedBagSizes(i);

    // console.log("Updated Selected Bag Sizes:", sizes);
    // console.log('Total:', sizes.reduce((a, b) => a + b, 0));

    const matchedTag = this.dropdownList4.find(x => x.tag_no === item.tag_no);
    const bagSize = matchedTag?.bag_size;

    // Collect already selected bag sizes
    const selectedBagSizes = this.tagNoArrayData.map(tag => {
      const t = this.dropdownList4.find(x => x.tag_no === tag.tag_no);
      return t?.bag_size;
    });

    if (selectedBagSizes.length > 0) {
      const firstBagSize = selectedBagSizes[0];

      // if user tries to select a tag with different bag size
      if (bagSize !== firstBagSize) {
        Swal.fire({
          title: '<p style="font-size:20px;">Only tags of the same bag size can be selected together.</p>',
          icon: 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        });

        // Immediately de-select the wrong tag
        this.dropdownSettings = { ...this.dropdownSettings }; // force dropdown refresh
        this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no']
          .setValue(this.tagNoArrayData); // restore only valid selections

        return;
      }
    }
    this.tagNoArrayData.push(item);

    // Update bag size
    this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size']
      .setValue(bagSize || '');

    this.isUnique = true;
  }

  onTagNoSelectAll1(items: any, i: number) {
    // Get bag sizes of all selected tags
    const bagSizes = items.map((item: any) => {
      const matchedTag = this.dropdownList4.find(x => x.tag_no === item.tag_no);
      return matchedTag?.bag_size;
    });

    // Check if all bag sizes are the same
    const uniqueBagSizes = [...new Set(bagSizes)];

    if (uniqueBagSizes.length > 1) {
      Swal.fire({
        title: '<p style="font-size:20px;">Only tags of the same bag size can be selected together.</p>',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });

      // 🚫 Reset the selection (don’t allow Select All if different sizes exist)
      this.ngForm.controls['inventoryItems']['controls'][i].controls['tag_no'].setValue([]);
      this.tagNoArrayData = [];
      this.isUnique = false;
      return;
    }

    // ✅ All tags have same bag size → accept selection
    this.tagNoArrayData = [...items];

    // Update bag size
    this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size']
      .setValue(uniqueBagSizes[0] || '');

    this.isUnique = true;
  }

  onItemDeSelectTagData1(item: any, i: number) {
    // Remove deselected item from array
    this.tagNoArrayData = this.tagNoArrayData.filter(x => x.tag_no !== item.tag_no);

    if (this.tagNoArrayData.length === 0) {
      // No selection left → disable button
      this.isUnique = false;
      this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue('');
      return;
    }

    // Get all remaining bag sizes
    const bagSizes = this.tagNoArrayData.map(tag => {
      const matchedTag = this.dropdownList4.find(x => x.tag_no === tag.tag_no);
      return matchedTag?.bag_size;
    });

    const uniqueBagSizes = [...new Set(bagSizes)];

    if (uniqueBagSizes.length === 1) {
      // ✅ All tags same bag size
      this.isUnique = true;
      this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size']
        .setValue(uniqueBagSizes[0]);
    } else {
      // ❌ Different sizes left
      this.isUnique = false;
      Swal.fire({
        title: '<p style="font-size:20px;">Only tags of the same bag size can be selected together.</p>',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
    }
  }

  onDeSelectAllonItemDeSelect1(i: number) {
    this.tagNoArrayData = [];
    this.isUnique = false; // disable button when all are deselected
    this.ngForm.controls['inventoryItems']['controls'][i].controls['bag_size'].setValue('');
  }

  liftingYearData() {
    let route = "get-lifting-self-year";
    let param = {
      "radio_type": "national-temp"
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.yearOfIndent = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      }
    });
  }

  liftingSeasonData() {
    let route = "get-lifting-self-season";
    let param = {
      "search": {
        "year": this.ngForm.controls['year'].value,
        "radio_type": "national-temp"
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
        "radio_type": "national-temp"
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
    let route = "get-surplus-indent-lot-number-v2";
    let param = {

      year: this.ngForm.controls['year'].value,
      season: this.ngForm.controls['season'].value,
      crop_code: this.ngForm.controls['crop_code'].value,
      variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
      veriety_array: this.ngForm.controls['variety_array'].value ,
      variety_line_code :this.variety_line_code || '',
      user_id: UserId ? UserId.toString() : '' 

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

  liftingLotNoData1() {
    let route = "get-surplus-indent-lot-number";
    let param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        variety_code: this.variety_code ? this.variety_code : this.ngForm.controls['variety_code'].value,
        veriety_array: this.ngForm.controls['variety_array'].value,
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.lotNoDetailsData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      } else {
        this.lotNoDetailsData = [];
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

  inventoryItemsArrayForms() {
    return this.fb.group({
      tag_no: [''],
      lot_no: [''],
      lot_id: [''],
      bag_weight: [''],
      no_of_bags: [''],
      qnt_of_lifting: [''],
      mrp_per_unit: [''],
      total_amt: ['0'],
      tag_data: [''],
    });
  }

  inventoryItemsForms() {
    let temp = this.fb.group({
      tag_no: ['',],
      lot_no: ['',],
      bag_weight: ['',],
      no_of_bags: ['',],
      qnt_of_lifting: [''],
      mrp_per_unit: [''],
      total_amt: ['0'],
      lot_id: [''],
      tag_no_details_data: [''],
      bag_size: [''],
      tag_data: ['']
    });
    return temp;
  }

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
    // console.log("event", event)
    // console.log("i", i)
    // console.log("this.ngForm.controls['inventoryItems']['controls'][i].controls", this.ngForm.controls['inventoryItems']['controls'][i].controls)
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
  }

  deleteItem(index: number) {
    this.inventoryItems.removeAt(index);
  }

  RemoveItem(index: number) {
    this.inventory_item_array.removeAt(index);
    this.inventoryItems.clear()
    this.addItem();
    this.addToTable(this.inventoryItems.controls)
  }

  // addToTable(inventoryItems: any) {


  //     console.log("11112",this.remainingquantity);
  //   let validData = false
  //   inventoryItems.forEach((el, i) => {
  //     console.log(el.controls['bag_size'].value);

  //         if (el.controls['bag_size'].value || el.controls['lot_no'].value && el.controls['tag_no'].value) {
  //       validData = true;
  //     } else {
  //       validData = false;
  //     }

  //     if (!validData) {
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


  //   })

  // }
    
  addToTable1(inventoryItems: any) { 
    // console.log("11112",this.remainingquantity);
    // let validData = false
    // inventoryItems.forEach((el, i) => {
    //   console.log(el.controls['bag_size'].value);
    //   if (el.controls['bag_size'].value <= this.remainingquantity) {
    //       if (el.controls['bag_size'].value || el.controls['lot_no'].value && el.controls['tag_no'].value) {
    //     validData = true;
    //   } else {
    //     validData = false;
    //   }

    //   if (!validData) {
    //   Swal.fire({
    //     title: '<p style="font-size:25px;">Please Select Lots & Tags.</p>',
    //     icon: 'warning',
    //     confirmButtonText:
    //       'OK',
    //     confirmButtonColor: '#E97E15'
    //   });
    //   return;
    // }
    // this.visibleTable = true;
    // this.fetchInviceData();
    // } 
    let validData = true;        
        inventoryItems.forEach((el) => {  
          const lotNo = el.controls['lot_no'].value;
          const tags = el.controls['tag_no'].value;
          const bagSize = el.controls['bag_size'].value;
          // console.log("inventoryItems",inventoryItems);
          
          if (!lotNo || !tags || tags.length === 0 || !bagSize) {
            validData = false;
            return;
          }       
     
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
    else {
        this.visibleTable = true;
        this.fetchInviceData();
    } 
    // else {
    //   Swal.fire({
    //     title: '<p style="font-size:25px;">Remaining Surplus Quantity is not Enough for the Lift</p>',
    //     icon: 'warning',
    //     confirmButtonText:
    //       'OK',
    //     confirmButtonColor: '#E97E15'
    //   });
    //   return;
    // }
 
    // if (!validData) {
    //   Swal.fire({
    //     title: '<p style="font-size:25px;">Please Select Lots & Tags.</p>',
    //     icon: 'warning',
    //     confirmButtonText:
    //       'OK',
    //     confirmButtonColor: '#E97E15'
    //   });
    //   return;
    // }
    // this.visibleTable = true;
    // this.fetchInviceData();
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


  initSearchAndPagination() {
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }
    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }


  get items(): FormArray {
    return this.ngForm.get('bsp2Arr') as FormArray;
  }

  cgClick() {
    document.getElementById('crop_group').click();
  }

  formatTagNumbers(tagNumbers: any[]): string {
    if (!tagNumbers || !Array.isArray(tagNumbers) || tagNumbers.length === 0) {
      return 'NA';
    }
    const flattenedTags = tagNumbers.flat();
    const extractedTags = flattenedTags
      .map(tag => tag?.tag_no?.toString())
      .filter(Boolean);
    if (extractedTags.length === 0) return 'NA';
    extractedTags.sort();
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
    this.resetFormDataFilter();
    this.crop_text_check = 'crop_group'
  }

  cropdatatext() {
    this.cropNameSecond;
  }

  startScan() {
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

  fetchInviceData1() {
    // this.lotDetailsArray = [];
    if (this.ngForm.controls['inventoryItems'].value) {
      this.ngForm.controls['inventoryItems'].value.forEach(ele => {
        this.lotDetailsArray.push(ele);
      })
      let finalArray = [];
      if (this.lotDetailsArray && this.lotDetailsArray.length) {
        finalArray = this.lotDetailsArray;
      }
      for (let i = 0; i < finalArray.length; i++) {
        if (finalArray.length > 1) {
          this.remove(i);
        }
        this.addMore();
        const filteredArray = this.dropdownList4.filter(obj1 =>
          finalArray[i].tag_no.some(obj2 => obj2.tag_no === obj1.tag_no)
        );
        // let bagSize = this.dropdownList4.filter(item => item.tag_no == event.tag_no);
        this.ngForm.controls['inventory_item_array']['controls'][i].controls['tag_data'].setValue(filteredArray)
        let sum = 0
        if (filteredArray && filteredArray.length > 0) {
          filteredArray.forEach(el => {
            sum += el.bag_size;
            this.ngForm.controls['inventory_item_array']['controls'][i].controls['bag_weight'].setValue(el.bag_size)
          });
        }
        this.ngForm.controls['inventory_item_array']['controls'][i].patchValue({
          lot_no: [finalArray[i].lot_no ? finalArray[i].lot_no : 0],
          lot_id: [finalArray[i].lot_id ? finalArray[i].lot_id : 0],
          tag_no: [finalArray[i].tag_no ? finalArray[i].tag_no : 0],
          // bag_weight: [finalArray[i].bag_weight ? finalArray[i].bag_weight : 0],
          no_of_bags: [finalArray[i].tag_no ? finalArray[i].tag_no.length : 0],
          qnt_of_lifting: [finalArray[i].bag_weight ? (finalArray[i].tag_no.length * finalArray[i].bag_weight) : 0],
          mrp_per_unit: [this.perUnitPrice ? this.perUnitPrice : 0],
          total_amt: finalArray[i].tag_no ? String(finalArray[i].tag_no.length * (this.perUnitPrice || 0)) : '0',
        });
      }
      let sum = 0
      this.inventory_item_array.controls.forEach((ctrl) => {
        sum += ctrl.get('total_amt')?.value || 0;
      });
      this.ngForm.controls['grand_total_amt'].setValue(sum);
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
      sumOfTotal += parseFloat(this.ngForm.controls['inventory_item_array']['controls'][i].controls['total_amt'].value);
    });
    this.ngForm.controls['grand_total_amt'].setValue(sumOfTotal);
    // console.log('sum', this.ngForm.controls['grand_total_amt'].value);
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

  toggleSearch() {
    this.hybridvariety = false;
    this.searchClicked1 = false;
    this.isRadioSelected = false;
    this.visibleTable = false;
    this.isShowLiftBreederStockDetails = false;
    this.ngForm.get('variety_array')?.setValue([], { emitEvent: false });
    this.ngForm.get('variety_array1')?.setValue([], { emitEvent: false });
    this.ngForm.get('indenter_array')?.setValue([], { emitEvent: false });
    this.ngForm.get('indenter_array1')?.setValue([], { emitEvent: false });
    this.ngForm.get('spa_array')?.setValue([], { emitEvent: false });
    this.resetFormData();   
    this.surplusName = 'Surplus';
    this.surplusAmount = 51;
    this.surplusDataVisible = true;
    this.getTotalSurplusDetails();
    this.getVarietyDetails();
    this.getTotalProductionDetails();
    // this.getTotalLifting(); 
  }
  getVarietyDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-lifting-total-variety";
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
      }
    })
  }


  getTotalProductionDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-lifting-total-production";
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
    const route = "get-total-lifting";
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

      }
      // console.log("this.response", this.response);

    })
  } 

  get remainingQty() {
    return (
      Number(this.response2?.total_production || 0) -
      Number(this.response3?.total_lifting || 0)
    );
  }

  resetFormData() {
    this.selectVariety = ''
    this.tagNoArrayData = [];
    this.selectIndentor = "";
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
    this.districtData = this.districtDataSecond;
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
    this.getliftingselfVarietyList();
    this.getPageData();
    // this.liftingTableData(null);
    this.getSurplusIndentVariety();
    this.liftingIndenterData();
    this.liftingSPAData();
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

  resetFormByVariety() {
    this.indentorId = '';
    this.spaId = '';
    this.state_code = '';
    this.variety_line_code = '';
    this.indentor_name = 'NA';
    this.spaName = "NA"
    this.allocated_quantity = "NA";
    this.tagNoArrayData = [];

    // spa input field
    this.ngForm.controls['address'].patchValue('NA');
    this.ngForm.controls['mobile_no'].patchValue('NA');
    this.selectSpa = '';
    this.allSpaData = [];
    this.ngForm.controls['selectSpa'].setValue('');
    this.address = '';
    this.mobile_number = '';
    this.ngForm.controls['spa_code'].setValue('');
    // this.ngForm.controls['spa_id'].setValue('');
    this.ngForm.controls['address'].setValue('NA');
    this.ngForm.controls['mobile_no'].setValue('NA');

    // indenter input field
    this.ngForm.controls['indenter_array'].setValue('', { emitEvent: false });
    this.dropdownList21 = [];

    this.additionalChargesData();
    // reason
    this.ngForm.controls['reason_id'].setValue('');
    this.ngForm.controls['draft'].setValue('');
    this.ngForm.controls['dd_no'].setValue('');
    this.inventoryItems.clear();
    this.inventory_item_array.clear();
  }

  resetFormDataFilter() {
    this.visibleTable = false;
    // this.isShowLiftBreederStockDetails1 = false;
    this.isShowLiftBreederStockDetails = false;
    this.tagNoArrayData = [];
    this.searchClicked = false;
    this.selectVariety = ''
    this.selectIndentor = "";
    this.ngForm.controls['variety_text'].setValue('', { emitEvent: false });
    this.ngForm.controls['spa_text'].setValue('', { emitEvent: false })
    this.variety_code = '';
    this.variety_name = '';
    this.resetFormByVariety();
    // this.liftingTableData(null);
    if (this.inventoryItems.length == 0) {
      this.inventoryItems.push(this.inventoryItemsForms());
    }

    // this.getliftingselfVarietyList();
    // this.getPageData();
    // this.getSurplusIndentVariety();
    // this.liftingIndenterData();
    // this.liftingSPAData();
  }

  toggleSearchFirst(data, item, val = null) {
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
    // this.indentor_name = item && item.user && item.user.n ? item.user.n : 'NA';
    this.indentor_name = data.allocation_to_indentor_for_lifting_seed_production_cnter?.user?.n ? data.allocation_to_indentor_for_lifting_seed_production_cnter?.user?.n : 'NA';
    this.spaName = val && val.name ? val.name : "NA"
    this.allocated_quantity = val && val.allocated_quantity ? val.allocated_quantity : "NA";
    this.getInvoiceData()
    this.searchClicked1 = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

  }

  saveFormData1() {
    // console.log("this.ngForm.invalid",this.ngForm);
    Object.keys(this.ngForm.controls).forEach(key => {
      const control = this.ngForm.get(key);
      if (control && control.invalid) {
        // console.log('  Invalid Field:', key, control.errors);
      }
    });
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
        if (ele && ele.charges === "Transportation") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['transportgst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['transport_amt'].value,
              after_apply_gst: ((this.ngForm.controls['transport_amt'].value) + (this.ngForm.controls['transport_amt'].value * this.ngForm.controls['transportgst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "Postage") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['postagegst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['postage_amt'].value,
              after_apply_gst: ((this.ngForm.controls['postage_amt'].value) + (this.ngForm.controls['postage_amt'].value * this.ngForm.controls['postagegst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "Packing") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['packinggst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['packing_amt'].value,
              after_apply_gst: ((this.ngForm.controls['packing_amt'].value) + (this.ngForm.controls['packing_amt'].value * this.ngForm.controls['packinggst_amt'].value) / 100)
            }
          );
        }
        if (ele && ele.charges === "Other") {
          additionCharges.push(
            {
              gst: this.ngForm.controls['othergst_amt'].value,
              additional_charges_id: ele.id,
              total_amount: this.ngForm.controls['other_amt'].value,
              after_apply_gst: ((this.ngForm.controls['other_amt'].value) + (this.ngForm.controls['other_amt'].value * this.ngForm.controls['othergst_amt'].value) / 100)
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

      const indentorId = this.indenter_id1;
      const stateCode = this.ngForm.controls['state_code'].value;
      const spaCode = this.ngForm.controls['spa_code'].value;
      const spaID = this.ngForm.controls['spa_id'].value;
      const spaOther = this.ngForm.controls['spas_type'].value
      
      // console.log("spaOther",spaOther);

      data.push({
        "otherSpaName": this.ngForm.controls['otherSpaName'].value,
        "otherSpaMobile": this.ngForm.controls['otherSpaMobile'].value,
        // "otherSpaEmail": this.showOtherInput ? this.ngForm.controls['otherSpaEmail'].value : 'NA',
        "otherSpaEmail": this.ngForm.controls['otherSpaEmail'].value ,
        "otherSpaAddress": this.ngForm.controls['otherSpaAddress'].value,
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
        // "final_amt": this.ngForm.controls['final_grand_total_amt'].value - this.amount,
        "final_amt": this.ngForm.controls['final_grand_total_amt'].value ? this.ngForm.controls['final_grand_total_amt'].value : this.ngForm.controls['grand_total_amt'].value,
        "is_surplus": 1,
        "spas_type": this.showOtherInput ? 'OTHER': 'NORMAL',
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
    const tag_data = data.flatMap(item => item.tag_data);
    const result = {
      ...data[0],
      lifting_lots,
      tag_data
    };
    result.lifting_tags = data.flatMap(item => item.lifting_tags);
    this._productionCenter.postRequestCreator(route, { "data": result }, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        let liftingData = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        let liftingId = liftingData && liftingData.id ? liftingData.id : ''
        Swal.fire({
          title: '<p style="font-size:25px;">Lifting Data Saved Successfully </p>',
          showDenyButton: false,
          showCancelButton: false,
          confirmButtonText: "View Bill Receipt",
          // denyButtonText: `Don't save`,
          confirmButtonColor: '#E97E15'
        }).then((result) => {
          if (result.isConfirmed) {
            this.isShowLiftBreederStockDetails1 = false;

            this.getTotalSurplusDetails();
            this.liftingTableData();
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
        if (this.ngForm.invalid) {
          Swal.fire({
            title: '<p style="font-size:25px;">Please Select All Required Fields.</p>',
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });
          return;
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
        if (!controls['dd_no'].value && controls['draft'].value === 'demand_draft') {
          Swal.fire({
            title: '<p style="font-size:25px;">Please Enter DD Number.</p>',
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15'
          });
          return;
        }
        // SPA Validation
        if (!this.showOtherInput) {
        
          const spaCode1 = controls['spa_code'].value;
          const spaID1 = controls['spa_id'].value;
        
          if (!spaCode1 || spaCode1.toString().trim() === '') {
            Swal.fire({
              title: '<p style="font-size:25px;">Please Select SPA Code.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
        
          if (!spaID1 || spaID1.toString().trim() === '') {
            Swal.fire({
              title: '<p style="font-size:25px;">Please Select SPA.</p>',
              icon: 'warning',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15'
            });
            return;
          }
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
          const spaOther = this.ngForm.controls['spas_type'].value
              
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
            is_surplus: 1,
            spas_type: this.showOtherInput ? 'OTHER': 'NORMAL', 
            // spa_id:  this.spa_id ? this.spa_id : null,
            spa_id: spaID ? spaID : null,
            bag_weight: bagWeight,
            no_of_bag: key.no_of_bags || '',
            total_price: controls['final_grand_total_amt'].value || '',
            tag_data: key.tag_data || '',
    
            final_amt: controls['final_grand_total_amt'].value,
    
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
    // this.renderer.setProperty(window, 'scrollTo', { top: 0, behavior: 'smooth' });
    const encryptedForm = CryptoJS.AES.encrypt(JSON.stringify({ id: data }), this.AESKey).toString();
    let encryptedData = encodeURIComponent(encryptedForm);
    const decryptedBytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), this.AESKey);
    let decryptedId = JSON.parse(decryptedBytes.toString(CryptoJS.enc.Utf8)).id;
    encryptedData = encryptedData ? encryptedData.trim() : '';
    this.route.navigate(['Bill-Receipt/' + encryptedData]);
  }

  getUnit(item) {
    let value = this.ngForm.controls['crop_code'].value && (this.ngForm.controls['crop_code'].value.slice(0, 1)) == 'A' ? 'Qt' : 'Kg';
    this.unit = value
    return value
  }

  Cancel() {
    this.isShowLiftBreederStockDetails= false;
    this.searchClicked1 = false;
    this.visibleTable = false;
    this.selectedOption = '';
    this.resetFormData();
  }

  // getReason() {
  //   this._productionCenter.postRequestCreator('get-commnets-list', null).subscribe(apiresponse => {
  //     let res = apiresponse && apiresponse.EncryptedResponse && apiresponse.EncryptedResponse.data ? apiresponse.EncryptedResponse.data : '';
  //     // this.reasonData = res;
  //   })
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
    })

  }

  validateInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    const numericValue = inputValue.replace(/[^0-9]/g, ''); // Keep only numeric characters
    inputElement.value = numericValue; // Update the input field to display only numbers
    this.ngForm.controls['mobile_no'].setValue(numericValue, { emitEvent: false });
  }

  otherClicked(): void {
    this.selectSpa = 'Other'; // Set the dropdown button text
    this.showOtherInput = true; // Show the input box
    this.ngForm.controls['spas_type'].setValue('OTHER')
    // console.log("this.ngForm.controls['spas_type']",this.ngForm.controls['spas_type']);
    // console.log("this.ngForm.controls['spas_type'111]",this.ngForm.controls['spas_type'].value);

    this.ngForm.controls['spa_code'].patchValue(null); // Clear spa_code for "Other"
    this.ngForm.controls['spa_id'].patchValue(null);   // Clear spa_id for "Other"
    this.ngForm.controls['spa_text'].setValue(null);   // Clear spa_text for "Other"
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
  }

  spa(item: any): void {
    this.showOtherInput = false;
    this.selectSpa = item && item.spa_name ? item.spa_name : '';
    this.ngForm.controls['spa_text'].setValue('', { emitEvent: false }); // Clear search input
    this.allSpaData = []; // Reset the dropdown data
    this.ngForm.controls['selectSpa'].setValue(item && item.spa_id ? item.spa_id : '');
    this.address = item.address || ''; // Map address
    this.mobile_number = item?.mobile_number || ''; // Map mobile number
    if (item.spa_id) {
      this.ngForm.controls['address'].patchValue(item.address); // Set address in the form
      this.ngForm.controls['mobile_no'].patchValue(item.mobile_number); // Set mobile in the form
      this.ngForm.controls['spa_code'].patchValue(item.spa_code);
      this.ngForm.controls['spa_id'].patchValue(item.spa_id);
    } else {
      this.ngForm.controls['address'].patchValue('NA');
      this.ngForm.controls['mobile_no'].patchValue('NA');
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
    console.log("item",item);  
    this.selectedvarietytype =item.variety_type  
    this.selectVariety = item && item.variety_name ? item.variety_name : '';
    this.ngForm.controls['variety_text'].setValue('', { emitEvent: false }); // Fix typo
    this.liftingselfVarietyList = [...this.varietyListSecond]; // Reset the filtered list
    this.surplusIndentVarietyList= [...this.varietyListSecond]; // Reset the filtered list
    this.ngForm.controls['variety'].setValue(item && item.variety_code ? item.variety_code : '');
    this.ngForm.controls['variety_code'].patchValue(item.variety_code);
    this.indentor_name = 'NA';
    this.selectIndentor = "";
    this.spaName = "NA"
    this.allocated_quantity = "NA";  
    if ( this.selectedvarietytype == "Hybrid" || this.selectedvarietytype == "hybrid") {
      this.liftingselfVarietyLine();
      this.hybridvariety = true;
    } else {
      this.hybridvariety = false;
    }    
    this.resetFormByVariety();
    this.liftingLotNoData();
    // this.liftingTagNoData();
    this.getIndenter();
    if (this.inventoryItems.length == 0) {
      this.inventoryItems.push(this.inventoryItemsForms());
    }
  }
  varietyLine(item): void { 
    // console.log("item22",item);    
    // this.ngForm.controls['variety_line'].patchValue(item.line_variety_code);
    this.variety_line_code = item.line_variety_code;
    this.liftingLotNoData()
  }
  liftingselfVarietyLine() {
    const route = "get-surplus-indent-variety-line";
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
      } else {
        this.varietyLineData = [];  
      }
    });
  }
  productionTypeValue(value) {
    if (value) {
      this.productionType = value;
      if (this.productionType == "National") {
        // this.router.navigate(['lifting']);
        this.isDisableNational = false;
        this.isDisableDirect = true;
        this.isDisableNormalSurplus = true;
      } else if (this.productionType == "direct") {
        // this.router.navigate(['lifting']);
        this.isDisableNational = true;
        this.isDisableDelay = false;
        this.isDisableNormalSurplus = true;
      } else if (this.productionType == "Surplus") {
        this.isDisableNational = true;
        this.isDisableDirect = true;
        this.isDisableNormalSurplus = false;
      }
      else {
        // this.isDisableNormal= false;
        // this.isDisableDelay= false;
        // this.isDisableNormalReallocate= true;
      }
    }
    // this.getYear();
  }


  validateBagWeightBeforeAdd() {
    // Get all inventory items
    const items = this.ngForm.controls['inventoryItems']['controls'];

    // Check if any bag_size ≥ 100
    const invalidItem = items.find(
      (item: any) => Number(item.controls['bag_size'].value) >= this.surplusAmount
    );

    if (invalidItem) {
      Swal.fire({
        title: '<p style="font-size:20px;">Bag weight must be less than surplus..</p>',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }

    // If all valid, proceed
    this.addToTable(this.inventoryItems.controls);
    this.getFilteredOptions();
  }


  hasInvalidBagWeight(): boolean {
    return this.inventoryItems.controls.some((control: any) => {
      const bagWeight = control.get('bag_size')?.value;
      return bagWeight && Number(bagWeight) >= this.surplusAmount;
    });
  }

  getTotalSurplusDetails(): void {
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let data = JSON.parse(getLocalData)
    let UserId = data.id
    const route = "get-surplus-quantity-details";
    const param = {
      search: {
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_code'].value,
        user_id: UserId ? UserId.toString() : '',

      }

    }

    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.response3 = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : '';
        // this.liftedquantity = this.response3?.lifted_surplus
        const liftedSurplus = Number(this.response3?.lifted_surplus) || 0;
        if (this.unit === 'Qt') {
          this.liftedquantity = liftedSurplus / 100;
        } else {
          this.liftedquantity = liftedSurplus;
        }
      }
      // console.log("this.response", this.response3);

    })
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
