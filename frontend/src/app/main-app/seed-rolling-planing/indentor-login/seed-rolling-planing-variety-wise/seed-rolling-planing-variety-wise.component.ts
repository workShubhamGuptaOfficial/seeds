import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { MasterService } from 'src/app/services/master/master.service';
import { environment } from 'src/environments/environment';
import { checkDecimalValue, checkLength } from 'src/app/_helpers/utility';
import { HttpClient, HttpParams } from '@angular/common/http';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { formatDate } from '@angular/common';
import { ApiResponse } from 'src/app/model/api-response.model';

@Component({
  selector: 'app-seed-rolling-planing-variety-wise',
  templateUrl: './seed-rolling-planing-variety-wise.component.html',
  styleUrls: ['./seed-rolling-planing-variety-wise.component.css']
})
export class SeedRollingPlaningVarietyWiseComponent implements OnInit {
  [x: string]: any;

  fileName = 'breeder-bsp-profarma-one.xlsx';

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm!: FormGroup;
  baseUrl: string = environment.ms_nb_06_production_center.baseUrl;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  allData: any;

  is_update: boolean = false;
  isCrop: boolean = false;
  isSearch: boolean = true;
  dropdownSettings: IDropdownSettings = {};
  inventoryYearData: any;
  inventorySeasonData: any;
  inventoryCropData: any;
  bspsDataArray: { id: number; production_center: string; total_area: string; crop: string; variety_name: string; variety_code: string; bspc_developed_by: number; req_no_doc_moa: string; req_no_dept_moa: string; nucleus_seed_available: any; breeder_seed_available: any; total_target: string; }[];
  userId: any;
  bspData: any;
  showToggle = false; // toggles appear only after draft saved
  isFinalSubmit = false;
  cropBasicDetails: any;
  varietyFilterList: any;
  isSubmit: boolean = true;
  unitValue: string;
  bspcData: any;
  isShowDiv: boolean = true;
  isActive: number
  totalSeedRequired: number = 0;
  displayStyle: string;
  cropCodePush: string;
  // filteredBspc: AbstractControl[] = [];
  filteredBspc: any[] = [];
  isSubmitted = false;
  srp_crop_wise_id: any;
  smr1 = 5;
  smr2 = 10;

  editModalVisible = false; // modal show/hide
  editRowIndex: number | null = null; // which row is being edited
  editRowForm!: FormGroup; // separate form for modal
  disabledForm: boolean;

  // crop_wise_json: any[] = [];
  crop_wise_json: any = null;
  isLoading = true;
  isSubmitting = false;
  disableField = false;
  isFinalSubmitButtonHide: boolean = true;
  isDraftMode = false;
  autoSearchTimeout: any;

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

  finalTotal: any = 0;
  yearRangeFoundation: any;
  yearRangeBreeder: any;
  yearRangeCertified: any

  constructor(private breeder: BreederService, private fb: FormBuilder, private route: ActivatedRoute, private srpService: SeedRollingPlanningService, private service: SeedServiceService, private router: Router
  ) {
    this.createForm();
    this.bspcData = this.breeder.redirectData;
    if (this.bspcData && this.bspcData !== undefined && this.bspcData != null) {
      if (this.bspcData.year && this.bspcData.total_area && this.bspcData.crop_code) {
        this.ngForm.controls['year'].patchValue(this.bspcData.year);
        this.ngForm.controls['total_area'].patchValue(this.bspcData.total_area);
      }
    }
    this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
      this.triggerAutoSearch();
    })
  }
  // ----------- Form Setup ------------


  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {
      this.srp_crop_wise_id = params.get('id');
      const crop_code = params.get('crop_code');

      console.log("Query Params:", this.srp_crop_wise_id, crop_code);

      if (this.srp_crop_wise_id) {
        this.getCropDetailsById(Number(this.srp_crop_wise_id));
        this.addToListData();
        this.getVarietyDetails(this.srp_crop_wise_id, 'draft');
      }
      // Wait for API response → then auto reload if needed
      // setTimeout(() => {
      //   if (this.isFinalSubmitButtonHide) {
      //     this.getVarietyDetails(this.srp_crop_wise_id, 'submit');
      //   }
      // }, 100);
    });


    this.initializeFormArray();
    // Global search filter listener
    this.ngForm.get('global_search')?.valueChanges.subscribe(searchText => {
      this.applyFilter(searchText);
    });

  }
  createForm() {
    this.ngForm = this.fb.group({
      srp_crop_wise_id: [''], // static or dynamic
      action: [''],
      bspc: this.fb.array([]),
      srpVarietyWiseFinal: this.fb.array([]),
      global_search: ['']
    });

    // this.ngForm.controls['season'].disable();

    // // ✅ Sirf year select hone par season enable hoga
    // this.ngForm.controls['year'].valueChanges.subscribe(newvalue => {

    // });
  }
  // GETTER
  get bspc(): FormArray {
    return this.ngForm.get('bspc') as FormArray;
  }

  get srpVarietyWiseFinal(): FormArray {
    return this.ngForm.get('srpVarietyWiseFinal') as FormArray;
  }


  initializeFormArray() {
    this.filteredBspc.forEach(item => {
      this.bspc.push(this.fb.group({
        variety_code: [item.variety_code],
        required_qty_of_certified_seeds: [0],
        foundation_seed: [0],
        breeder_seed: [0],
        is_active: [false]
      }));
    });
  }


  srpCropWiseFinalArray(): FormGroup {
    return this.fb.group({
      variety_name: [''],
      variety_code: [''],
      notification_year: [''],
      required_qty_of_certified_seeds: [''],
      foundation_seed: [''],
      breeder_seed: [''],
      id: [''],
      is_active: [''],
      is_draft: [''],
      is_final_submit: [],
      data_color: ['']
    })
  }

  applyVarietySearch(searchText: string) {
    const bspcArray = this.ngForm.get('bspc') as FormArray;
    if (!bspcArray) return;

    const lowerSearch = (searchText || '').toLowerCase().trim();

    // If search is empty → show all rows
    if (!lowerSearch) {
      this.filteredBspc = bspcArray.controls;
      return;
    }

    // Filter based only on Variety Name
    this.filteredBspc = bspcArray.controls.filter((ctrl: AbstractControl) => {
      const varietyName = (ctrl.get('variety_name')?.value || '').toLowerCase();
      return varietyName.includes(lowerSearch);
    });
  }

  //new code acc. to vidushi api
  getCropDetailsById(id: number) {
    this.isLoading = true;

    const route = `get-crop-details?id=${id}`;

    this.srpService.getRequestCreatorNew(route).subscribe({
      next: (res: any) => {

        const item = res?.EncryptedResponse?.data;

        if (!item) {
          this.crop_wise_json = null;
          return;
        }
        this.yearRangeFoundation = (item.year - 1) + '-' + ((item.year - 2000))
        this.yearRangeBreeder = (item.year - 2) + '-' + ((item.year - 2000) - 1)
        this.yearRangeCertified = (item.year) + '-' + ((item.year - 2000) + 1)

        // 🟢 Pick first valid field
        const totalRequired =
          Number(item.total_required) > 0
            ? Number(item.total_required)
            : Number(item.total_required_seed) > 0
              ? Number(item.total_required_seed)
              : Number(item.required_qty_of_certified_seeds) > 0
                ? Number(item.required_qty_of_certified_seeds)
                : 0;

        // 🟢 Assign object (NOT array)
        this.crop_wise_json = {
          year: item.year,
          season: item.season,
          crop_name: item['m_crop.crop_name'] || item.crop_name || '',
          total_area: Number(item.total_area) || 0,
          total_required: totalRequired,
          rem_req_seeds: totalRequired - this.finalTotal
        };

        this.calculateTotalSeedRequired();

        // 🔥 Ensure Old Entered Grid Values Recalculate Remaining Seeds
        setTimeout(() => {
          this.calculateTotalSeedRequired();
        }, 50);

        console.log('Final crop_wise_json:', this.crop_wise_json);
        this.isLoading = false;
      },

      error: (err) => {
        console.error('API error:', err);
        this.crop_wise_json = null;
        this.isLoading = false;
      }
    });
  }


  formatDate(dateStr: string): string {
    if (!dateStr) return '--';
    const date = new Date(dateStr);
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
  getVarietyDetails(id, type) {
    let apiRoute = 'get-srp-variety-details';
    id = Number(id);

    this.srpService
      .getRequestCreatorNew(
        `${apiRoute}?srp_crop_wise_id=${id}&type=${type}`
      )
      .subscribe({
        next: (res: any) => {
          let raw = res?.EncryptedResponse?.data || [];

          let dataArr = raw.map(v => {
            const saved = v.seed_rolling_plan_variety_wises?.[0] || {};

            return {
              id: saved.id || null,
              crop_code: v.crop_code,
              variety_code: v.variety_code,
              variety_name: v.variety_name,
              notification_year: [v.notification_year ?? '-'],
              required_qty_of_certified_seeds:
                saved.required_qty_of_certified_seeds ?? 0,

              foundation_seed: saved.foundation_seed || 0,
              breeder_seed: saved.breeder_seed || 0,

              is_active: saved.is_active ?? false,
              is_final_submit: saved.is_final_submit === true,
              srp_crop_wise_id: saved.srp_crop_wise_id || null,
              is_draft: saved?.is_draft ?? null,
              data_color: v.data_color,
            };
          });

          const bspcArray = this.ngForm.get('bspc') as FormArray;
          bspcArray.clear();

          if (!dataArr.length) {
            this.filteredBspc = [];
            return;
          }

          // ⭐ CHECK FINAL SUBMIT FROM API
          const isFinal = dataArr.some(x => x.is_final_submit === true);

          // ⭐ SET BUTTON HIDE FROM API
          // this.isFinalSubmitButtonHide = isFinal;

          if (isFinal) {
            // API rule → show only active rows
            dataArr = dataArr.filter(x => x.is_active === true);
          }

          dataArr.forEach(item => {
            const group = this.fb.group({
              id: [item.id],
              crop_code: [item.crop_code],
              variety_code: [item.variety_code],
              variety_name: [item.variety_name],
              notification_year: [item.notification_year],

              Req_Qty_of_breeder_seed: [
                item.required_qty_of_certified_seeds,
              ],

              foundation_seed: [0],
              breeder_seed: [0],

              is_active: [item.is_active],
              srp_crop_wise_id: [item.srp_crop_wise_id],
              is_final_submit: [item.is_final_submit],
              is_draft: [item.is_draft],
              data_color: [item.data_color]
            });

            // Auto calc
            const qty = group.get('Req_Qty_of_breeder_seed')?.value || 0;
            if (qty) {
              const foundation = qty / this.smr1;
              const breeder = foundation / this.smr2;

              group.get('foundation_seed')?.setValue(+foundation.toFixed(2), { emitEvent: false });
              group.get('breeder_seed')?.setValue(+breeder.toFixed(2), { emitEvent: false });
            }

            group.get('Req_Qty_of_breeder_seed')?.valueChanges.subscribe(qty => {
              qty = Number(qty || 0);
              const f = qty / this.smr1;
              const b = f / this.smr2;
              group.get('foundation_seed')?.setValue(+f.toFixed(2), { emitEvent: false });
              group.get('breeder_seed')?.setValue(+b.toFixed(2), { emitEvent: false });
            });

            // ⭐ FULL LOCK WHEN FINAL SUBMITTED
            if (isFinal) {
              group.disable({ emitEvent: false }); // disable entire row
              group.get('is_active')?.disable({ emitEvent: false }); // disable toggle also
            }

            bspcArray.push(group);
          });

          this.filteredBspc = bspcArray.controls;
        },

        error: err => console.error('Error fetching variety details:', err),
      });
  }

  saveVariety(type: 'draft' | 'final') {

    //  this.remainingAfterFinal === 0
    // console.log('final submit', this.finalTotal)
    // console.log('toatl reguired', Number(this.crop_wise_json?.total_required));

    // const bspcArray1 = this.ngForm.get('bspc') as FormArray;
    // const totalBreederSeed = bspcArray1.controls.reduce((sum, ctrl) => {
    //   const value = Number(ctrl.get('Req_Qty_of_breeder_seed')?.value);
    //   return sum + (isNaN(value) ? 0 : value);
    // }, 0);

    // let totalValue = (totalBreederSeed || 0) + (this.finalTotal || 0)
    // if (totalValue > Number(this.crop_wise_json?.total_required)) {
    //   Swal.fire({
    //     icon: 'warning',
    //     title: 'Limit Exceeded',
    //     text: `You cannot enter more! Required Qty can't be greater than Total Seeds.`,
    //     confirmButtonText: 'OK'
    //   });
    //   return;
    // }
    const apiUrl = 'add-srp-variety';

    const bspcArray = this.ngForm.get('bspc') as FormArray;

    if (!bspcArray || bspcArray.length === 0) {
      Swal.fire('No Data', 'Please fill at least one row.', 'warning');
      return;
    }

    const formValues = bspcArray.value;

    const variety_wise = formValues
      .filter((row: any) => row.variety_code && row.Req_Qty_of_breeder_seed > 0 && row.is_active)
      .map((row: any) => {
        const foundation_seed = (row.Req_Qty_of_breeder_seed || 0) / this.smr1;
        const breeder_seed = foundation_seed / this.smr2;

        return {
          id: row.id,
          variety_code: row.variety_code,
          variety_name: row.variety_name,
          required_qty_of_certified_seeds: row.Req_Qty_of_breeder_seed,
          foundation_seed: parseFloat(foundation_seed.toFixed(2)),
          breeder_seed: parseFloat(breeder_seed.toFixed(2)),
          is_active: row.is_active,
          is_draft: type === 'draft'
        };
      });

    if (!variety_wise.length) {
      Swal.fire('Warning', 'No valid rows found.', 'warning');
      return;
    }

    const payload = {
      srp_crop_wise_id: this.srp_crop_wise_id,
      action: type,
      variety_wise
    };

    // ===========================
    // DRAFT FLOW — No Summary
    // ===========================
    if (type === 'draft') {
      Swal.fire({
        title: 'Data Add to List?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes',
      }).then((result) => {
        if (!result.isConfirmed) return;



        this.srpService.postRequestCreator(apiUrl, null, payload).subscribe({
          next: () => {
            Swal.fire('Data Add To List Successfully', '', 'success').then(() => {
              this.isFinalSubmit = false;
              this.getVarietyDetails(this.srp_crop_wise_id, 'draft');
              this.srpVarietyWiseFinal.clear();
              this.getCropDetailsById(this.srp_crop_wise_id)
              this.addToListData();
              this.ngForm.get('global_search')?.reset();

            });
          },
          error: () => Swal.fire('Server Error', '', 'error')
        });
      });

      return; // draft ends here
    }

    // ===========================
    // FINAL SUBMIT — SHOW SUMMARY TABLE
    // ===========================

    const summaryHtml = `
<div style="max-height: 300px; overflow-y: auto; border: 1px solid #ccc; border-radius: 6px; margin-top: 10px;">
<table style="width:100%; border-collapse: collapse; font-size:14px;">
<thead style="background:#f5f5f5; position: sticky; top: 0;">
<tr>
<th style="border:1px solid #ccc; padding:6px;">S/N</th>
<th style="border:1px solid #ccc; padding:6px;">Variety Name</th>
<th style="border:1px solid #ccc; padding:6px;">Required Qty of Certified Seeds (Qtls.)</th>
<th style="border:1px solid #ccc; padding:6px;">Foundation Seed (Qtls.)</th>
<th style="border:1px solid #ccc; padding:6px;">Breeder Seed (Qtls.)</th>
</tr>
</thead>
<tbody>
${variety_wise
        .filter(v => v.is_active === true)
        .map(
          (v, i) => `
<tr>
<td style="border:1px solid #ccc; padding:6px;">${i + 1}</td>
<td style="border:1px solid #ccc; padding:6px;">${v.variety_name || '-'}</td>
<td style="border:1px solid #ccc; padding:6px;">${v.required_qty_of_certified_seeds}</td>
<td style="border:1px solid #ccc; padding:6px;">${v.foundation_seed}</td>
<td style="border:1px solid #ccc; padding:6px;">${v.breeder_seed}</td>
</tr>`
        )
        .join('')}
</tbody>
</table>
</div>
`;

    Swal.fire({
      title: 'Confirm Final Submission',
      html: summaryHtml,
      width: 800,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#B64B1D',
      allowOutsideClick: false,
    }).then((gridResult) => {
      if (!gridResult.isConfirmed) return;

      // SECOND CONFIRMATION POPUP
      Swal.fire({
        title: 'Are you sure?',
        text: "Once submitted, you won't be able to edit this data!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Submit it!',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#E97E15',
      }).then((finalConfirm) => {
        if (!finalConfirm.isConfirmed) return;

        const payload = {
          action: "final",
          variety_wise: variety_wise,
          srp_crop_wise_id: this.srp_crop_wise_id
        };

        this.srpService.postRequestCreator(apiUrl, null, payload).subscribe({
          next: (data: any) => {
            if (
              data &&
              data.EncryptedResponse &&
              data.EncryptedResponse.status_code === 200
            ) {
              Swal.fire({
                title: '<p style="font-size:22px;">Data Submitted Successfully!</p>',
                icon: 'success',
                confirmButtonText: 'OK',
                confirmButtonColor: '#E97E15',
              }).then(() => {
                // this.isFinalSubmitButtonHide = true;
                this.ngForm.get('global_search')?.reset('');
                this.getVarietyDetails(this.srp_crop_wise_id, 'submit');
              });
            } else {
              Swal.fire({
                title: '<p style="font-size:22px;">Something went wrong!</p>',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#E97E15',
              });
            }
          },

          error: () => {
            Swal.fire({
              title: '<p style="font-size:22px;">Server Error! Please try again.</p>',
              icon: 'error',
              confirmButtonText: 'OK',
              confirmButtonColor: '#E97E15',
            });
          },
        });
      });
    });
  }
  // handleSeedInput(index:number){
  //     const bspcArray = this.ngForm.get('bspc') as FormArray;
  //     const control = bspcArray.at(index);
  // this.crop_wise_json?.rem_req_seeds 
  //  const isActive = control.get('is_active');

  // if(!this.crop_wise_json?.rem_req_seeds){
  //   Swal.fire({
  //         icon: 'warning',
  //         title: ' LimitExceeded',
  //         text: `You cannot enter more! Required Qty can't be greater than Total Seeds.`,
  //         confirmButtonText: 'OK'
  //       });


  // } 
  // }

  // handleSeedInput(index: number) {
  //   const bspcArray = this.ngForm.get('bspc') as FormArray;
  //   const control = bspcArray.at(index);

  //   // Calculate grid total WITHOUT this row included
  //   const {gridTotal}  = this.calculateTotalSeedRequired();
  //   console.log(gridTotal, "gridTotal")
  //   const totalRequired = Number(this.crop_wise_json.total_required) || 0;
  //   const currentValue = (Number(control.get('Req_Qty_of_breeder_seed')?.value) || 0)
  //   const isActive = control.get('is_active');


  //   // What grid total will become after this input
  //   const gridTotalAfterInput = gridTotal; 

  //   // FIX → Check EXCEED condition correctly
  //   if (gridTotalAfterInput > totalRequired) {
  //     console.log("Hello................")
  //     Swal.fire({
  //       icon: 'warning',
  //       title: 'Limit Exceeded',
  //       text: `You cannot enter more! Required Qty can't be greater than Total Seeds.`,
  //       confirmButtonText: 'OK'
  //     });

  //     // Reset only this field
  //     control.get('Req_Qty_of_breeder_seed')?.setValue(0, { emitEvent: false });
  //     control.get('foundation_seed')?.setValue(0, { emitEvent: false });
  //     control.get('breeder_seed')?.setValue(0, { emitEvent: false });

  //     // Recalculate after correction
  //     this.calculateTotalSeedRequired();

  //     return;
  //   }
  //   // AUTO CHECK / UNCHECK BASED ON QTY
  //   if (currentValue > 0) {
  //     isActive?.setValue(true, { emitEvent: false });
  //   } else {
  //     isActive?.setValue(false, { emitEvent: false });
  //   }
  //   // Normal flow → live update always
  //   this.calculateTotalSeedRequired();
  // }


  handleSeedInput(index: number) {

    const bspcArray = this.ngForm.get('bspc') as FormArray;
    const control = bspcArray.at(index);

    const currentValue =
      Number(control.get('Req_Qty_of_breeder_seed')?.value) || 0;

    control.get('is_active')?.setValue(currentValue > 0, {
      emitEvent: false
    });

    const result = this.calculateTotalSeedRequired();

    if (result.gridTotal + (this.finalTotal || 0) > result.totalRequired) {

      Swal.fire({
        icon: 'warning',
        title: 'Limit Exceeded',
        text: `Required Qty can't be greater than Total Required Seeds (${result.totalRequired}).`,
        confirmButtonText: 'OK'
      });

      control.get('Req_Qty_of_breeder_seed')?.setValue(0, {
        emitEvent: false
      });

      control.get('foundation_seed')?.setValue(0, {
        emitEvent: false
      });

      control.get('breeder_seed')?.setValue(0, {
        emitEvent: false
      });

      control.get('is_active')?.setValue(false, {
        emitEvent: false
      });

      this.calculateTotalSeedRequired();
      return;
    }
  }
  onQtyInput(index: number) {
    const row = this.bspc.at(index);

    const reqQty = +row.get('required_qty_of_certified_seeds')?.value;

    if (reqQty >= 0) {
      const foundation = reqQty / this.smr1;
      const breeder = foundation / this.smr2;

      row.patchValue({
        foundation_seed: foundation,
        breeder_seed: breeder
      });
    }
  }

  saveDraft() {
    this.prepareAndSubmit('draft');
  }

  // ----------------------------------------------
  // FINAL SUBMIT
  // ----------------------------------------------
  finalSubmit() {
    this.prepareAndSubmit('final');
  }

  // ----------------------------------------------
  // BUILD PAYLOAD + API CALL
  // ----------------------------------------------
  prepareAndSubmit(actionType: string) {
    const apiUrl = 'add-srp-variety';

    const payload = {
      srp_crop_wise_id: this.ngForm.get('srp_crop_wise_id')?.value,
      action: actionType,
      variety_wise: this.bspc.value
    };

    console.log("API Payload:", payload);

    this.srpService.postRequestCreator(apiUrl, '', payload).subscribe({
      next: res => {
        alert(`Data ${actionType} saved successfully!`);
        console.log(res);
      },
      error: err => {
        alert("Submission failed!");
        console.error(err);
      }
    });
  }

  goBack() {
    const year = localStorage.getItem('year');
    const season = localStorage.getItem('season');

    // Agar dono values exist karte hain tabhi navigate karein
    if (year && season) {
      this.router.navigate(
        ['/seed-rolling-planing-crop-wise'],
        { queryParams: { isLocked: true } }
      );
      console.log(this.router.navigate(['/seed-rolling-planing-crop-wise/true']))
    } else {
      // Kuch nahi karna agar year ya season missing hai
      console.warn('Year or Season not found in localStorage');
    }
  }


  calculateTotalSeedRequired() {

    const bspcArray = this.ngForm.get('bspc') as FormArray;

    if (!bspcArray || !this.crop_wise_json) {
      return {
        gridTotal: 0,
        remaining: 0,
        totalRequired: 0
      };
    }

    let gridTotal = 0;

    bspcArray.controls.forEach((ctrl: AbstractControl) => {

      const isActive = ctrl.get('is_active')?.value;
      const qty =
        Number(ctrl.get('Req_Qty_of_breeder_seed')?.value) || 0;

      if (isActive && qty > 0) {
        gridTotal += qty;
      }

    });

    const totalRequired =
      Number(this.crop_wise_json.total_required) || 0;

    const finalTotal =
      Number(this.finalTotal) || 0;

    const remaining =
      Math.max(totalRequired - gridTotal - finalTotal, 0);

    this.crop_wise_json = {
      ...this.crop_wise_json,
      rem_req_seeds: remaining
    };

    return {
      gridTotal,
      remaining,
      totalRequired
    };
  }

  async triggerAutoSearch() {
    clearTimeout(this.autoSearchTimeout);
    this.autoSearchTimeout = setTimeout(() => {
      this.applyFilter(this.ngForm.get('global_search').value)
    }, 400); // delay 0.4 sec
  }

  applyFilter(searchText: string) {
    const bspcArray = this.ngForm.get('bspc') as FormArray;
    if (!bspcArray) return;

    const allRows = bspcArray.controls;

    // If empty search → show all rows
    if (!searchText || !searchText.toString().trim()) {
      this.filteredBspc = allRows;
      this.addToListData();
      return;
    }
    console.log(this.filteredBspc, "this.filtered")
    const lower = searchText.toString().trim().toLowerCase();

    this.filteredBspc = allRows.filter(ctrl => {
      const variety = (ctrl.get('variety_name')?.value || '')
        .toString()
        .toLowerCase();

      const notificationYear = (ctrl.get('notification_year')?.value || '')
        .toString()
        .toLowerCase();

      const reqQty = (ctrl.get('Req_Qty_of_breeder_seed')?.value || '')
        .toString()
        .toLowerCase();

      const foundationSeed = (ctrl.get('foundation_seed')?.value || '')
        .toString()
        .toLowerCase();

      const breederSeed = (ctrl.get('breeder_seed')?.value || '')
        .toString()
        .toLowerCase();

      // 🟢 Search ANY of these fields
      return (
        variety.includes(lower) ||
        notificationYear.includes(lower) ||
        reqQty.includes(lower) ||
        foundationSeed.includes(lower) ||
        breederSeed.includes(lower)
      );
    });

    this.srpVarietyWiseFinal.controls = this.srpVarietyWiseFinal.controls.filter(ctrl => {
      const values = [
        ctrl.get('variety_name')?.value,
        ctrl.get('variety_code')?.value,
        ctrl.get('required_qty_of_certified_seeds')?.value,
        ctrl.get('foundation_seed')?.value,
        ctrl.get('breeder_seed')?.value,
        ctrl.get('notification_year')?.value
      ];
      // console.log(values.some(v =>
      //   String(v || '').toLowerCase().includes(searchText)
      // ), "value.................................")
      return values.some(v =>
        String(v || '').toLowerCase().includes(searchText)
      );
    });
  }

  viewVarietyDetail(data: FormGroup) {
    console.log('data =====', data);
    const varietyCode = data
    // data.get('variety_code')?.value ||
    // data.get('variety_id')?.value ||
    // data.get('code')?.value;

    console.log('varietyCode=======', varietyCode);
    if (!varietyCode) {
      Swal.fire("Variety code missing in row");
      return;
    }
    // const cropCode =
    //   data.get('crop_code')?.value ||
    //   data.get('code')?.value ||
    //   null;

    const payload = { search: { variety_code: varietyCode } };

    this.service.postRequestCreator('get-all-variety-details', null, payload)
      .subscribe((res: any) => {

        if (!res?.EncryptedResponse) {
          Swal.fire("Something went wrong!");
          return;
        }

        if (res.EncryptedResponse.status_code !== 200) {
          Swal.fire(res.EncryptedResponse.message);
          return;
        }

        // ✔ API gives data directly
        const dataRes = res.EncryptedResponse.data;
        // dataRes.crop_code = dataRes.crop_code || cropCode || '--';
        dataRes.crop_name_hindi = dataRes.crop_name_hindi || '--';
        const states = dataRes?.states_for_cultivation?.length
          ? dataRes.states_for_cultivation.map((s: any) => s.state_name || s).join(', ')
          : 'NA';

        const yieldRange = dataRes?.yieldRange || '--';

        let categoriesHtml = '--';
        if (dataRes?.categories && Array.isArray(dataRes.categories) && dataRes.categories.length > 0) {
          const categoryBadges = dataRes.categories.map((cat: any) => {
            let badgeClass = 'gray';

            const categoryName = cat.categories?.toLowerCase() || '';
            if (categoryName.includes('climate')) {
              badgeClass = 'blue';
            } else if (categoryName.includes('high-yield') || categoryName.includes('high yielding')) {
              badgeClass = 'green';
            } else if (categoryName.includes('biotic')) {
              badgeClass = 'yellow';
            } else if (categoryName.includes('abiotic')) {
              badgeClass = 'red';
            } else if (categoryName.includes('quality')) {
              badgeClass = 'purple';
            }

            return `<span class="badge ${badgeClass}">${cat.category || '--'}</span>`;
          });

          categoriesHtml = categoryBadges.join(' ');
        }

        let climateResilience = 'NA';
        if (dataRes?.climate_resilience) {
          if (Array.isArray(dataRes.climate_resilience)) {
            climateResilience = dataRes.climate_resilience.map((c: any) => c.name || c).join(', ');
          } else {
            climateResilience = dataRes.climate_resilience;
          }
        }
        let giTaggedDisplay = 'No';
        if (dataRes.gi_tagged) {
          if (dataRes.gi_tagged > 0) {
            giTaggedDisplay = 'Yes';
          } else if (dataRes.gi_tagged <= 0) {
            giTaggedDisplay = 'No';
          } else {
            giTaggedDisplay = 'N/A';
          }
        }

        let ipProtectedDisplay = 'No';
        if (dataRes.ip_protected) {
          if (dataRes.ip_protected > 0) {
            ipProtectedDisplay = 'Yes';
          } else if (dataRes.ip_protected <= 0) {
            ipProtectedDisplay = 'No';
          } else {
            ipProtectedDisplay = 'N/A';
          }
        }
        let isCheckState =
          dataRes?.released_by_code === 1
            ? 'State'
            :
            'Central';

        dataRes.botanic_name = dataRes.botanic_name || 'NA';
        dataRes.crop_name_hindi = dataRes.crop_name_hindi || 'NA';
        dataRes.agro_ecological_regions = dataRes.agro_ecological_regions || 'NA';
        dataRes.is_notified = dataRes.is_notified == 1 ? 'Notified' : 'Non-Notified';
        dataRes.notification_number = dataRes.notification_number || 'NA';
        dataRes.meeting_number = dataRes.meeting_number || 'NA';
        dataRes.developed_by = dataRes.developed_by || 'NA';
        dataRes.year_of_release = dataRes.year_of_release || 'NA';
        dataRes.year_of_release = dataRes.year_of_release || 'NA';
        dataRes.select_type = dataRes.select_type || 'NA';

        dataRes.year_of_introduction = dataRes.year_of_introduction || 'NA';
        dataRes.state_name = dataRes.state_name || 'NA';
        dataRes.maturity_type1 = dataRes.maturity_range || 'NA';


        let diseases = '--';
        const diseasesData = dataRes?.disease_resistant_formatted || dataRes?.disease_resistant_raw;
        if (diseasesData) {
          if (Array.isArray(diseasesData)) {
            diseases = diseasesData.map((d: any) => d.name || d).join(', ');
          } else {
            diseases = diseasesData;
          }
        }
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
  <strong style="color: #E97E15; font-size: 14px; margin-right: 757px">Basic Details</strong>
</div>

<!-- ================= ROW 1 ================= -->
<div class="row">
  <div class="col-3 field">
    <label>Crop Group/Crop Category</label>
    <div class="value bold-black">${this.safeHtml(dataRes?.group_name) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Crop Name/Crop Name (Hindi)</label>
    <div class="value bold-black">${this.safeHtml(dataRes?.crop_name) || 'NA'}/${this.safeHtml(dataRes.crop_name_hindi) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Crop Code</label>
    <div class="value bold-black">${this.safeHtml(dataRes?.crop_code) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Botanical / Scientific Name</label>
    <div class="value bold-black">${this.safeHtml(dataRes.botanic_name) || 'NA'}</div>
  </div> 
</div>

<!-- ================= ROW 2 ================= -->
<div class="row">
  <div class="col-3 field">
    <label>Variety Name</label>
    <div class="value bold-black">${this.safeHtml(dataRes?.variety_name) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Variety Code</label>
    <div class="value bold-black">${this.safeHtml(dataRes?.variety_code) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Year of Release</label>
    <div class="value bold-black">${this.getYearFromDate(dataRes?.notification_date) || 'NA'}</div>
  </div>  
</div>

<!-- ================= RED DIVIDER LINE ================= -->
<div class="red-divider" style="height: 2px; background-color:#E97E15; margin: 15px 0; width: 100%;"></div>

<!-- ================= PART 2: Additional Details ================= -->
<div class="section-title" style="background-color: #f8f9fa; padding: 8px 12px; margin-bottom: 10px; border-left: 4px solid #E97E15;">
  <strong style="color: #E97E15; font-size: 14px;margin-right: 757px">Characteristics</strong>
</div>

<!-- ================= ROW 3 ================= -->
<div class="row">
   
   
  <div class="col-3 field">
    <label>Age Category</label>
    <div class="value">
      ${this.getAgeBadge(dataRes?.notification_date) || 'NA'}
    </div>
  </div> 
  <div class="col-3 field">
    <label>Notified / Non-Notified</label>
    <div class="value bold-black">${dataRes.is_notified || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Notification Date</label>
    <div class="value bold-black">${this.formatDate(dataRes?.notification_date) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Notification Number</label>
    <div class="value bold-black">${this.safeHtml(dataRes.notification_number) || 'NA'}</div>
  </div> 
   
</div>

<!-- ================= ROW 4 ================= -->
<div class="row">
   <div class="col-3 field">
    <label>Meeting Number</label>
    <div class="value bold-black">${dataRes.meeting_number || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Year of Introduction</label>
    <div class="value bold-black">${this.safeHtml(dataRes.year_of_introduction) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Select Type</label>
    <div class="value">${dataRes.select_type ? `<span class="badge green bold-black">${dataRes.select_type || 'NA'}</span>` : '--'}</div>
  </div>
  <div class="col-3 field">
    <label>Developed By</label>
    <div class="value">
      ${dataRes.developed_by ? `<span class="badge red bold-black">${this.safeHtml(dataRes.developed_by) || 'NA'}</span>` : '--'}
    </div>
  </div> 
   

   
</div>

<!-- ================= ROW 5 ================= -->
<div class="row">
   
    <div class="col-3 field">
    <label>Released by</label>
    <div class="value bold-black">${isCheckState || 'NA'}</div>
  </div> 
  <div class="col-3 field">
    <label>State of Release</label>
    <div class="value">
      ${dataRes.state_name ? `<span class="badge purple bold-black">${this.safeHtml(dataRes.state_name) || 'NA'}</span>` : 'NA'}
    </div>
  </div>
  <div class="col-3 field">
    <label>Recommended State(s) for Cultivation</label>
    <div class="value bold-black">${this.safeHtml(states) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Agro-Ecological Regions</label>
    <div class="value bold-black">${this.safeHtml(dataRes.agro_ecological_regions) || 'NA'}</div>
  </div> 
   
</div>

<!-- ================= ROW 6 ================= -->
<div class="row">
<div class="col-3 field">
    <label>Category</label>
    <div class="value">${categoriesHtml || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Climate Resilience</label>
    <div class="value bold-black">${this.safeHtml(climateResilience) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Yield Range (Qt/Ha)</label>
    <div class="value bold-black">${yieldRange || 'NA'}</div>
  </div>
   <div class="col-3 field">
    <label>Type of Maturity (in Days)</label>
    <div class="value bold-black">

    (${dataRes.maturity_type1})</div>
  </div> 
   
   
   
</div>

<!-- ================= ROW 7 ================= -->
<div class="row">  
<div class="col-3 field">
    <label>Reaction/Tolerance to Major Insect Pests</label>
    <div class="value bold-black">${this.safeHtml(dataRes.reaction_insect_pests) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>Reaction/Resistance to Major Diseases</label>
    <div class="value bold-black">${this.safeHtml(dataRes.reaction_major_diseases) || 'NA'}</div>
  </div>
  <div class="col-3 field">
    <label>GI Tagged</label>
    <div class="value">
      ${giTaggedDisplay === 'Yes'
              ? '<span class="badge blue bold-black">Yes</span>'
              : giTaggedDisplay === 'No'
                ? '<span class="badge gray bold-black">No</span>'
                : '<span class="badge gray bold-black">N/A</span>'}
    </div>
  </div>
  <div class="col-3 field">
    <label>IP Protected</label>
    <div class="value">
      ${ipProtectedDisplay === 'Yes'
              ? '<span class="badge blue bold-black">Yes</span>'
              : ipProtectedDisplay === 'No'
                ? '<span class="badge gray bold-black">No</span>'
                : '<span class="badge gray bold-black">N/A</span>'}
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

      });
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
  getAgeBadge(notificationDate: string): string {
    const age = this.getVarietyAge(notificationDate);

    if (age < 5) {
      return '<span class="badge green">Less than 5 years</span>';
    } else if (age >= 5 && age <= 10) {
      return '<span class="badge yellow">5-10 years</span>';
    } else {
      return '<span class="badge gray">More than 10 years</span>';
    }
  }

  safeHtml(text: string): string {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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
  //  addSrpData() {
  //     this.srpVarietyWiseFinal.push(this.srpCropWiseFinalArray());
  //   }

  async addToListData() {
    try {
      let route = "add-to-list-variety-data";
      let param = {
        "search": {
          "srp_crop_wise_id": this.srp_crop_wise_id,
        }
      }

      this.srpService.postRequestCreator(route, null, param).subscribe(res => {
        let addToListData = [];
        this.srpVarietyWiseFinal.clear(); // important
        if (res.EncryptedResponse.status_code === 200) {
          addToListData = res.EncryptedResponse.data
          this.srpVarietyWiseFinal.clear(); // important
          let totalRemaoning = 0;
          this.isFinalSubmitButtonHide = addToListData.some(item => !item.is_final_submit);

          addToListData.forEach(item => {

            totalRemaoning += item.required_qty_of_certified_seeds
            this.srpVarietyWiseFinal.push(
              this.fb.group({
                variety_name: [item.variety_name || 'NA'],
                variety_code: [item.variety_code || 'NA'],
                notification_year: [item.notification_year || 'NA'],
                required_qty_of_certified_seeds: [item.required_qty_of_certified_seeds || 'NA'],
                foundation_seed: [item.foundation_seed || 0],
                breeder_seed: [item.breeder_seed || 0],
                id: [item.id || 'NA'],
                srp_crop_wise_id: [item.srp_crop_wise_id || 'NA'],
                is_final_submit: [item.is_final_submit],
                data_color: [item.data_color]

              })
            );
          });
          this.finalTotal = totalRemaoning;

        } else {
          if (!res.EncryptedResponse.data.length) {
            this.finalTotal = 0
          }
        }
      })
      // console.log("hiiii", this.ngForm.controls["srpCropWiseFinal"]["controls"]);
    } catch (error) {
      // console.log(error);
    }
  }
  removeData(id) {
    let route = "add-to-list-variety-data-remove";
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
        Swal.fire({
          title: "Deleted!",
          text: "Your file has been deleted.",
          icon: "success"
        });
        this.srpService.getRequestCreatorNew(route + '?' + 'id' + '=' + id).subscribe((res: ApiResponse) => {
          if (res.EncryptedResponse.status_code == 200) {
            this.addToListData();
            this.getCropDetailsById(this.srp_crop_wise_id)
            this.srpVarietyWiseFinal.clear();
            this.getVarietyDetails(this.srp_crop_wise_id, 'draft');
          }
        })
      }
      //  this.getPageData()

    });
  }

  finalizeDataSubmit() {

    if (this.crop_wise_json.rem_req_seeds === 0) {
      Swal.fire({
        title: "Do you want to save the changes?",
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Save",
        denyButtonText: `Don't save`
      }).then((result) => {
        if (result.isConfirmed) {
          Swal.fire("Saved!", "", "success");
          let route = "submit-for-filling-variety-data-forword";
          const ids = this.srpVarietyWiseFinal.controls
            .filter(fg => fg.get('id')?.value)
            .map(fg => fg.get('id')?.value);

          if (!ids.length) return;

          const finalData = {
            ids // [1,2,3,4]  
          };
          this.srpService.postRequestCreator(route, null, finalData)
            .subscribe({
              next: () => {
                this.srpVarietyWiseFinal.controls.forEach(fg => {
                  fg.patchValue({
                    is_final_submit: true,
                    is_draft: true
                  });
                  // fg.disable();
                  this.srpVarietyWiseFinal.clear();
                  this.addToListData();
                  this.getVarietyDetails(this.srp_crop_wise_id, 'draft');
                });
              }
            });
        } else if (result.isDenied) {
          Swal.fire("Changes are not saved", "", "info");
        }
      });
    }
    else {
      Swal.fire({
        title: "Please allocate the remaining quantity of the required seeds",
        confirmButtonText: "OK",

      })
    }
  }

  get remainingAfterFinal(): number {
    const total = Number(this.crop_wise_json?.total_required) || 0;
    const used = Number(this.finalTotal) || 0;
    // console.log('this.hideRemaining======',this.hideRemaining)
    return total - used;
  }

  get hideRemaining(): boolean {
    return this.remainingAfterFinal === 0;
  }

  getBreederSeed(i: number): number | null {
    return this.ngForm
      .get('srpVarietyWiseFinal')
      ?.get(i.toString())
      ?.get('breeder_seed')
      ?.value ?? null;
  }

  getfoundationSeed(i: number): number | null {
    return this.ngForm
      .get('srpVarietyWiseFinal')
      ?.get(i.toString())
      ?.get('foundation_seed')
      ?.value ?? null;
  }
  checkDecimal(e) {
    checkDecimalValue(e)
  }
}


