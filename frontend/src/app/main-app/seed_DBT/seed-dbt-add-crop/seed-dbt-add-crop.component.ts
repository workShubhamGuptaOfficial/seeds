import { ChangeDetectorRef, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';

import { IDropdownSettings, } from 'ng-multiselect-dropdown';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { transition } from '@angular/animations';
@Component({
  selector: 'app-seed-dbt-add-crop',
  templateUrl: './seed-dbt-add-crop.component.html',
  styleUrls: ['./seed-dbt-add-crop.component.css']
})
export class SeedDbtAddCropComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  @ViewChild('chartSection') chartSection: ElementRef;
  @ViewChild('detailModal') detailModal!: TemplateRef<any>;
  ngForm!: FormGroup;
  ipCheckValue: number
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  allData: any = [];
  fileName = 'fs-req.xlsx';
  is_update: boolean = false;
  enableTable: boolean = false;
  dropdownSettings: IDropdownSettings = {};
  varietyList: any[] = [];
  varietyData: any[] = [];
  showOtherInputBox = false;
  disableUpperSection: boolean = false;
  inventorySeasonData = ['Kharif', 'Rabi'];
  cropData: any[] = [];
  districtData: { district_name: string; district_code: string }[] = [];
  allDirectIndentsData: any[] = [];
  allSpaData: any[] = [];
  submitted = false;
  dataId: any;
  authUserId: any;
  isVarietySelected = false;
  isEditMode: boolean = false;
  isShowTable = false;
  varietyAndQuantity: any[] = [];
  unit: string = '';
  showQuantity = false;
  croplistSecond: any[];
  selectCrop: any;
  selectVariety: any;
  today = new Date();
  selectVarietyStatus: any;
  varietyListSecond: any[];
  isAddSelected: boolean = false;
  formBuilder: any;
  isChangeMessage: string;
  freezeData: boolean;
  dummyData = [];
  isCheck: boolean = false;
  finalData: any[];
  totalData: any;
  popupData: any;
  yearData: any[] = [];
  monthData: any[] = [];
  cropGroupData: any[] = [];
  benficary_id: any;
  benficaryData: any;
  electronicData: any[] = [];
  othersData: any[] = []
  filteredData: any[] = []
  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
    private modalService: NgbModal,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.createForm();
  }

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {
      this.benficary_id = params.get('id');


      if (this.benficary_id) {
        this.getCropDetailsById(this.benficary_id);
      }
    });
    this.loadAuthUser();
    this.getAllYearName()
    this.getAllMonthName();
    this.getAllCropGroupName();
    this.getPageData();
    this.getElectronicData();
    this.getOthersData()
    this.ngForm.get('global_search')?.valueChanges.subscribe((value) => {
      this.applySearch(value);
    });

  }
  createForm() {
    this.ngForm = this.fb.group({
      programme: ['0', [Validators.required,]],
      year: ['', [Validators.required,]],
      season: ['K', [Validators.required]],
      month: ['', [Validators.required]],
      crop_code: ['', [Validators.required]],
      group_code: ['', [Validators.required]],
      variety_code: ['', [Validators.required]],
      type_of_seed_distributed: ['F', [Validators.required]],
      quantity_of_seed: [0, [Validators.required]],
      assistance_seed: [0, [Validators.required]],
      total_assistance_seed: [0, [Validators.required]],
      additional_state_top_up: [0, [Validators.required]],
      total_state_top_up: [0, [Validators.required]],
      mode: ['C', [Validators.required]],
      transaction: ['Electronic', [Validators.required]],
      electronic_others_transfer: ['', [Validators.required]],
      global_search: ['', [Validators.required]]
    });
    this.ngForm.valueChanges.subscribe(values => {
      const total =
        (values.quantity_of_seed || 0) *
        (values.assistance_seed || 0)
      const total_state = (values.quantity_of_seed || 0) * (values.additional_state_top_up || 0)
      const totalvalue = Number(Number(total).toFixed(2));
      const total_statevalue = Number(Number(total_state).toFixed(2));
      this.ngForm.patchValue(
        { total_assistance_seed: totalvalue, total_state_top_up: total_statevalue },
        { emitEvent: false }
      );
    });
  }

  getSumData(distributed: any, assitance: any) {
    const total = distributed * assitance
    return total
  }
  getAllYearName() {
    const route = "get-seed-dbt-year";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.yearData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.yearData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }
  getAllMonthName() {
    const route = "get-seed-dbt-month";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.monthData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.monthData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }
  getAllCropName(group_code: any) {

    const route = `get-seed-dbt-crop?group_code=${group_code}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.cropData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.cropData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }
  getAllCropGroupName() {
    const route = "get-seed-dbt-crop-group";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.cropGroupData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.cropGroupData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }

  getAllVarietyName(crop_code: any) {
    const route = `get-seed-dbt-variety?crop_code=${crop_code}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.varietyData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.varietyData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }
  selectGroup(event: any) {
    this.getAllCropName(event.target.value)
  }

  selectCropData(event: any) {
    this.getAllVarietyName(event.target.value)

  }



  validateDecimal(event: any): void {
    const input = event.target as HTMLInputElement;
    const regex = /^[0-9]+(\.[0-9]{0,2})?$/;

    const newValue = input.value + event.key;
    if (!regex.test(newValue) || (event.key === '.' && input.value.includes('.'))) {
      event.preventDefault();
    }
  }

  formatNumber(value: number) {
    return value ? value.toFixed(2) : '';
  }

  loadAuthUser() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    if (BHTCurrentUser) {
      const data = JSON.parse(BHTCurrentUser);
      this.authUserId = data.id || null;
    }
  }
  saveForm() {
    this.submitted = true;
    this.isShowTable = true;
    this.is_update = false
    const route = "add-seed-dbt-details";

    const programme = this.ngForm.controls['programme'].value || '';
    const year = Number(this.ngForm.controls['year'].value) || 0;
    const season = this.ngForm.controls['season'].value || '';
    const month = this.ngForm.controls['month'].value || '';
    const crop_code = this.ngForm.controls['crop_code'].value || '';
    const variety_code = this.ngForm.controls['variety_code'].value || '';
    const total_assistance_seed = Number(this.ngForm.controls['total_assistance_seed'].value) || 0;
    const assistance_seed = this.ngForm.controls['assistance_seed'].value || '';
    const quantity_seed_distributed = Number(this.ngForm.controls['quantity_of_seed'].value) || 0;
    const additional_state_top_up = Number(this.ngForm.controls['additional_state_top_up'].value) || 0;
    const total_state_top_up = Number(this.ngForm.controls['total_state_top_up'].value) || 0;
    const mode = this.ngForm.controls['mode'].value;
    const seed_distribution = this.ngForm.controls['type_of_seed_distributed'].value || "";
    const transaction = this.ngForm.controls['mode'].value === 'C' ? this.ngForm.controls['transaction'].value : "NA";
    const electronic_others_transfer = this.ngForm.controls['electronic_others_transfer'].value || "";
    console.log(programme, "programme")
    const baseParam = {

      "programme": programme,
      "season_code": season,
      "beneficiary_id": Number(this.benficary_id),
      "month": month,
      "crop_code": crop_code,
      "created_by": this.authUserId,
      "variety_code": variety_code,
      "year": year,
      "total_asst_quantity": total_assistance_seed,
      "asst_quantity": assistance_seed,
      "quantity_seed_distributed": quantity_seed_distributed,
      "state_contribution": additional_state_top_up,
      "total_state_contribution": total_state_top_up,
      "mode_subsidy": mode,
      "seed_distribution": seed_distribution,
      "transaction_mode": transaction,
      "mode": electronic_others_transfer,
    };

    this.zsrmServiceService.postRequestCreator(route, null, baseParam).subscribe(data => {
      if (data.Response.status_code === 201) {

        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Saved.</p>',
          icon: 'success',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        }).then(x => {
          this.getPageData()
          this.ngForm.controls['programme'].reset('0');
          this.ngForm.controls['season'].reset('K');
          this.ngForm.controls['month'].reset('');
          this.ngForm.controls['crop_code'].reset('');
          this.ngForm.controls['group_code'].reset('');
          this.ngForm.controls['variety_code'].reset('');
          this.ngForm.controls['year'].reset('');
          this.ngForm.controls['total_assistance_seed'].reset('0');
          this.ngForm.controls['quantity_of_seed'].reset(0);
          this.ngForm.controls['assistance_seed'].reset(0);
          this.ngForm.controls['additional_state_top_up'].reset(0);
          this.ngForm.controls['total_state_top_up'].reset(0);
          this.ngForm.controls['mode'].reset('C');
          this.ngForm.controls['type_of_seed_distributed'].reset('F');
          this.ngForm.controls['electronic_others_transfer'].reset('');
          this.ngForm.controls['transaction_mode'].reset('Electronic');
          this.submitted = false;
          this.isAddSelected = false;
          this.disableUpperSection = false;

          // this.allDistrictData = []
        })
      } else {
        Swal.fire({
          title: '<p style="font-size:25px;">An Error Occured.</p>',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        })
      }
    })
  }
  getPageData() {


    const apiUrl = "get-seed-dbt-details";
    this.zsrmServiceService
      .getRequestCreator(apiUrl)
      .subscribe(
        (apiResponse: any) => {
          const statusCode = apiResponse?.Response.status_code;
          if (statusCode === 200) {
            console.log(apiResponse.Response.data, "getPageData()");
            this.allData = apiResponse.Response.data || [];
            // this.dummyData = this.allData;
            this.allData = apiResponse.Response.data || [];
            this.filteredData = [...this.allData];
            console.log(this.filteredData, "this..........")
            // if (this.dummyData && this.dummyData[0]?.is_finalised) {
            //   this.freezeData = true;
            //   console.log(this.freezeData, 'freezeData');
            // }
            // else {
            //   this.freezeData = false;
            // }
            if (this.allData.length) {
              this.isShowTable = true;
              this.isAddSelected = false;
            }
          }

        },
        (error) => {
          if (error.status === 404) {
            this.freezeData = false;
            this.dummyData = [];
          } else if (error.status === 500) {
            Swal.fire({
              title: 'Oops',
              text: '<p style="font-size:25px;">Something Went Wrong.</p>',
              icon: 'error',
              confirmButtonText:
                'OK',
              confirmButtonColor: '#E97E15'
            })
          } else {
            console.error('Error fetching data:', error);
          }
        }
      );
  }
  patchDataForUpdate(data: any) {
    if (!data || !this.ngForm) return;
    this.isAddSelected = true;
    this.isShowTable = false;
    this.isChangeMessage = "Update Agency-wise Availability"
    this.is_update = true;
    this.isCheck = true;
    this.dataId = data.id;
    this.disableUpperSection = true;
    this.getAllVarietyName(data.crop_code)
    this.getAllCropName(data.group_code)


    console.log(data, "data.......................")
    setTimeout(() => {
      if (data) {
        console.log(data)
        this.ngForm.patchValue({
          programme: data.programme,
          year: data.year_code,
          season: data.season_code,
          month: data.month,
          crop_code: data.crop_code,
          group_code: data.group_code,
          variety_code: data.variety_code,
          type_of_seed_distributed: data.seed_distribution,
          quantity_of_seed: data.quantity_seed_distributed,
          assistance_seed: data.asst_quantity,
          total_assistance_seed: data.total_asst_quantity,
          additional_state_top_up: data.state_contribution,
          total_state_top_up: data.total_state_contribution,
          mode: data.mode_subsidy,
          transaction: data.transaction_mode,
          electronic_others_transfer: data.mode
        });
      }

    }, 200)

  }
  getCropDetailsById(id: number) {
    const route = `get-one-seed-dbt/${id}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.benficaryData = data && data.Response && data.Response.data ? data.Response.data : '';
      }
      else {
        console.log("error")
      }

    })

  }
  getElectronicData() {
    const route = "get-electronic-mode";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.electronicData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.yearData, "helo....................")

      }
      else {
        console.log("error")
      }

    })
  }
  getOthersData() {
    const route = "get-others-mode";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.othersData = data && data.Response && data.Response.data ? data.Response.data : '';
      }
      else {
        console.log("error")
      }
    })
  }
  updateForm() {
    this.is_update = true
    const total_assistance_seed = Number(this.ngForm.controls['total_assistance_seed'].value) || 0;
    const assistance_seed = this.ngForm.controls['assistance_seed'].value || '';
    const quantity_seed_distributed = Number(this.ngForm.controls['quantity_of_seed'].value) || 0;
    const additional_state_top_up = Number(this.ngForm.controls['additional_state_top_up'].value) || 0;
    const total_state_top_up = Number(this.ngForm.controls['total_state_top_up'].value) || 0;
    const mode = this.ngForm.controls['mode'].value;
    const transaction = this.ngForm.controls['mode'].value === 'C' ? this.ngForm.controls['transaction'].value : "";
    const electronic_others_transfer = this.ngForm.controls['electronic_others_transfer'].value || "";
    const baseParam = {
      "total_asst_quantity": total_assistance_seed,
      "asst_quantity": assistance_seed,
      "quantity_seed_distributed": quantity_seed_distributed,
      "state_contribution": additional_state_top_up,
      "total_state_contribution": total_state_top_up,
      "mode_subsidy": mode,
      "transaction_mode": transaction,
      "mode": electronic_others_transfer,
    };
    console.log(baseParam, "baseParam")
    const route = `update-seed-dbt-details/${this.dataId}`;
    console.log(route)
    this.zsrmServiceService.putRequestCreator(route, null, baseParam,).subscribe(data => {
      if (data.Response.status_code === 200) {


        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Updated.</p>',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        }).then(() => {

          this.getPageData();
          this.is_update = false
          this.ngForm.controls['programme'].reset('0');
          this.ngForm.controls['season'].reset('K');
          this.ngForm.controls['month'].reset('');
          this.ngForm.controls['crop_code'].reset('');
          this.ngForm.controls['group_code'].reset('');
          this.ngForm.controls['variety_code'].reset('');
          this.ngForm.controls['year'].reset('');
          this.ngForm.controls['total_assistance_seed'].reset('0');
          this.ngForm.controls['quantity_of_seed'].reset(0);
          this.ngForm.controls['assistance_seed'].reset(0);
          this.ngForm.controls['additional_state_top_up'].reset(0);
          this.ngForm.controls['total_state_top_up'].reset(0);
          this.ngForm.controls['mode'].reset('C');
          this.ngForm.controls['type_of_seed_distributed'].reset('F');
          this.ngForm.controls['electronic_others_transfer'].reset('');
          this.ngForm.controls['transaction_mode'].reset('Electronic');
          this.varietyData = [];
          this.cropData = []
          this.submitted = false;
          this.isAddSelected = false
          this.disableUpperSection = false;
          this.is_update = false

        })
      } else {
        Swal.fire({
          title: '<p style="font-size:25px;">An Error Occurred.</p>',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        });
      }
    });
  }
  get selectedData() {
    return this.ngForm.get('transaction')?.value === 'Others'
      ? this.othersData
      : this.electronicData;
  }
  goBack() {

    this.router.navigate(
      ['/seed-dbt'],

    );


  }
  revertDataCancelation() {
    this.isShowTable = true
    this.is_update = false;
    this.ngForm.controls['programme'].reset('0');
    this.ngForm.controls['season'].reset('K');
    this.ngForm.controls['month'].reset('');
    this.ngForm.controls['crop_code'].reset('');
    this.ngForm.controls['group_code'].reset('');
    this.ngForm.controls['variety_code'].reset('');
    this.ngForm.controls['year'].reset('');
    this.ngForm.controls['total_assistance_seed'].reset('0');
    this.ngForm.controls['quantity_of_seed'].reset(0);
    this.ngForm.controls['assistance_seed'].reset(0);
    this.ngForm.controls['additional_state_top_up'].reset(0);
    this.ngForm.controls['total_state_top_up'].reset(0);
    this.ngForm.controls['mode'].reset('C');
    this.ngForm.controls['type_of_seed_distributed'].reset('F');
    this.ngForm.controls['electronic_others_transfer'].reset('');
    this.ngForm.controls['transaction_mode'].reset('Electronic');
  }
  applySearch(searchText: string) {
    if (!searchText) {
      this.filteredData = [...this.allData];
      return;
    }

    searchText = searchText.toLowerCase();

    this.filteredData = this.allData.filter((item: any) => {
      return (
        item.year?.toString().includes(searchText) ||
        item.season_name?.toLowerCase().includes(searchText) ||
        item.crop_group_name?.toLowerCase().includes(searchText) ||
        item.crop_name?.toLowerCase().includes(searchText) ||
        item.variety_name?.toLowerCase().includes(searchText) ||
        item.seed_distribution?.toLowerCase().includes(searchText) ||
        item.quantity_seed_distributed?.toString().includes(searchText) ||
        item.asst_quantity?.toString().includes(searchText) ||
        item.total_asst_quantity?.toString().includes(searchText) ||
        item.total_state_contribution?.toString().includes(searchText) ||
        item.mode_subsidy?.toLowerCase().includes(searchText) ||
        item.transaction_mode?.toLowerCase().includes(searchText) ||
        item.mode?.toLowerCase().includes(searchText)
      );
    });
  }
}













