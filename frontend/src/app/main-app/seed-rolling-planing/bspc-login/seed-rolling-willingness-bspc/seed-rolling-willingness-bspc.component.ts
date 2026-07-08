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
  selector: 'app-seed-rolling-willingness-bspc',
  templateUrl: './seed-rolling-willingness-bspc.component.html',
  styleUrls: ['./seed-rolling-willingness-bspc.component.css']
})
export class SeedRollingWillingnessBspcComponent implements OnInit {
  [x: string]: any;

  fileName = 'breeder-bsp-profarma-one.xlsx';

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm!: FormGroup;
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
  constructor(private service: SeedServiceService, private _masterService: MasterService, private breeder: BreederService,
     private fb: FormBuilder, private route: Router, 
    private cdRef: ChangeDetectorRef, private _productionCenter: ProductioncenterService, private master: MasterService, 
    private srpService: SeedRollingPlanningService) {

  }

  createForm() {
    this.ngForm = this.fb.group({
      id: [''],
      year: ['',Validators.required],
      season: ['',Validators.required],
      crop_code: ['',Validators.required],
      global_search: [''],
      bspc: this.fb.array([]),
      newVarieties: this.fb.array([this.createNewVarietyRow()])
    });

    this.ngForm.controls['season'].disable();
    this.ngForm.controls['year'].enable();
    this.ngForm.controls['crop_code'].disable();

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
    this.ngForm.patchValue({
      global_search: '',

    })

  }

  addNewVariety(i) {
    this.newVarieties.push(this.createNewVarietyRow());
  }

  removeNewVariety(i) {
    const id = this.newVarieties.at(i.toString()).value.id;
    this.newVarieties.removeAt(i.toString());

    const apiUrl = `bspc-srp-willingness-variety?id=${id}`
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
          this.varietyData = [];
        }
      },
      error: (err) => {
        console.error('Error fetching seasons:', err);
      },
    });;
  }

  get bspc(): FormArray {
    return this.ngForm.get('bspc') as FormArray;
  }
  get newVarieties(): FormArray {
    return this.ngForm.get('newVarieties') as FormArray;
  }
  getInnerBspc(i: number): FormArray {
    return this.ngForm.get('bspc')?.get(i.toString())?.get('replaceVariety') as FormArray;
  }

  loadYear() {
    const apiUrl = 'bspc-year-willingness'
    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (res: any) => {
        if(res && res.status && res.status === true){
          this.inventoryYearData = res.data;
        }else{
          this.inventoryYearData = [];
        }
      },
      error: (err) => {
        console.error('Error fetching years:', err);
      },
    });
  } 
  loadSeason() {
    let year = Number(this.ngForm.controls['year']?.value)
    const apiUrl = 'bspc-willingness-season-by-year'
    this.srpService.postRequestCreator(apiUrl, null, {year:year}).subscribe({
      next: (res: any) => {
        if(res && res.status && res.status === true){
          this.inventorySeasonData = res.data;
        }else{
          this.inventorySeasonData = [];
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
    const apiUrl ='bspc-willingness-crop-by-season-year'
    this.srpService.postRequestCreator(apiUrl, null, {
      year:year,
      season:season
    }).subscribe({
      next: (res: any) => {
        if(res && res.status && res.status === true){
          this.inventoryCropData = res.data;
        }else{
          this.inventoryCropData = [];
        }

      },
      error: (err) => {
        console.error('❌ Error fetching years:', err);
      },
    });
  }

  addReplaceVarieties(albumIndex: number) {
    const albums = this.ngForm.get('bspc') as FormArray;

    const songs = albums.at(albumIndex).get('replaceVariety') as FormArray;
    songs.push(this.createInnerRow());
    // this.toggleCropSection(albumIndex)
  }

  toggleCropSection(index: number) {
    const pos = this.openCropIndexes.indexOf(index);
    if (pos === -1) {
      this.openCropIndexes.push(index);
    } else {
      this.openCropIndexes.splice(pos, 1);
    }
  }


  createReplaceVaritey(item:any){
    return this.fb.group({
      id:item.id,
      variety_code:item.m_crop_variety.variety_c,
      variety_name:item.m_crop_variety.variety_n,
      replace_tentative_qty:item?.quantity?item?.quantity:''
    })
  }

  createBspcRow(data?: any): FormGroup {
    return this.fb.group({
      id:[data.id],
      variety_name: [data?.variety_name || ''],
      variety_code: [data?.variety_code || ''],
      total_seed_required: [data?.breeder_seed || 0],
      tentative_quantity: [data?.breeder_quantity || 0],
      status_toggle: [data?.willingness],
      season: [data?.season || ''],
      crop_code: [data?.crop_code || ''],
      year: [data?.year || ''],
      replaceVariety: this.fb.array(
        data?.replace_data?.length
          ? data?.replace_data?.map((item: any) =>
              this.createReplaceVaritey(item)
            )
          : []
      )
    });
}
  
  get newVarietiesArray(): FormArray {
  return this.ngForm.get('newVarieties') as FormArray;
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

  const searchKeyword = String(
    this.ngForm.get('global_search')?.value || ''
  ).trim().toLowerCase();

  this.ngForm.get('variety_code')?.setValue('');
  this.isCrop = true;

  this.getVarietyData(year, season, crop_code);

  const apiUrl = 'bspc-willingness-get-variety-details';

  this.srpService.postRequestCreator(apiUrl, null, {
    year: year,
    season: season,
    crop_code: crop_code
  }).subscribe({
    next: (res: any) => {

      this.bspc.clear();
      this.newVarietiesArray.clear();

      if (res.status) {
        this.isFinalSubmitButtonHide=res.data.every((item:any)=>item.is_final_submit==true && item.is_draft==true);
      
        this.is_daft=this.isFinalSubmitButtonHide;
        let normalVarieties = res.data.filter(
          (item: any) => item.is_additional == false
        );
        if (searchKeyword) {
          normalVarieties = normalVarieties.filter((item: any) => {

            const keyword = searchKeyword;

            const mainMatch =
              String(item?.variety_name || '')
                .toLowerCase()
                .includes(keyword) ||

              String(item?.willingness || '')
                .toLowerCase()
                .includes(keyword) ||

              String(item?.breeder_seed || '')
                .toLowerCase()
                .includes(keyword);

            const replaceMatch = Array.isArray(item?.replace_data) &&
              item.replace_data.some((rep: any) =>
                String(rep?.m_crop_variety?.variety_n || '')
                  .toLowerCase()
                  .includes(keyword) ||

                String(rep?.replace_variety_code || '')
                  .toLowerCase()
                  .includes(keyword) ||

                String(rep?.quantity || '')
                  .toLowerCase()
                  .includes(keyword)
              );

            return mainMatch || replaceMatch;
          });
        }

        this.inventoryVarietyData = [...normalVarieties];
        this.inventoryVarietyData.forEach((item: any) => {
          this.bspc.push(this.createBspcRow(item));
        });

    
        const additionalVarieties = res.data.filter(
          (item: any) => item.is_additional === true
        );
        if (additionalVarieties.length) {
          additionalVarieties.forEach((item: any) => {
            this.newVarietiesArray.push(
              this.fb.group({
                id: [item.id],
                variety_code: [item.variety_code ?? ''],
                variety_name: [item.variety_name ?? ''],
                new_tentative_quantity: [item.breeder_quantity ?? 0],
                additional_note: [item.remarks ?? '']
              })
            );
          });
        }else{
          this.newVarietiesArray.push(
            this.fb.group({
              id: [''],
              variety_code: [''],
              variety_name: [''],
              new_tentative_quantity: [''],
              additional_note: ['']
            })
          );
        }

      } else {
        this.inventoryVarietyData = [];
      }
    },

    error: (err) => {
      console.error("❌ API Error:", err);
    }
  });
}
 
  getVarietyData(year:string,season:string,crop_code: string) {
    const apiUrl = 'bspc-willingness-get-variety-details-by-crop-code';
    this.srpService.postRequestCreator(apiUrl,null,{
      year:year,
      season:season,
      crop_code:crop_code,

    })
      .subscribe({
        next: (res: any) => {
          if(res?.EncryptedResponse?.data){
            this.varietyData = res.EncryptedResponse.data;
          }else{
            this.varietyData = [];
          }
          // if (
          //   data &&
          //   data.EncryptedResponse &&
          //   data.EncryptedResponse.data &&
          //   data.EncryptedResponse.status_code === 200
          // ) {
          //   this.varietyData = data.EncryptedResponse.data;



          // } else {
          //   console.warn('⚠️ No valid data received in EncryptedResponse');
          //   this.varietyData = [];
          // }
        },
        error: (err) => {
          console.error('❌ Error fetching seasons:', err);
        },
      });

  }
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

  indentorBreederSeedData(varietyCode: any, index: number) {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop_code = this.ngForm.controls['crop_code'].value;

    const apiUrl = `bspc-srp-variety-wise-indentor-list?year=${year}&season=${season}&crop_code=${crop_code}&variety_code=${varietyCode}`;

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


  checkTentativeValue(i: number) {
    const controlGroup = this.ngForm.controls['bspc']['controls'][i];
    const totalSeedRequired = controlGroup.controls['total_seed_required'].value;
    console.log(totalSeedRequired, "totalSeedRequired");
    const tentativeControl = controlGroup.controls['tentative_quantity'];
    console.log(tentativeControl.value, "tentativeControl")
    // if (tentativeControl.value > totalSeedRequired) {
    //   // Reset tentative to 0
    //   Swal.fire({
    //     icon: 'warning',
    //     title: 'Oops!',
    //     text: 'Tentative quantity cannot exceed the target quantity!',
    //     confirmButtonText: 'OK'
    //   });
    //   tentativeControl.setValue(0, { emitEvent: false });
    // }
  }


  is_daft:Boolean=false;
  saveAsDraft() {
    const apiUrl = "bspc-willingness-srp-add-willingness";
    const formValues = this.ngForm.value;
    // console.log(formValues.bspc,"783843")
    const existingData = formValues.bspc.map((row: any) => {
      const replaceArray = row.replaceVariety  
      const replaceData = replaceArray
        .filter((r: any) => r.variety_code)
        .map((r: any) => ({
          replace_variety_code: r.variety_code,
          quantity: Number(r.replace_tentative_qty)
        }));

      return {
        variety_code: row.variety_code,
        willingness: row.status_toggle,
        quantity: Number(row.tentative_quantity ?? 0),
        is_additional: false,
        remarks: null,
        replace_varieties: replaceData.length > 0 ? replaceData : null
      };
    });

    const newVarietyData = (formValues.newVarieties || [])
      .filter((row: any) => row.variety_code)
      .map((row: any) => ({
        variety_code: row.variety_code,
        willingness: true,
        quantity: Number(row.new_tentative_quantity ?? 0),
        is_additional: true,
        remarks: row.additional_note || null,
      }));

    const willingnessData = [...existingData, ...newVarietyData];

    const payload = {
      action: "draft",
      year: Number(formValues.year),
      season: formValues.season,
      crop_code: formValues.crop_code,
      willingnessData
    };

    console.log("Payload Sent:", payload);
    this.srpService.postRequestCreator(apiUrl, null, payload).subscribe({
      next: (data: any) => {
        console.log("API Response:", data);
        if (data?.EncryptedResponse?.status_code === 200) {
  

          Swal.fire({
            title: '<p style="font-size:25px;">Data saved as Draft successfully.</p>',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#B64B1D',
          }).then(() => {
            this.getPageData()
            this.is_daft=true;
          });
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

  // openReplaceSwal(list: any[]) {

  //   Swal.fire({
  //     title: '<span style="color:Black;">Replacement Varieties</span>',
  //     width: 700,
  //     background: '#f5f5f5',
  //     html: this.generateTableHTML(list),
  //     showCloseButton: true,
  //     showConfirmButton: false,
  //     customClass: {
  //       popup: 'rounded-modal',
  //       title: 'modal-title'
  //     }
  //   });
  // }

  //   generateTableHTML(list: any[]) {
  //     if (!list || list.length === 0) {
  //       return `<p>No replacement varieties available.</p>`;
  //     }

  //     let rows = list
  //       .map(
  //         (x) => `
  //       <tr>

  //         <td>${x.variety_name || '-'}</td>
  //         <td>${x.replace_tentative_qty}</td>
  //       </tr>`
  //       )
  //       .join('');

  //     return `
  //     <div style="margin-top:10px;">
  //       <table border="1" width="100%" style="border-collapse: collapse; text-align:center;">
  //         <thead style="background:#B34B1D;">
  //           <tr>

  //           <th style="color: black;">Variety Name</th>
  // <th style="color: black;">Tentative Qty</th>
  //           </tr>
  //         </thead>

  //         <tbody>
  //           ${rows}
  //         </tbody>
  //       </table>
  //     </div>
  //   `;
  //   }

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

  openReplaceSwal(list: any[], index: number, isCheck: boolean, columns: { header: string; key: string }[]) {
    console.log("inside of openReplaceSwal")
    if (!list || !list.length) {
      Swal.fire('No Data', 'No data available', 'info');
      return;
    }

    const varietyCode =
      this.ngForm.controls['bspc']['controls'][index].controls['variety_code'].value;

    // pehle API, phir Swal
    this.getVarietyName(varietyCode, () => {

      Swal.fire({
        title: '',
        width: 700,
        background: '#f5f5f5',
        html: `
        <div style="text-align:center; margin-bottom:6px; font-size:14px; font-weight:600;">
          ${isCheck === true ? 'Replacement Varieties' : `Variety Name - ${this.varietyName}`}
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


  finalizeData() {
    const apiUrl = "bspc-willingness-srp-add-willingness";
    const formValues = this.ngForm.value;

    const bspcArray = formValues.bspc || [];               // FIX 1
    const newVarArr = formValues.newVarieties || [];       // FIX 2
    const existingData = bspcArray.map((row: any) => {
      const replaceArray = row.replaceVariety || [];       // FIX 3
      const replaceData = replaceArray
        .filter((r: any) => r?.variety_code)
        .map((r: any) => ({
          replace_variety_code: r.variety_code,
          quantity: Number(r.replace_tentative_qty || 0),
        }));

      return {
        variety_code: row.variety_code,
        willingness: row.status_toggle,
        quantity: Number(row.tentative_quantity || 0),
        is_additional: false,
        remarks: null,
        replace_varieties: replaceData.length > 0 ? replaceData : null
      };
    });

    const newVarietyData = newVarArr
      .filter((row: any) => row?.variety_code)
      .map((row: any) => ({
        variety_code: row.variety_code,
        willingness: true,
        quantity: Number(row.new_tentative_quantity || 0),
        is_additional: true,
        remarks: row.additional_note || null
      }));

    const willingnessData = [...existingData, ...newVarietyData];

    for (let item of willingnessData) {
      if (item.willingness === true && item.quantity === 0) {
        Swal.fire({
          title: '<p style="font-size:25px;">Quantity is required if willingness is true.</p>',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#B64B1D',
        });
        return;
      }
    }

    const payload = {
      action: "final",
      year: Number(formValues.year),
      season: formValues.season,
      crop_code: formValues.crop_code,
      willingnessData
    };

    console.log("Final Payload: ", payload);

    this.srpService.postRequestCreator(apiUrl, null, payload).subscribe({
      next: (data: any) => {
        if (data?.EncryptedResponse?.status_code === 200) {
          Swal.fire({
            title: '<p style="font-size:22px;">Data Submitted Successfully!</p>',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#E97E15',
          }).then(() => {
            this.isFinalSubmitButtonHide = true

            this.getPageData();
          });
        } else {
          Swal.fire({
            title: '<p style="font-size:22px;">Something went wrong!</p>',
            icon: 'error',
          });
        }
      },
      error: () => {
        Swal.fire({
          title: '<p style="font-size:22px;">Server Error! Try again.</p>',
          icon: 'error',
        });
      },
    });
  }
  hasValidNewVariety(): boolean {
    if (!this.newVarieties) return false;

    const validRows = this.newVarieties.value.filter((row: any) => {
      return (
        (row.new_tentative_quantity && row.new_tentative_quantity > 0) ||
        (row.variety_name && row.variety_name.trim() !== '') ||
        (row.additional_note && row.additional_note.trim() !== '')
      );
    });


    return validRows.length > 0;
  }

  addInnerRow(i: number) {
    this.getInnerBspc(i).push(
      this.fb.group({
        id: [''],
        variety_code: [''],
        variety_name: [''],
        replace_tentative_qty: [0]
      })
    );
  }
  removeInnerRow(i: number, j: number) {
    const innerArray = this.getInnerBspc(i);

    // Get ID safely
    const id = innerArray.get(j.toString()).value?.id
    console.log(id, "id");

    innerArray.removeAt(j);
    if (!id) {
      console.warn("⚠️ No ID found for this row, skipping API call.");
      return;
    }

    const apiUrl = `bspc-willingness-srp-willingness-replace-variety?id=${id}`;
    console.log(apiUrl, "apiUrl");

    this.srpService.getRequestCreatorNew(apiUrl).subscribe({
      next: (data: any) => {
        if (
          data &&
          data.EncryptedResponse &&
          data.EncryptedResponse.data &&
          data.EncryptedResponse.status_code === 200
        ) {
          this.varietyData = data.EncryptedResponse.data;
          console.log("✅ Data loaded");
        } else {
          console.warn("⚠️ No valid data received");
          this.varietyData = [];
        }
      },
      error: (err) => {
        console.error("❌ Error fetching data:", err);
      },
    });
  }
  selectVariety(index: number, variety: any) {
    const control = this.newVarieties.at(index);
    control.patchValue({
      variety_code: variety.variety_code,
      variety_name: variety.variety_name,
    });
  }
  selectReplaceVariety(i: number, j: number, variety: any) {
    const control = this.getInnerBspc(i).at(j);
    control.patchValue({
      variety_code: variety.variety_code,
      variety_name: variety.variety_name,
    });
  }
  createInnerRow(): FormGroup {
    return this.fb.group({
      variety_code: [''],
      variety_name: [''],
      replace_tentative_qty: [0]
    });
  }
  createNewVarietyRow(): FormGroup {
    return this.fb.group({
      id: [''],
      variety_code: [''],
      variety_name: [''],   // REQUIRED
      new_tentative_quantity: [0],
      additional_note: ['']
    });
  }
  async triggerAutoSearch() {
    clearTimeout(this.autoSearchTimeout);

    this.autoSearchTimeout = setTimeout(() => {
      this.getPageData();  // automatically fire your API function
    }, 400); // delay 0.4 sec
  }

  
  ngOnInit(): void {
    this.createForm();
    this.loadYear();
    this.isFinalSubmitButtonHide = false;
    const userData = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(userData);
    this.userId = data.id;
    this.ngForm.get('global_search')?.valueChanges.subscribe(() => {
      this.triggerAutoSearch();
    })

  }

  onWillingnessChange(event: any, index: number) {
    const isYes = event.target.checked;
    if (!isYes)
    {
      return;
    } 
    
    const bspcArray = this.ngForm.get('bspc') as FormArray;
    const rowGroup = bspcArray.at(index) as FormGroup;
    const replaceArray = rowGroup.get('replaceVariety') as FormArray;

    if (!replaceArray || replaceArray.length === 0) return;

    // 🔍 check actual filled data
    const hasFilledReplacement = replaceArray.controls.some(ctrl =>
      ctrl.get('variety_name')?.value &&
      ctrl.get('replace_tentative_qty')?.value
    );

    if (hasFilledReplacement) {
      rowGroup.get('status_toggle')?.setValue(false);
      Swal.fire({
        title: 'Replacement Already Added',
        text: 'Replacement variety will be deleted',
        icon: 'info',
        confirmButtonText: 'OK'
      });
    }else{
       replaceArray.clear();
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
    this.ngForm.controls['bspc'].reset();
    // this.isCrop = false
    this.bspc.clear();
    this.ngForm.controls['bspc'].enable();
    // this.isSearch = true;
    this.inventoryVarietyData.forEach((item: any) => {
      this.bspc.push(this.resetBspcRow(item));
    });
    this.newVarietiesArray.clear();
    this.newVarietiesArray.push(
            this.fb.group({
              id: [''],
              variety_code: [''],
              variety_name: [''],
              new_tentative_quantity: [''],
              additional_note: ['']
            })
          );

  }

  resetBspcRow(data?: any): FormGroup {
    return this.fb.group({
      id:[data.id],
      variety_name: [data?.variety_name || ''],
      variety_code: [data?.variety_code || ''],
      total_seed_required: [data?.breeder_seed || 0],
      tentative_quantity: [''],
      status_toggle: [false],
      season: [data?.season || ''],
      crop_code: [data?.crop_code || ''],
      year: [data?.year || ''],
      replaceVariety:this.fb.array([]),
      // this.fb.array(
      //   data?.replace_data?.length
      //     ? data.replace_data.map((item: any) =>
      //         this.createReplaceVaritey(item)
      //       )
      //     : []
      // )
    });
    
}

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  finalSubmit() {
    console.log("final submit");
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
  @ViewChild('popupRef') popupRef!: ElementRef;

  ngAfterViewInit() {
    document.addEventListener('click', this.handleClickOutside.bind(this));
  }

  ngOnDestroy() {
    document.removeEventListener('click', this.handleClickOutside.bind(this));
  }

  handleClickOutside(event: any) {
    if (this.popupIndex === null) return;
    if (this.popupRef && this.popupRef.nativeElement.contains(event.target)) {
      return;
    }
    this.popupIndex = null;
  }

  getBspcArray(): FormArray {
  return this.ngForm.get('bspc') as FormArray;
}
  getBspcControl(index: number, controlName: string) {
    return this.getBspcArray().at(index).get(controlName);
  }

  resetNewVariety(i: number) {
    const data = this.newVarieties.at(i) as FormGroup;
    data.reset();
  }

  



  isVarietySelected(varietyCode: string): boolean {
    return this.newVarieties.controls.some((control: any) => {
      return control.get('variety_code')?.value === varietyCode;
    });
  }
  isSelecteReplaceVariety(i: number, j: number, variety: any): boolean {
    const replaceArray = this.getInnerBspc(i);
    return replaceArray.controls?.some((control: any) => {
      return String(control.get('variety_code')?.value) ===
            String(variety.variety_code);
    });
  }
  

  
}



