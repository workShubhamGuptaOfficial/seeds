
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { MasterService } from 'src/app/services/master/master.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';

@Component({
  selector: 'app-zsrm-req-qs',
  templateUrl: './zsrm-req-qs.component.html',
  styleUrls: ['./zsrm-req-qs.component.css']
})
export class ZsrmReqQsComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm!: FormGroup;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  allData: any = [];
  allDistrictData: any = [];
  is_update: boolean = false;
  dropdownSettings: IDropdownSettings = {};
  varietyList: any[] = [];
  varietyData: any[] = [];
  fileName = 'fs-req.xlsx';
  showOtherInputBox = false;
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
  districtData: { district_name: string; district_code: string }[] = [];
  allDirectIndentsData: any[] = [];
  allSpaData: any[] = [];
  submitted = false;
  dataId: any;
  distDataId: any;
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
  selectDistrict: any;
  selectVarietyStatus: any;
  varietyListSecond: any[];
  isLimeSection: boolean;
  isAddSelected: boolean = false;
  isNotShowTable: boolean = false;
  isAddFormOpen: boolean = false;
  isUpdateFormOpen: boolean = false;
  isPatchData: boolean;
  formBuilder: any;
  update_Form: boolean = false;
  isChangeMessage: string;
  isButtonText: string;
  disableUpperSection: boolean;
  disableDistUpperSection: boolean;
  displayStyle: any = 'none'
  districtList: any;
  districtListSecond: any;
  authUserAgencyId: any;
  userState: any;
  // totalCsavl: number = 0;
  // totalQsavl: number = 0;
  totalSoS: number = 0;
  totalavl: number = 0;
  isCheck: boolean = false;
  freezeData: boolean;
  dummyData: any[];
  is_distUpdate: boolean = false;
  constructor(
    private fb: FormBuilder,
    private zsrmServiceService: ZsrmServiceService,
    private masterService: MasterService,

  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getCropData();
    this.loadAuthUser();
    // this.getPageData();
  }


  deleteDirectIndent(id: number) {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    }).then((result) => {
      if (result.isConfirmed) {
        const route = `delete-req-qs/${id}`;
        this.zsrmServiceService.deleteRequestCreator(route, null,).subscribe(data => {
          if (data.Response.status_code === 200) {
            Swal.fire({
              title: "Deleted!",
              text: "Your data has been deleted.",
              icon: "success"
            });
            this.getPageData()
          }
        });
      }
    });
  }


  SaveAsData() {

    this.isChangeMessage = "Enter Registered Area and Quantiy Details"
    this.resetCancelation();

  }


  openpopup() {
    this.displayStyle = 'block'
  }
  close() {
    this.displayStyle = 'none'
  }

  createForm() {
    this.ngForm = this.fb.group({
      year: ['', [Validators.required]],
      season: ['', [Validators.required]],
      crop: ['', [Validators.required]],
      variety: ['', [Validators.required]],
      doaCs: [0, [Validators.required]],
      doaQs: [0, [Validators.required]],
      sscCs: [0, [Validators.required]],
      sscQs: [0, [Validators.required]],
      nscCs: [0, [Validators.required]],
      nscQs: [0, [Validators.required]],
      sauCs: [0, [Validators.required]],
      sauQs: [0, [Validators.required]],
      seedhubsCs: [0, [Validators.required]],
      seedhubsQs: [0, [Validators.required]],
      req: [0, [Validators.required]],
      pvtCs: [0, [Validators.required]],
      pvtQs: [0, [Validators.required]],
      othersCs: [0, [Validators.required]],
      othersQs: [0, [Validators.required]],
      totalCsavl: [{ value: 0, disabled: true }],
      totalQsavl: [{ value: 0, disabled: true }],
      totalavl: [{ value: 0, disabled: true }],
      shotorsur: [{ value: 0, disabled: true }],
      crop_text: [''],
      variety_text: [''],


    });

    this.ngForm.controls['year'].valueChanges.subscribe((newvalue) => {
      if (newvalue) {
        this.resetSelections()
      }
    })
    this.ngForm.controls['season'].valueChanges.subscribe((newvalue) => {
      if (newvalue) {
        this.getCropData
        this.isShowTable = true;
        this.getPageData();
         this.dummyData = []
        this.ngForm.controls['crop'].reset('');
        this.ngForm.controls['variety'].reset('')
        this.ngForm.controls['crop_text'].reset('');
        this.ngForm.controls['variety_text'].reset('')
        this.selectCrop = '',
          this.selectVariety = ''
        // <--- season API call here
      }
    })
    this.ngForm.controls['crop'].valueChanges.subscribe((newvalue) => {
      if (newvalue) {
        this.dummyData = []
        this.isAddSelected = false
        this.ngForm.controls['variety'].reset('')
        this.ngForm.controls['variety_text'].reset('')
        this.selectVariety = ''
        this.isShowTable = true;
        this.getPageData();


      }
    })
    this.ngForm.controls['variety'].valueChanges.subscribe((newvalue) => {
      if (newvalue) {
        this.dummyData = []
        this.isShowTable = true;
        this.isAddSelected = false
        this.getPageData();
        // <--- season API call here
      }
    })
    this.ngForm.valueChanges.subscribe(values => {

      const totalCs =
        (values.doaCs || 0) +
        (values.sscCs || 0) +
        (values.seedhubsCs || 0) +
        (values.nscCs || 0) +
        (values.sauCs || 0) +
        (values.pvtCs || 0) +
        (values.othersCs || 0);

      const totalQs =
        (values.doaQs || 0) +
        (values.sscQs || 0) +
        (values.seedhubsQs || 0) +
        (values.nscQs || 0) +
        (values.sauQs || 0) +
        (values.pvtQs || 0) +
        (values.othersQs || 0);

      const totalCsFixed = Number(totalCs.toFixed(2));
      const totalQsFixed = Number(totalQs.toFixed(2));
      const totalAvl = Number(this.formatNumber(totalCsFixed + totalQsFixed));

      this.ngForm.patchValue({
        totalCsavl: totalCsFixed,
        totalQsavl: totalQsFixed,
        totalavl: totalAvl,
        shotorsur: Number((totalAvl - (values.req || 0)).toFixed(2))
      }, { emitEvent: false });

    });

    this.ngForm.controls['crop_text'].valueChanges.subscribe(item => {
      if (item) {
        this.cropData = this.croplistSecond
        let response = this.cropData.filter(x =>
          x.crop_name.toLowerCase().includes(item.toLowerCase())
        );
        this.cropData = response
      }
      else {
        this.getCropData()
      }
    })

    this.ngForm.controls['variety_text'].valueChanges.subscribe(item => {
      if (item) {
        this.varietyData = this.varietyListSecond;
        let response = this.varietyData.filter(x =>
          x.variety_name.toLowerCase().includes(item.toLowerCase()));
        this.varietyData = response
      }
      else {
        this.getVarietyData(this.ngForm.controls['crop'].value);
      }
    })

  }

  download() {
    const name = 'Fs-req-report';
    const element = document.getElementById('excel-table');
    const options = {
      margin: 5,
      filename: `${name}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 100,
        scale: 1,
        letterRendering: true,
        useCORS: true
      },
      // jsPDF: { unit: 'mm', format: pageSize, orientation: 'portrait' }
      jsPDF: { unit: 'mm', format: 'A3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }


  exportexcel(): void {
    let element = document.getElementById('excel-tables');
    console.log(element, 'element')
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    console.log(this.fileName,)
    XLSX.writeFile(wb, this.fileName);

  }

  patchDataForUpdate(data: any) {
    if (!data || !this.ngForm) return;
    this.isAddSelected = true;
    this.isShowTable = false;
    this.isChangeMessage = "Update:";
    this.isButtonText = "Update";
    this.isEditMode = true;
    this.is_update = true;
    this.dataId = data.id;
    this.isCheck = true;
    this.disableUpperSection = true;
    if (data) {
      this.ngForm.controls['year'].patchValue(data.year);
      this.ngForm.controls['season'].patchValue(data.season, { emitEvent: false });
      this.ngForm.controls['crop'].patchValue(data.crop_code, { emitEvent: false });
      this.ngForm.controls['variety'].patchValue(data.variety_code, { emitEvent: false })
      this.ngForm.controls['req'].patchValue(data.req)
      this.selectVariety = data.variety_name;
      this.selectCrop = data.crop_name;
      this.ngForm.controls['doaCs'].patchValue(data.doaCs);
      this.ngForm.controls['sscCs'].patchValue(data.sscCs);
      this.ngForm.controls['nscCs'].patchValue(data.nscCs);
      this.ngForm.controls['pvtCs'].patchValue(data.pvtCs);
      this.ngForm.controls['othersCs'].patchValue(data.othersCs);
      this.ngForm.controls['sauCs'].patchValue(data.sauCs);
      this.ngForm.controls['seedhubsCs'].patchValue(data.seedhubsCs);
      this.ngForm.controls['doaQs'].patchValue(data.doaQs);
      this.ngForm.controls['sscQs'].patchValue(data.sscQs);
      this.ngForm.controls['nscQs'].patchValue(data.nscQs);
      this.ngForm.controls['pvtQs'].patchValue(data.pvtQs);
      this.ngForm.controls['othersQs'].patchValue(data.othersQs);
      this.ngForm.controls['sauQs'].patchValue(data.sauQs);
      this.ngForm.controls['seedhubsQs'].patchValue(data.seedhubsQs);

    }
  }

  variety(item: any) {
    this.selectVariety = item && item.variety_name ? item.variety_name : '',
      this.selectVarietyStatus = item && item.status ? item.status : '',
      this.ngForm.controls['variety_text'].setValue('', { emitEvent: false })
    this.varietyData = this.varietyListSecond;
    this.ngForm.controls['variety'].setValue(item && item.variety_code ? item.variety_code : '')
  }

  resetSelections() {
    this.isShowTable = false;
    this.ngForm.controls['season'].reset('');
    this.ngForm.controls['crop'].reset('');
    this.ngForm.controls['variety'].reset('')
    this.ngForm.controls['crop_text'].reset('');
    this.ngForm.controls['variety_text'].reset('')
    this.selectCrop = ''


  }

  loadAuthUser() {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    if (BHTCurrentUser) {
      const data = JSON.parse(BHTCurrentUser);
      console.log(data);
      this.authUserId = data.id || null;
      this.authUserAgencyId = data.agency_id || null;

    }
  }

  cClick() {
    document.getElementById('crop').click();
  }

  dClick() {
    document.getElementById('district').click();
  }
  vClick() {
    document.getElementById('variety').click();
  }
  crop(item: any) {

    this.selectCrop = item && item.crop_name ? item.crop_name : ''
    this.ngForm.controls['crop_text'].setValue('', { emitEvent: false })
    this.cropData = this.croplistSecond;
    this.ngForm.controls['crop'].setValue(item && item.crop_code ? item.crop_code : '')
    this.getVarietyData(item.crop_code);
    this.selectVariety = ''
  }

  getCropData() {
    const route = "get-all-crops";
    this.zsrmServiceService.getRequestCreator(route, null, null).subscribe(data => {
      if (data.Response.status_code === 200) {
        this.cropData = data && data.Response && data.Response.data ? data.Response.data : '';
        this.croplistSecond = this.cropData;
      }
    })
  }
  revertDataCancelation() {
    this.isShowTable = true
    this.is_update = false;
    this.isAddSelected = false;
    this.showOtherInputBox = false;
    this.isCheck = false;
    this.selectVariety = '';
    this.selectCrop = '';
    this.ngForm.controls['crop'].reset('');
    this.ngForm.controls['variety'].reset('');
    this.disableUpperSection = false;
    this.getPageData();
  }
  resetCancelation() {
    this.ngForm.controls['doaQs'].reset(0);
    this.ngForm.controls['sscQs'].reset(0);
    this.ngForm.controls['nscQs'].reset(0);
    this.ngForm.controls['sauQs'].reset(0);
    this.ngForm.controls['seedhubsQs'].reset(0);
    this.ngForm.controls['pvtQs'].reset(0);
    this.ngForm.controls['othersQs'].reset(0)
    this.ngForm.controls['nscCs'].reset(0);
    this.ngForm.controls['doaCs'].reset(0);
    this.ngForm.controls['sscCs'].reset(0);
    this.ngForm.controls['nscCs'].reset(0);
    this.ngForm.controls['sauCs'].reset(0);
    this.ngForm.controls['seedhubsCs'].reset(0);
    this.ngForm.controls['pvtCs'].reset(0);
    this.ngForm.controls['othersCs'].reset(0)
    this.ngForm.controls['nscCs'].reset(0);
    this.ngForm.controls['req'].reset(0);
    this.is_update = false;
    this.disableUpperSection = false;
    this.showOtherInputBox = false;
    this.isShowTable = false;
  }

  saveForm() {
    this.submitted = true;
    this.isShowTable = true;
    const route = "add-req-qs";
    const req = Number(this.ngForm.controls['req'].value) || 0;
    const doaCs = Number(this.ngForm.controls['doaCs'].value) || 0;
    const sscCs = Number(this.ngForm.controls['sscCs'].value) || 0;
    const seedhubsCs = Number(this.ngForm.controls['seedhubsCs'].value) || 0;
    const nscCs = Number(this.ngForm.controls['nscCs'].value) || 0;
    const sauCs = Number(this.ngForm.controls['sauCs'].value) || 0;
    const pvtCs = Number(this.ngForm.controls['pvtCs'].value) || 0;
    const othersCs = Number(this.ngForm.controls['othersCs'].value) || 0;
    const doaQs = Number(this.ngForm.controls['doaQs'].value) || 0;
    const sscQs = Number(this.ngForm.controls['sscQs'].value) || 0;
    const seedhubsQs = Number(this.ngForm.controls['seedhubsQs'].value) || 0;
    const nscQs = Number(this.ngForm.controls['nscQs'].value) || 0;
    const sauQs = Number(this.ngForm.controls['sauQs'].value) || 0;
    const pvtQs = Number(this.ngForm.controls['pvtQs'].value) || 0;
    const othersQs = Number(this.ngForm.controls['othersQs'].value) || 0;
    const totalQs = doaQs + sauQs + nscQs + seedhubsQs + pvtQs + othersQs + sscQs;
    const totalCs = doaCs + sauCs + nscCs + seedhubsCs + pvtCs + othersCs + sscCs;
    const totalavl = totalCs + totalQs
    const shtorsur = totalavl - req;
    if (this.ngForm.invalid) {
      return;
    }
    if (!this.ngForm.controls["req"].value) {
      Swal.fire({
        title: '<p style="font-size:25px;">Requirement can not be 0</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    const baseParam = {
      "year": this.ngForm.controls['year'].value,
      "season": this.ngForm.controls['season'].value,
      "crop_code": this.ngForm.controls['crop'].value,
      "variety_code": this.ngForm.controls['variety'].value,
      "req": req,
      "sscCs": sscCs,
      "doaCs": doaCs,
      "sauCs": sauCs,
      "nscCs": nscCs,
      "seedhubsCs": seedhubsCs,
      "pvtCs": pvtCs,
      "othersCs": othersCs,
      "sscQs": sscQs,
      "doaQs": doaQs,
      "sauQs": sauQs,
      "nscQs": nscQs,
      "seedhubsQs": seedhubsQs,
      "pvtQs": pvtQs,
      "othersQs": othersQs,
      "csavl": totalCs,
      "qsavl": totalQs,
      "totalavl": totalavl,
      "shtorsur": shtorsur
    };

    this.zsrmServiceService.postRequestCreator(route, null, baseParam).subscribe(data => {
      if (data.Response.status_code === 200) {
        console.log("heloo")
        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Saved.</p>',
          icon: 'success',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        }).then(x => {
          this.ngForm.controls['variety_text'].reset('');
          this.selectVariety = '';
          this.getPageData();
          this.ngForm.controls['req'].reset(0);
          this.ngForm.controls['doaCs'].reset(0);
          this.ngForm.controls['sscCs'].reset(0);
          this.ngForm.controls['othersCs'].reset(0);
          this.ngForm.controls['nscCs'].reset(0);
          this.ngForm.controls['sauCs'].reset(0);
          this.ngForm.controls['pvtCs'].reset(0);
          this.ngForm.controls['seedhubsCs'].reset(0);
          this.ngForm.controls['doaQs'].reset(0);
          this.ngForm.controls['sscQs'].reset(0);
          this.ngForm.controls['othersQs'].reset(0);
          this.ngForm.controls['nscQs'].reset(0);
          this.ngForm.controls['sauQs'].reset(0);
          this.ngForm.controls['pvtQs'].reset(0);
          this.ngForm.controls['seedhubsQs'].reset(0);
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

  createAndSave() {
    this.submitted = true;
    this.isAddFormOpen = true;
    this.saveForm();
  }

  getVarietyData(crop_code: any) {
    this.selectVariety = '';
    this.varietyData = [];
    this.varietyListSecond = [];
    this.ngForm.controls['variety'].reset();

    if (!crop_code) {
      return;
    }

    const route = `get-all-varieties?crop_code=${crop_code}`;

    this.zsrmServiceService.getRequestCreator(route, null).subscribe(res => {

      if (res?.Response?.status_code === 200) {

        const data = res?.Response?.data || [];

        if (data.length === 0) {
          this.selectVariety = '';
          return;
        }

        this.varietyData = data;
        this.varietyListSecond = data;

      } else {
        // API failed
        this.selectVariety = '';
        this.varietyData = [];
        this.varietyListSecond = [];
      }
    });
  }

  isAddMore() {
    this.isCheck = true;

    if (this.dummyData && this.dummyData[0]?.is_finalised) {
      this.freezeData = true;


    } else {
      this.freezeData = false;
    }
  }

  finalizeData() {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const queryParams = [];
    if (year) queryParams.push(`year=${encodeURIComponent(year)}`);
    if (season) queryParams.push(`season=${encodeURIComponent(season)}`);

    const apiUrl = `finalise-req-qs?${queryParams.join('&')}`;
    console.log(apiUrl, 'apiUrl')
    Swal.fire({
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: "Yes,Submit it!",
      cancelButtonText: "Cancel",
      icon: "warning",
      title: "Are You Sure?",
      text: "You won't be able to Edit this!",
      position: "center",
      cancelButtonColor: "#DD6B55",
    }).then(x => {

      if (x.isConfirmed) {

        this.zsrmServiceService.putRequestCreator(apiUrl).subscribe(apiResponse => {

          if (apiResponse.Response.status_code === 200) {

            Swal.fire({
              title: '<p style="font-size:25px;">Data Submited Successfully.</p>',
              icon: 'success',
              confirmButtonText:
                'OK',
              confirmButtonColor: '#E97E15'
            }).then(x => {
              this.ngForm.controls['crop'].reset('');
              this.ngForm.controls['variety'].reset('');
              this.getPageData()
            })
          } else {
            Swal.fire({
              title: '<p style="font-size:25px;">Something Went Wrong.</p>',
              icon: 'error',
              confirmButtonText:
                'OK',
              confirmButtonColor: '#E97E15'
            })
          }
        })
      }

    })
  }

  getPageData() {
    this.filterPaginateSearch.itemList = [];
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop = this.ngForm.controls['crop'].value;
    const variety = this.ngForm.controls['variety'].value;
    const queryParams = [];
    if (year) queryParams.push(`year=${encodeURIComponent(year)}`);
    if (season) queryParams.push(`season=${encodeURIComponent(season)}`);
    if (crop) queryParams.push(`crop_code=${encodeURIComponent(crop)}`);
    if (variety) queryParams.push(`variety_code=${encodeURIComponent(variety)}`);

    const apiUrl = `view-req-qs?${queryParams.join('&')}`;
    this.zsrmServiceService
      .getRequestCreator(apiUrl)
      .subscribe(
        (apiResponse: any) => {
          const statusCode = apiResponse?.Response.status_code;
          if (statusCode === 200) {

            this.allData = apiResponse.Response.data || [];
            this.dummyData = this.allData;

            if (this.dummyData && this.dummyData[0]?.is_finalised) {
              this.freezeData = true;
              console.log(this.freezeData, 'freezeData');
            }
            else {
              this.freezeData = false;
            }
            if (this.dummyData.length) {
              this.isShowTable = true;
              this.isAddSelected = false;
            }
          }
          else if (statusCode === 203) {

            if (year && season && crop && variety) {

              const dataLength = this.dummyData?.length || 0;
              if (dataLength > 0) {

                this.isShowTable = true;
                this.isAddSelected = false;
              } else {
                this.isShowTable = false;
                this.isAddSelected = true;
                this.SaveAsData();
              }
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

  updateForm() {
    this.submitted = true;
    this.isShowTable = true;
    const route = `update-req-qs/${this.dataId}`;
    const req = Number(this.ngForm.controls['req'].value) || 0;
    const doaCs = Number(this.ngForm.controls['doaCs'].value) || 0;
    const sscCs = Number(this.ngForm.controls['sscCs'].value) || 0;
    const seedhubsCs = Number(this.ngForm.controls['seedhubsCs'].value) || 0;
    const nscCs = Number(this.ngForm.controls['nscCs'].value) || 0;
    const sauCs = Number(this.ngForm.controls['sauCs'].value) || 0;
    const pvtCs = Number(this.ngForm.controls['pvtCs'].value) || 0;
    const othersCs = Number(this.ngForm.controls['othersCs'].value) || 0;
    const doaQs = Number(this.ngForm.controls['doaQs'].value) || 0;
    const sscQs = Number(this.ngForm.controls['sscQs'].value) || 0;
    const seedhubsQs = Number(this.ngForm.controls['seedhubsQs'].value) || 0;
    const nscQs = Number(this.ngForm.controls['nscQs'].value) || 0;
    const sauQs = Number(this.ngForm.controls['sauQs'].value) || 0;
    const pvtQs = Number(this.ngForm.controls['pvtQs'].value) || 0;
    const othersQs = Number(this.ngForm.controls['othersQs'].value) || 0;

    const totalQs = doaQs + sauQs + nscQs + seedhubsQs + pvtQs + othersQs + sscQs;
    const totalCs = doaCs + sauCs + nscCs + seedhubsCs + pvtCs + othersCs + sscCs;
    const totalavl = totalCs + totalQs
    const shtorsur = totalavl - req;

    this.getPageData();
    if (this.ngForm.invalid) {
      return;
    }
    if (!this.ngForm.controls["req"].value) {
      Swal.fire({
        title: '<p style="font-size:25px;">Requirement can not be 0</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    const baseParam = {
      "year": this.ngForm.controls['year'].value,
      "season": this.ngForm.controls['season'].value,
      "crop_code": this.ngForm.controls['crop'].value,
      "variety_code": this.ngForm.controls['variety'].value,
      "req": req,
      "sscCs": sscCs,
      "doaCs": doaCs,
      "sauCs": sauCs,
      "nscCs": nscCs,
      "seedhubsCs": seedhubsCs,
      "pvtCs": pvtCs,
      "othersCs": othersCs,
      "sscQs": sscQs,
      "doaQs": doaQs,
      "sauQs": sauQs,
      "nscQs": nscQs,
      "seedhubsQs": seedhubsQs,
      "pvtQs": pvtQs,
      "othersQs": othersQs,
      "csavl": totalCs,
      "qsavl": totalQs,
      "totalavl": totalavl,
      "shtorsur": shtorsur
    };


    if (req === 0) {
      Swal.fire({
        title: '<p style="font-size:22px;">Req cannot be zero</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
    this.zsrmServiceService.putRequestCreator(route, null, baseParam).subscribe(data => {
      if (data.Response.status_code === 200) {
        Swal.fire({
          title: '<p style="font-size:25px;">Data Has Been Successfully Updated.</p>',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        }).then(() => {
          this.ngForm.controls['variety_text'].reset('');
          this.selectVariety = '';
          this.getPageData();
          this.is_update = false;
          this.ngForm.controls['req'].reset(0);
          this.ngForm.controls['doaCs'].reset(0);
          this.ngForm.controls['sscCs'].reset(0);
          this.ngForm.controls['othersCs'].reset(0);
          this.ngForm.controls['nscCs'].reset(0);
          this.ngForm.controls['sauCs'].reset(0);
          this.ngForm.controls['pvtCs'].reset(0);
          this.ngForm.controls['seedhubsCs'].reset(0);
          this.ngForm.controls['doaQs'].reset(0);
          this.ngForm.controls['sscQs'].reset(0);
          this.ngForm.controls['othersQs'].reset(0);
          this.ngForm.controls['nscQs'].reset(0);
          this.ngForm.controls['sauQs'].reset(0);
          this.ngForm.controls['pvtQs'].reset(0);
          this.ngForm.controls['seedhubsQs'].reset(0);
          this.ngForm.controls['totalQsavl'].reset(0);
          this.ngForm.controls['totalCsavl'].reset(0);
          this.submitted = false;
          this.isAddSelected = false;
          this.allDistrictData = []
          this.disableUpperSection = false;
        });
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

  openReplaceSwal(data: any, modeType: 'CS' | 'QS') {
    const titleText =
      modeType === 'CS'
        ? 'Certified Seed Availability'
        : 'Quality Seed Availability';

    Swal.fire({
      title: `<span style="color:#000;font-weight:600;">${titleText}</span>`,
      width: '600px',
      background: '#f5f5f5',

      html: `
      <div style="max-height:700px; overflow:auto;">
        ${this.generateTableHTML(data, modeType)}
      </div>
    `,

      showCloseButton: true,
      showConfirmButton: false,
      allowOutsideClick: true,
      allowEscapeKey: true,

      customClass: {
        popup: 'rounded-modal',
        title: 'modal-title'
      }
    });
  }

  generateTableHTML(data: any, modeType: 'CS' | 'QS') {

    const list = Array.isArray(data) ? data : [data];
    let rows = '';
    console.log(data, "data");
    if (modeType === 'CS') {
      rows = list.map(x => `
      <tr>
        <td>${x?.doaCs ?? 0}</td>
        <td>${x?.sauCs ?? 0}</td>
        <td>${x?.nscCs ?? 0}</td>
        <td>${x?.sscCs ?? 0}</td>
        <td>${x?.pvtCs ?? 0}</td>
        <td>${x?.othersCs ?? 0}</td>
    <td>${x?.seedhubsCs ?? 0}</td>
      </tr>
    `).join('');
    } else {
      rows = list.map(x => `
      <tr>
        <td>${x?.doaQs ?? 0}</td>
        <td>${x?.sauQs ?? 0}</td>
        <td>${x?.nscQs ?? 0}</td>
        <td>${x?.sscQs ?? 0}</td>
        <td>${x?.pvtQs ?? 0}</td>
        <td>${x?.othersQs ?? 0}</td>
          <td>${x?.seedhubsQs ?? 0}</td>
      </tr>
    `).join('');
    }

    return `
    <div style="overflow-x:auto;">
      <table width="100%" border="1" style="border-collapse:collapse;text-align:center;">
        <thead style="background:#B34B1D;color:#fff;">
          <tr>
            <th>DOA</th>
            <th>SAU</th>
            <th>NSC</th>
            <th>SSC</th>
            <th>Private</th>
            <th>Others</th>
             <th>Seedhubs</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
  }

}
