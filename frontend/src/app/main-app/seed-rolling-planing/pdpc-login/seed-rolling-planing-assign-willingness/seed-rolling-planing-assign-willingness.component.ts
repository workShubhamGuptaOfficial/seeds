import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { Router } from '@angular/router';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { MasterService } from 'src/app/services/master/master.service';
import { environment } from 'src/environments/environment';
import { checkDecimalValue, checkLength } from 'src/app/_helpers/utility';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service';


@Component({
  selector: 'app-seed-rolling-planing-assign-willingness',
  templateUrl: './seed-rolling-planing-assign-willingness.component.html',
  styleUrls: ['./seed-rolling-planing-assign-willingness.component.css']
})

export class SeedRollingPlaningAssignWillingnessComponent implements OnInit {
  [x: string]: any;

  fileName = 'breeder-bsp-profarma-one.xlsx';

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm!: FormGroup;
  bspcSelectedArray: any;
  baseUrl: string = environment.ms_nb_06_production_center.baseUrl;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  allData: any;
  employees: any = []
  employeeSkills: any
  is_update: boolean = false;
  isCrop: boolean = false;
  isSearch: boolean = true;
  dropdownSettings: IDropdownSettings = {};
  inventoryYearData: any;
  inventorySeasonData: any;
  inventoryCropData: any;
  varietyData: any;
  varietyName: any
  inventoryVarietyData: any;
  hoverIndex: number | null = null;
  popupPosition: Record<string, string> = {};
  inventoryIndentorData: any[]
  popupIndex: number | null = null;
  lastVarietyCode: string | null = null;
  autoSearchTimeout: any;
  userId: any;
  bspData: any;
  isFinalSubmit: boolean = false;
  cropBasicDetails: any;
  varietyFilterList: any;
  isSubmit: boolean = true;
  unitValue: string;
  bspcData: any;
  isShowDiv: boolean = true;
  isActive: number
  totalSeedRequired: number = 0;
  displayStyle: string;
  cropData: any[] = [];
  croplistSecond: any[];
  openCropIndexs: number | null = null;
  selectCrop: any;
  openCropIndexes: number[] = [];
  isFinalSubmitButtonHide: boolean;
  isCheckNewVariety: boolean
  selectedReplaceList: any = [];
  popupShownIndexes = [];
  bspcDataArray: any = [];
  dropdownSettingsBspc: IDropdownSettings = {};
  reasonData: any;
  isDraftButtonHide: any;
  originalInventoryData: any;
  originalCropList: any;
  constructor(private service: SeedServiceService, private _masterService: MasterService, private breeder: BreederService, private fb: FormBuilder, private route: Router, private cdRef: ChangeDetectorRef, private _productionCenter: ProductioncenterService, private master: MasterService, private srpService: SeedRollingPlanningService) {
    this.createForm();
  }

  createForm() {
    this.ngForm = this.fb.group({
      year: [''],
      season: [''],
      crop_code: [''],
      global_search: [''],
      bspc: this.fb.array([])
    });

    this.ngForm.controls['season'].disable();
    this.ngForm.controls['year'].enable();
    this.ngForm.controls['crop_code'].disable();

    // this.ngForm.get('global_search')?.valueChanges.subscribe(value => {
    //   if (!value || value.trim() === '') {
    //     this.inventoryVarietyData = [...this.originalInventoryData];
    //     return;
    //   }

    //   const keyword = value.toLowerCase();

    //   this.inventoryVarietyData = this.originalInventoryData.filter(item =>
    //     item.variety_name?.toLowerCase().includes(keyword)
    //   );
    // });

    this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
      this.triggerAutoSearch();
    })
    // When YEAR changes → Load seasons
    this.ngForm.controls['year'].valueChanges.subscribe(newvalue => {
      if (newvalue) {
        console.log("YEAR SELECTED:", newvalue);
        this.ngForm.controls['season'].enable();
        this.loadSeason();        // <--- season API call here
      } else {
        this.ngForm.controls['season'].disable();
        this.ngForm.controls['season'].setValue('');
      }
    });
    this.ngForm.controls['season'].valueChanges.subscribe(newvalue => {
      if (newvalue) {
        console.log("season SELECTED:", newvalue);
        this.ngForm.controls['crop_code'].enable();
        this.loadCrop();        // <--- season API call here
      } else {
        this.ngForm.controls['crop_code'].disable();
        this.ngForm.controls['crop_code'].setValue('');
      }
    });
  }

  get bspc(): FormArray {
    return this.ngForm.get('bspc') as FormArray;
  }



  checkTentativeValue(i: number) {
    const controlGroup = this.ngForm.controls['bspc']['controls'][i];
    const totalSeedRequired = controlGroup.controls['total_seed_required'].value;
    console.log(totalSeedRequired, "totalSeedRequired");
    const tentativeControl = controlGroup.controls['tentative_quantity'];
    console.log(tentativeControl.value, "tentativeControl")
    if (tentativeControl.value > totalSeedRequired) {
      // Reset tentative to 0
      Swal.fire({
        icon: 'warning',
        title: 'Oops!',
        text: 'Tentative quantity cannot exceed the target quantity!',
        confirmButtonText: 'OK'
      });
      tentativeControl.setValue(0, { emitEvent: false });

    }
  }

  createNewVarietyRow(): FormGroup {
    const row = this.fb.group({
      id: [],
      variety_code: [''],
      variety_name: [''],
      willing_to_produced: [''],
      total_seed_required: [''],
      bspc_ids: [[]],     // should be array for multiselect
      comment_id: [null],
    });

    const willingCtrl = row.get('willing_to_produced');
    const bspcCtrl = row.get('bspc_ids');
    const commentCtrl = row.get('comment_id');

    willingCtrl?.valueChanges.subscribe(value => {

      // 🔁 Reset fields on change
      row.patchValue({
        bspc_ids: [],
        comment_id: null
      }, { emitEvent: false });

      //  Remove previous validators
      bspcCtrl?.clearValidators();
      commentCtrl?.clearValidators();
      const numericValue = Number(value);
      // ✅ YES (1) → BSPC mandatory
      if (numericValue === 1) {

        bspcCtrl?.setValidators([
          (control: AbstractControl) =>
            control.value && control.value.length > 0
              ? null
              : { required: true }
        ]);

      }

      //  NO (0) → Comment mandatory
      if (numericValue === 0) {

        commentCtrl?.setValidators([Validators.required]);

      }

      bspcCtrl?.updateValueAndValidity();
      commentCtrl?.updateValueAndValidity();

    });
    if (this.isFinalSubmitButtonHide) {
      row.disable({ emitEvent: false });   // 🔥 Entire row disabled
    }

    return row;
  }



  ngOnInit(): void {

    this.loadYear();
    this.getBspcDataArray();
    this.getReasonData();
    this.dropdownSettingsBspc = {
      idField: 'bspc_id',
      textField: 'bspc_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      closeDropDownOnSelection: false,
      // appendTo: 'body'   // 🔥 THIS FIXES 90% CASES
      // disabled: this.isFinalSubmit
      // position: 'bottom'
    };

    this.isFinalSubmitButtonHide = false;
    const userData = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(userData);
    this.userId = data.id;
    this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
      this.triggerAutoSearch();
    })

  }
  // async triggerAutoSearch() {
  //   clearTimeout(this.autoSearchTimeout);
  //   this.autoSearchTimeout = setTimeout(() => {
  //     this.applyLocalFilter()
  //   }, 400); // delay 0.4 sec
  // }
  async triggerAutoSearch() {
    clearTimeout(this.autoSearchTimeout);

    this.autoSearchTimeout = setTimeout(() => {
      this.applyLocalFilter();  // automatically fire your API function
    }, 400); // delay 0.4 sec
  }

  applyLocalFilter() {
    if (!this.bspc) return;

    const searchText = String(this.ngForm.get('global_search')?.value || '')
      .trim()
      .toLowerCase();

    if (!searchText) {
      this.originalCropList = this.bspc.controls;
      this.getPageData();
      return;
    }
    this.originalCropList = this.bspc.controls.filter(ctrl => {
      const values = [
        ctrl.get('variety_code')?.value,
        ctrl.get('variety_name')?.value,
        ctrl.get('willing_to_produced')?.value,
        ctrl.get('total_seed_required')?.value,
        ctrl.get('seed_rate')?.value,
        ctrl.get('comment_id')?.value ? 1 : 0
      ];
      // console.log(values.some(v =>
      //   String(v || '').toLowerCase().includes(searchText)
      // ), "value.................................")
      return values.some(v =>
        String(v || '').toLowerCase().includes(searchText)
      );
    });

  }



  indentorBreederSeedData(varietyCode: any, index: number) {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop_code = this.ngForm.controls['crop_code'].value;

    const apiUrl = `srp-variety-wise-indentor-list?year=${year}&season=${season}&crop_code=${crop_code}&variety_code=${varietyCode}`;

    this.srpService.postRequestCreator(apiUrl, null, null).subscribe({
      next: (data: any) => {

        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.inventoryIndentorData = data.EncryptedResponse.data;

          this.openReplaceSwal(
            this.inventoryIndentorData,
            index,
            false,
            [
              { header: 'Indentor', key: 'user_name' },
              { header: 'Tentative Qty', key: 'breeder_seed' }
            ]
          );
        }
      },
      error: (err) => {
        console.error("❌ API Error:", err);
      }
    });
  }

  loadYear() {
    const apiUrl = 'srp-year-willingness'
    this.srpService.postRequestCreator(apiUrl, null, null).subscribe({
      next: (data: any) => {

        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.inventoryYearData = data.EncryptedResponse.data;

        } else {
          console.warn('⚠️ No valid data received in EncryptedResponse');
          this.inventoryYearData = [];
        }
      },
      error: (err) => {
        console.error('❌ Error fetching years:', err);
      },
    });
  }

  loadSeason() {
    let year = Number(this.ngForm.controls['year']?.value)
    const apiUrl = `srp-season-willingness?year=${year}`
    this.srpService.postRequestCreator(apiUrl, null, null).subscribe({
      next: (data: any) => {

        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.inventorySeasonData = data.EncryptedResponse.data;

        } else {
          console.warn('⚠️ No valid data received in EncryptedResponse');
          this.inventoryYearData = [];
        }
      },
      error: (err) => {
        console.error('❌ Error fetching years:', err);
      },
    });
  }

  loadCrop() {
    let year = Number(this.ngForm.controls['year']?.value)
    let season = this.ngForm.controls['season']?.value;
    const apiUrl = `srp-crop-willingness?year=${year}&season=${season}`
    this.srpService.postRequestCreator(apiUrl, null, null).subscribe({
      next: (data: any) => {

        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.inventoryCropData = data.EncryptedResponse.data;
          console.log(this.inventoryCropData, "............crop")
        } else {
          console.warn('⚠️ No valid data received in EncryptedResponse');
          this.inventoryYearData = [];
        }
      },
      error: (err) => {
        console.error('❌ Error fetching years:', err);
      },
    });
  }

  getPageData() {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop_code = this.ngForm.controls['crop_code'].value;
    console.log(year, season, crop_code);
    if (!year || !season || !crop_code) {
      Swal.fire({
        toast: false,
        icon: "warning",
        title: "Please Select All Required Field",
        position: "center",
        showConfirmButton: true,
      });
      return;
    }
    const searchKeyword = String(this.ngForm.get('global_search')?.value || '').trim().toLowerCase();
    // Reset form fields
    this.ngForm.get('variety_code')?.setValue('');
    this.isCrop = true;
    this.getVarietyData(crop_code);
    const apiUrl = `srp-variety-willingness-update?year=${year}&season=${season}&crop_code=${crop_code}`;
    console.log(apiUrl);
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (data: any) => {
        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.inventoryVarietyData = data.EncryptedResponse.data;
          
          // order data
          this.inventoryVarietyData = this.inventoryVarietyData.sort((a: any, b: any) => {
            const aUnassigned = !a.bspc_ids || a.bspc_ids.length === 0;
            const bUnassigned = !b.bspc_ids || b.bspc_ids.length === 0;

            if (aUnassigned && !bUnassigned) return -1;
            if (!aUnassigned && bUnassigned) return 1;

            return 0;
          });

          this.originalInventoryData = [...this.inventoryVarietyData];  // backup
          this.setFormArray(this.inventoryVarietyData);
          this.isFinalSubmitButtonHide = this.inventoryVarietyData.some((item: any) => item?.is_final_submit === true);
          // this.isDraftButtonHide = this.inventoryVarietyData.some((item: any) => item?.is_draft === false);
          this.isDraftButtonHide = this.inventoryVarietyData.every(
            (item: any) => item?.is_draft === true
          );
          console.log('isDraftButtonHide===', this.isDraftButtonHide)
          const srpWillingnessArray = this.ngForm.get('bspc') as FormArray;
          srpWillingnessArray.clear();
          const formArray = this.bspc;
          formArray.clear();
          this.inventoryVarietyData.forEach(item => {
            const row = this.createNewVarietyRow();
            // Convert bspc_ids to dropdown object format
            const selectedBspcObjects = this.bspcDataArray.filter(b =>
              item.bspc_ids?.includes(b.bspc_id)
            );

            // item.type === 'new'
            // item.type === 'carry_forward'
            row.patchValue({
              variety_code: item?.variety_code,
              variety_name: item?.variety_name,
              // willing_to_produced: item && item.type && (item.type === 'carry_forward')?true:item?.willing_to_produced ?? null,
              willing_to_produced: item?.type === 'carry_forward' ? true : (item?.willing_to_produced ?? null),
              // tentative_quantity: item?.tentative_quantity ?? 0,
              total_seed_required: item?.total_breeder_seed || 0,
              id: item?.assign_crop_id || null,
              comment_id: item?.type === 'carry_forward' ? null : item?.comment_id ?? null,
              bspc_ids: selectedBspcObjects   // IMPORTA
            });
            formArray.push(row);
          });
          this.originalCropList = this.bspc.controls
        }
      },
      error: (err) => {
        console.error(" API Error:", err);
      },
    });

  }
  setFormArray(data: any[]) {

    const formArray = this.ngForm.get('bspc') as FormArray;
    formArray.clear();

    data.forEach(item => {
      const row = this.createNewVarietyRow();
      row.patchValue(item);
      formArray.push(row);
    });

  }
  toggleCropSection(index: number) {

    const pos = this.openCropIndexes.indexOf(index);
    if (pos === -1) {
      this.openCropIndexes.push(index);
    } else {
      this.openCropIndexes.splice(pos, 1);
    }
  }

  getVarietyData(crop_code: string) {
    const apiUrl = `get-variety-details?crop_code=${crop_code}`
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (data: any) => {
        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.varietyData = data.EncryptedResponse.data;

        } else {
          console.warn('⚠️ No valid data received in EncryptedResponse');
          this.varietyData = [];
        }
      },
      error: (err) => {
        console.error('Error fetching seasons:', err);
      },
    });
  }

  getReasonData() {
    const apiUrl = `get-reason-data`
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (data: any) => {
        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.reasonData = data.EncryptedResponse.data;

        } else {
          console.warn('⚠️ No valid data received in EncryptedResponse');
          this.reasonData = [];
        }
      },
      error: (err) => {
        console.error('Error fetching seasons:', err);
      },
    });
  }


  onWillingnessChange(event: any, index: number) {
    const isYes = event.target.checked;
    console.log(isYes, "step:1");
    if (!isYes) return;

    const bspcArray = this.ngForm.get('bspc') as FormArray;
    const rowGroup = bspcArray.at(index) as FormGroup;
    const replaceArray = rowGroup.get('replaceVariety') as FormArray;

    console.log(bspcArray, rowGroup, replaceArray, "step:2");
    if (!replaceArray || replaceArray.length === 0) return;

    // 🔍 check actual filled data
    const hasFilledReplacement = replaceArray.controls.some(ctrl =>
      ctrl.get('variety_name')?.value &&
      ctrl.get('replace_tentative_qty')?.value
    );

    if (hasFilledReplacement) {
      rowGroup.get('willing_to_produced')?.setValue(false);
      Swal.fire({
        title: 'Replacement Already Added',
        text: 'Replacement variety will be deleted',
        icon: 'info',
        confirmButtonText: 'OK'
      });
    }
  }

  openpopup() {
    this.displayStyle = 'block'
  }
  close() {
    this.displayStyle = 'none'
  }

  closePopup() {
    this.popupIndex = null;
  }

  // Cancel Button
  revertDataCancelation() {

    this.bspc.clear();
    this.ngForm.controls['bspc'].reset;
    this.isCrop = false
    this.ngForm.controls['bspc'].enable();
    this.isSearch = true;

  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  capitalizeWords(str) {
    if (str) {
      return str.replace(/\b\w/g, function (char) {
        return char.toUpperCase();
      });
    }
  }

  checkDecimal(e) {
    checkDecimalValue(e)
  }

  checkLength($e, length) {
    checkLength($e, length);
  }

  validateField(event, i) {
    if (event.target.checked) {
      this.ngForm.controls['bspc']['controls'][i].controls['target_qunatity'].enable();
    } else {
      if ((this.ngForm.controls['bspc']['controls'][i].controls['breeder_seed_available'].value > 0) && (this.ngForm.controls['bspc']['controls'][i].controls['nucleus_seed_available'].value > 0))
        this.ngForm.controls['bspc']['controls'][i].controls['target_qunatity'].enable();
      else
        this.ngForm.controls['bspc']['controls'][i].controls['target_qunatity'].disable();
    }
  }

  getBspcData(event: any) {
    console.log("Dropdown Event:", event);

    this.bspcSelectedArray = this.ngForm.get('bspc_data')?.value;
    console.log("Selected Values:", this.bspcSelectedArray);
    this
  }

  getBspcDataArray() {
    const apiUrl = `get-bspc-all-data`
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (data: any) => {
        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.bspcDataArray = data.EncryptedResponse.data;
        } else {
          this.bspcDataArray = [];
        }
      },
      error: (err) => {
        console.error('Error fetching seasons:', err);
      },
    });
  }

  createPayload() {
    const formValue = this.ngForm.value;
    const payload = formValue.bspc.map((item: any) => ({
      assign_crop_id: Number(item.id),
      year: Number(formValue.year),
      season: formValue.season,
      crop_code: formValue.crop_code,
      // user_id: 554, // ya loggedIn user se lo
      is_draft: true,
      is_final_submit: false,

      variety_code: item.variety_code,
      willing_to_produced: Number(item.willing_to_produced),
      tentative_quantity: Number(item.tentative_quantity),

      bspc_ids: (item.bspc_ids || []).map((id: number) => ({
        bspc_id: id
      })),

      comment_id: item.comment_id || null
    }));
    return payload;
  }

  saveAsDraft(type) {
    const payload = this.createPayload();
    let apiUrl = "modify-assign-to-bspc";
    this.srpService.postRequestCreator(apiUrl, null, payload).subscribe({
      next: (data: any) => {
        console.log("API Response:", data);
        if (data?.EncryptedResponse?.status_code === 200) {
          if (type === 'draft') {
            Swal.fire({
              title: '<p style="font-size:25px;">Data saved as Draft successfully.</p>',
              icon: 'success',
              confirmButtonText: 'OK',
              confirmButtonColor: '#B64B1D',
            }).then(() => {
              this.getPageData();
            });
          }
        } else {
          Swal.fire({
            title: '<p style="font-size:25px;">Something went wrong.</p>',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#B64B1D',
          });
        }
      },
      error: (err) => {
        console.error("Error saving draft:", err);
        Swal.fire({
          title: '<p style="font-size:25px;">Server Error! Please try again.</p>',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#B64B1D',
        });
      },
    });
  }

  finalizeDataSubmit() {
    this.saveAsDraft('final_submit');
    if (this.ngForm.invalid) {
      this.isFinalSubmit = false;
      Swal.fire({
        title: '<p style="font-size:25px;">Please Fill Form Correctly.</p>',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#B64B1D',
      });
      return;
    } else {
      this.isFinalSubmit = true;
    }
    Swal.fire({
      title: "Do you want to save the changes?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Save",
      denyButtonText: `Don't save`
    }).then((result) => {
      if (result.isConfirmed) {

        let route = "submit-for-assign-variety-data";
        const ids = this.bspc.controls
          .filter(fg => fg.get('id')?.value)
          .map(fg => fg.get('id')?.value);

        if (!ids.length) return;

        const finalData = {
          ids // [1,2,3,4]  
        };
        this.srpService.postRequestCreator(route, null, finalData)
          .subscribe({
            next: () => {
              this.bspc.controls.forEach(fg => {
                fg.patchValue({
                  is_final_submit: true,
                  is_draft: true
                });
                this.getPageData();
              });
              Swal.fire("Saved!", "", "success");
            }

          });
      } else if (result.isDenied) {
        Swal.fire("Changes are not saved", "", "info");
      }
    });

  }

  getReason(id: number): string {
    if (!id) return '';
    const reason = this.reasonData.find(r => r.id === Number(id));
    return reason ? reason.comment : '';
  }

  // new code
  onQuantityClick(index: number, event: Event) {
    event.stopPropagation(); // 👈 outside click में count न हो

    if (this.popupIndex === index) {
      this.popupIndex = null;
      return;
    }

    this.popupIndex = index;

    const varietyCode =
      this.ngForm.controls['bspc']['controls'][index].controls['variety_code'].value;

    this.indentorBreederSeedData(varietyCode, index);
  }

  hidePopover() {
    this.popupIndex = null;
  }

  getVarietyName(variety_code: any, callback: () => void) {
    const apiUrl = `get-variety-name?variety_code=${variety_code}`;

    this.srpService.postRequestCreator(apiUrl, null, null).subscribe({
      next: (data: any) => {
        console.log("API Response:", data);

        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.varietyName = data.EncryptedResponse.data.variety_name;
        } else {
          this.varietyName = '';
        }

        // ✅ API ke baad callback call
        callback();
      },
      error: () => {
        this.varietyName = '';
        callback();
      }
    });
  }

  generateTableHTMLOld(
    list: any[],
    columns: { header: string; key: string }[]
  ) {

    if (!list || list.length === 0) {
      return `<p style="text-align:center;">No data available.</p>`;
    }

    // 🔹 Table Head
    const thead = columns
      .map(col => `
      <th style="color:white; padding:6px;">
        ${col.header}
      </th>
    `)
      .join('');

    // 🔹 Table Rows
    const rows = list
      .map(item => {

        const tds = columns
          .map(col => `
          <td style="padding:6px;">
            ${item[col.key] ?? '-'}
          </td>
        `)
          .join('');

        return `<tr>${tds}</tr>`;
      })
      .join('');

    // 🔹 Final HTML
    return `
    <div style="margin-top:10px; max-height:400px; overflow:auto;">
      <table border="1" width="100%" 
             style="border-collapse: collapse; text-align:center;">

        <thead style="background:#B34B1D;">
          <tr>${thead}</tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>

      </table>
    </div>
  `;
  }
  generateTableHTML(list: any[], columns: { header: string; key: string }[]) {
    if (!list || list.length === 0) {
      return `<p>No data available.</p>`;
    }

    // Table Head
    let thead = columns
      .map(col => `<th style="color:black;">${col.header}</th>`)
      .join('');

    // Table Rows
    let rows = list.map(item => {
      let tds = columns.map(col => {
        return `<td>${item[col.key] ?? '-'}</td>`;
      }).join('');

      return `<tr>${tds}</tr>`;
    }).join('');

    return `
    <div style="margin-top:10px;">
      <table border="1" width="100%" style="border-collapse: collapse; text-align:center;">
        <thead style="background:#B34B1D;">
          <tr>${thead}</tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
  }

  openReplaceSwal(
    list: any[],
    index: number,
    isCheck: boolean,
    columns: { header: string; key: string }[]
  ) {

    console.log("inside of openReplaceSwal");

    if (!list || !list.length) {
      Swal.fire('No Data', 'No data available', 'info');
      return;
    }

    const varietyCode =
      this.ngForm.controls['bspc']['controls'][index]
        .controls['variety_code'].value;

    // Pehle API call
    this.getVarietyName(varietyCode, () => {

      Swal.fire({
        title: '',
        width: 700,
        background: '#f5f5f5',

        html: `
        <div style="text-align:center; margin-bottom:6px; font-size:14px; font-weight:600;">
          ${isCheck ? 'Replacement Varieties' : 'Variety Name'} - ${this.varietyName}
        </div>

        ${this.generateTableHTML(list, columns)}
      `,

        showCloseButton: true,
        showConfirmButton: false,

        customClass: {
          popup: 'rounded-modal'
        }
      });

    });
  }

}

