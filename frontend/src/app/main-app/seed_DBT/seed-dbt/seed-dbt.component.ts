
import { Component, OnInit, ViewChild, ElementRef, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import * as html2PDF from 'html2pdf.js';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
@Component({
  selector: 'app-seed-dbt',
  templateUrl: './seed-dbt.component.html',
  styleUrls: ['./seed-dbt.component.css']
})
export class SeedDbtComponent implements OnInit {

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
  inventoryYearData = [
    { year: '2026-27', value: '2026-27' },
    { year: '2025-26', value: '2025-26' },
    { year: '2024-25', value: '2024-25' },
    { year: '2023-24', value: '2023-24' },
    { year: '2022-23', value: '2022-23' },
    { year: '2021-22', value: '2021-22' },
    { year: '2020-21', value: '2020-21' },
    { year: '2019-20', value: '2019-20' },
    { year: '2018-19', value: '2018-19' },
  ];
  inventorySeasonData = ['Kharif', 'Rabi'];
  cropData: any[] = [];
  districtData: any;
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
  stateData: any;
  subDistrictData: any;
  blockData: any;
  villageData: any;
  categoryData: any;
  autoSearchTimeout: any;
  filteredData: any[] = []
  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
    private modalService: NgbModal,
    private router: Router

  ) {
    this.createForm();
    //  this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
    //   this.triggerAutoSearch();
    // })
  }

  ngOnInit(): void {


    this.loadAuthUser();
    this.getAllStateName();
    this.getPageData();
    this.getCategoryName();
    this.ngForm.get('global_search')?.valueChanges.subscribe((value) => {
      this.applySearch(value);
    });
  }
  //   async triggerAutoSearch() {
  //   clearTimeout(this.autoSearchTimeout);
  //   this.autoSearchTimeout = setTimeout(() => {
  //     this.applyFilter(this.ngForm.get('global_search').value)
  //   }, 400); // delay 0.4 sec
  // }
  //    applyFilter(searchText: string) {
  // console.log(searchText,"text")
  //   if (!searchText || !searchText.trim()) {
  //     console.log("hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh")
  //     this.filteredData = this.allData;  // show all
  //     return;
  //   }

  //   const lower = searchText.trim().toLowerCase();
  // console.log(lower,"lower.........")
  //   this.filteredData = this.allData.filter(item => {
  // console.log( String(item.name || '').toLowerCase().includes(lower),"item..................................................")
  //     return (
  //       String(item.name || '').toLowerCase().includes(lower) ||
  //       String(item.mobile_number || '').toLowerCase().includes(lower) ||
  //       String(item.father_name || '').toLowerCase().includes(lower) ||
  //       String(item.variety_name || '').toLowerCase().includes(lower) 

  //     );

  //   });
  // }
  createForm() {
    this.ngForm = this.fb.group({
      // global_search:['',[Validators.required]],
      aadhar_name: ['',
        [Validators.required,
        Validators.pattern('^[a-zA-Z ]*$') // only letters & space
        ]],
      block_code: ['', [Validators.required]],
      village_code: ['', [Validators.required]],
      state_code: ['', [Validators.required]],
      district_code: ['', [Validators.required]],
      sub_district_code: ['', [Validators.required]],
      father_name: ['', [Validators.required]],
      mobile_number: [0, [Validators.required]],
      gender: ['M', [Validators.required]],
      cast: ['', [Validators.required]],
      global_search: ['', [Validators.required]]
    });
    // this.ngForm.get('state_code')?.valueChanges.subscribe(state => {


    //   if (state) {
    //     this.getAllDistrictName(state)

    //   }

    // });
    // this.ngForm.get('district_code')?.valueChanges.subscribe(district => {


    //   if (district) {
    //     this.getAllSubDistrictName(district)
    //     this.getAllBlockName(district)
    //   }
    // });
    // this.ngForm.get('sub_district_code')?.valueChanges.subscribe(subDistrict => {
    //   console.log(subDistrict, "sub....................................")
    //   if (subDistrict) {
    //     this.getAllVillageName(subDistrict)
    //   }
    //   else {
    //     console.log("not get the sub-district code")
    //   }
    // });


  }

  selectState(event: any) {
    this.getAllDistrictName(event.target.value)
  }

  selectDistrict(event: any) {
    this.getAllSubDistrictName(event.target.value)
    this.getAllBlockName(event.target.value)
  }
  selectSubDistrict(event: any) {
    this.getAllVillageName(event.target.value);
  }



  getAllStateName() {
    const route = "get-all-state-name";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        const rd = data && data.Response && data.Response.data ? data.Response.data : '';
        this.stateData = Array.isArray(rd) ? rd : [rd];
      }
      else {
        console.log("error")
      }

    })
  }
  getAllDistrictName(state: string) {
    const route = `get-all-district-name?state_code=${state}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.districtData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.districtData, "helo....................")
      }
      else {
        console.log("error")
      }

    })
  }
  getAllSubDistrictName(district: any) {
    const route = `get-all-sub-district-name?district_code=${district}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.subDistrictData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.subDistrictData, "helo....................")
      }
      else {
        console.log("error")
      }

    })
  }
  getAllBlockName(district: any) {
    const route = `get-all-block-name?district_code=${district}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.blockData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.districtData, "helo....................")
      }
      else {
        console.log("error")
      }

    })
  }
  getAllVillageName(subDistrict: any) {
    const route = `get-all-village-name?sub_district_code=${subDistrict}`;
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.villageData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.districtData, "helo....................")
      }
      else {
        console.log("error")
      }

    })
  }
  getCategoryName() {
    const route = "get-all-category";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.categoryData = data && data.Response && data.Response.data ? data.Response.data : '';
        console.log(this.categoryData, "helo....................")
      }
      else {
        console.log("error")
      }

    })
  }

  saveForm() {
    this.submitted = true;
    this.isShowTable = true;
    this.is_update = false
    const route = "add-seed-dbt";

    const aadhar_name = this.ngForm.controls['aadhar_name'].value || '';
    const block_code = Number(this.ngForm.controls['block_code'].value) || 0;
    const village_code = Number(this.ngForm.controls['village_code'].value) || 0;
    const father_name = this.ngForm.controls['father_name'].value || '';
    const mobile_number = Number(this.ngForm.controls['mobile_number'].value) || 0;
    const gender = this.ngForm.controls['gender'].value;
    const cast = Number(this.ngForm.controls['cast'].value) || 0;
    console.log(gender, "gender")
    const baseParam = {

      "name": aadhar_name,
      "village_code": village_code,
      "block_code": block_code,
      "father_name": father_name,
      "user_id": this.authUserId,
      "gender": gender,
      "cast_category_id": cast,
      "contact_person_mobile": mobile_number,
    };

    this.zsrmServiceService.postRequestCreator(route, null, baseParam).subscribe(data => {
      const statusCode = data.Response.status_code;
      console.log(statusCode, "statusCode.....................")
      if (data.Response.status_code === 201) {

        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Saved.</p>',
          icon: 'success',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        }).then(x => {
          this.getPageData()


          this.ngForm.controls['aadhar_name'].reset('');
     
          this.ngForm.controls['block_code'].reset('');
          this.ngForm.controls['village_code'].reset('');
          this.ngForm.controls['father_name'].reset('');
          this.ngForm.controls['mobile_number'].reset('');
          this.ngForm.controls['gender'].reset('M');
          this.ngForm.controls['cast'].reset('');
          this.ngForm.controls['state_code'].reset('');
          this.ngForm.controls['sub_district_code'].reset('');
          this.ngForm.controls['district_code'].reset('');

          this.submitted = false;
          this.isAddSelected = false;
          this.disableUpperSection = false;

          // this.allDistrictData = []
        })
      }
      else if (data.Response.status_code === 203) {

        Swal.fire({
          title: 'Name And Mobile Number is Already Exist.',
          icon: 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        });

      } else {

        Swal.fire({
          title: 'An Error Occured.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        });

      }
    })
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
  getPageData() {


    const apiUrl = "get-seed-dbt";
    this.zsrmServiceService
      .getRequestCreator(apiUrl)
      .subscribe(
        (apiResponse: any) => {
          const statusCode = apiResponse?.Response.status_code;
          if (statusCode === 200) {
            console.log(apiResponse.Response.data, "getPageData()");
            this.allData = apiResponse.Response.data || [];
            this.filteredData = [...this.allData];
            console.log(this.allData, "this..........")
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


    this.getAllDistrictName(data.state_code)
    this.getAllBlockName(data.district_code)
    this.getAllSubDistrictName(data.district_code)
    this.getAllVillageName(data.sub_district_code);


    setTimeout(() => {
      if (data) {
        console.log(data)
        console.log(data.cast)
        this.ngForm.patchValue({
          cast: data.cast_id,
          gender: data.gender,
          mobile_number: data.contact_person_mobile,
          aadhar_name: data.name,
          block_code: data.block_code,
          state_code: data.state_code,
          village_code: data.village_code,
          sub_district_code: data.sub_district_code,
          father_name: data.father_name,
          district_code: data.district_code
        });
      }

    }, 200)

  }
  addCrop(id: number) {
    this.router.navigate(
      [`/seed-dbt-crop/${id}`],

    );
  }

  loadAuthUser() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    if (BHTCurrentUser) {
      const data = JSON.parse(BHTCurrentUser);
      this.authUserId = data.id || null;
    }
  }


  updateForm() {
    this.is_update = true
    const aadhar_name = this.ngForm.controls['aadhar_name'].value || '';
    const block_code = Number(this.ngForm.controls['block_code'].value) || 0;
    const village_code = Number(this.ngForm.controls['village_code'].value) || 0;
    const father_name = this.ngForm.controls['father_name'].value || '';
    const mobile_number = Number(this.ngForm.controls['mobile_number'].value) || 0;
    const gender = this.ngForm.controls['gender'].value;
    const cast = Number(this.ngForm.controls['cast'].value) || 0;

    const baseParam = {
      "name": aadhar_name,
      "village_code": village_code,
      "block_code": block_code,
      "father_name": father_name,
      "gender": gender,
      "cast_category_id": cast,
      "contact_person_mobile": mobile_number,
    };
    const route = `update-seed-dbt/${this.dataId}`;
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
          this.ngForm.controls['aadhar_name'].reset('');

          this.ngForm.controls['block_code'].reset('');
          this.ngForm.controls['village_code'].reset('');
          this.ngForm.controls['father_name'].reset('');
          this.ngForm.controls['mobile_number'].reset('');
          this.ngForm.controls['gender'].reset('M');
          this.ngForm.controls['cast'].reset(1);
          this.ngForm.controls['state_code'].reset('');
          this.ngForm.controls['sub_district_code'].reset('');
          this.ngForm.controls['district_code'].reset('');
          this.districtData = [];
          this.subDistrictData = [];
          this.blockData = [];
          this.villageData = [];
          this.submitted = false;
          this.isAddSelected = false
          this.disableUpperSection = false;
          this.is_update = false
          this.isShowTable = true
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

  revertDataCancelation() {
    this.isShowTable = true
    this.is_update = false;
    this.ngForm.controls['aadhar_name'].reset('');
 
    this.ngForm.controls['block_code'].reset('');
    this.ngForm.controls['village_code'].reset('');
    this.ngForm.controls['father_name'].reset('');
    this.ngForm.controls['mobile_number'].reset('');
    this.ngForm.controls['gender'].reset('M');
    this.ngForm.controls['cast'].reset('');
    this.ngForm.controls['state_code'].reset('');
    this.ngForm.controls['sub_district_code'].reset('');
    this.ngForm.controls['sub_district_code'].reset('');
    this.ngForm.controls['district_code'].reset('');
  }
  onlyAlphabets(event: KeyboardEvent) {
    const charCode = event.charCode;

    // Allow A-Z, a-z and space
    if (
      (charCode >= 65 && charCode <= 90) ||   // A-Z
      (charCode >= 97 && charCode <= 122) ||  // a-z
      charCode === 32                         // space
    ) {
      return true;
    } else {
      event.preventDefault();
      return false;
    }
  }
  onlyNumbers(event: KeyboardEvent) {
    const charCode = event.charCode;

    // Allow only 0–9
    if (charCode >= 48 && charCode <= 57) {
      return true;
    } else {
      event.preventDefault();
      return false;
    }
  }
  applySearch(searchText: string) {
    if (!searchText) {
      this.filteredData = [...this.allData];
      return;
    }

    searchText = searchText.toLowerCase();

    this.filteredData = this.allData.filter((item: any) => {
      return (
        item.name?.toString().includes(searchText) ||
        item.father_name?.toLowerCase().includes(searchText) ||
        item.state_name?.toLowerCase().includes(searchText) ||
        item.district_name?.toLowerCase().includes(searchText) ||
        item.sub_district_name?.toLowerCase().includes(searchText) ||
        item.block_name?.toLowerCase().includes(searchText) ||

        item.village_name?.toLowerCase().includes(searchText) ||
        item.gender?.toLowerCase().includes(searchText) ||
        item.cast?.toLowerCase().includes(searchText) ||
        item.contact_person_mobile?.toLowerCase().includes(searchText)
      );
    });
  }
}
