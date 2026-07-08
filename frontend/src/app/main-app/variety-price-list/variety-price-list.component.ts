import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { MasterService } from 'src/app/services/master/master.service';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-variety-price-list',
  templateUrl: './variety-price-list.component.html',
  styleUrls: ['./variety-price-list.component.css']
})
export class VarietyPriceListComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
  ngForm: FormGroup = new FormGroup([]);
  isSearch: boolean = false;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  inventoryData = []
  allData: any;
  dropdownSettings: IDropdownSettings;
  selectedItems = [];
  dropdownList = [];
  packingSizeList: any[] = [];  
  dropdownList1 = [];
  isDisabled: boolean = true;
  yearOfIndent = [
    {
      'year': '2026-27',
      'value': '2026'
    },
    {
      'year': '2025-26',
      'value': '2025'
    },
    {
      'year': '2024-25',
      'value': '2024'
    },
    {
      'year': '2023-24',
      'value': '2023'
    },
    {
      'year': '2022-23',
      'value': '2022'
    },
    {
      'year': '2021-22',
      'value': '2021'
    }
  ]
  seasonlist = [
    {
      season: 'Kharif',
      season_code: 'K'
    },
    {
      season: 'Rabi',
      season_code: 'R'
    },
  ];
  cropName: any;
  cropNameSecond: any;
  variety: any;
  varietyPrice = [
    {
      crop_name: "Barley(JAU)",
      variety_name: "REKHA (BCU-73)",
      parental_line: "N/A",
      valid_form: "Mar 13, 2024, 3:21:41 PM",
      per_quintal: "500"
    },
    {
      crop_name: "Barley(JAU)",
      variety_name: "REKHA (BCU-73)",
      parental_line: "N/A",
      valid_form: "Mar 13, 2024, 3:21:41 PM",
      per_quintal: "500"
    },
    {
      crop_name: "Barley(JAU)",
      variety_name: "REKHA (BCU-73)",
      parental_line: "N/A",
      valid_form: "Mar 13, 2024, 3:21:41 PM",
      per_quintal: "500"
    },
    {
      crop_name: "Barley(JAU)",
      variety_name: "REKHA (BCU-73)",
      parental_line: "N/A",
      valid_form: "Mar 13, 2024, 3:21:41 PM",
      per_quintal: "500"
    }
  ]

  varietyList: any;
  selectCrop: any;
  selectVariety: any;
  crop_name_data: any;
  crop_text_check: string;
  lab_text_check: string;
  lab1_text_check: string;
  treat_text_check: string;
  treat1_text_check: string;
  croupGroup: any;
  selectCrop_crop_code: any;
  varietySecond: any;
  variety_code: any;
  varietyLine: any;
  varietyLineSecond: any;
  isEdit: boolean = false;
  line_code: any;
  isLine: boolean = false;
  constructor(private service: SeedServiceService, private fb: FormBuilder, private _masters: MasterService, private _productionCenter: ProductioncenterService) {
    this.createForm();
  }

  createForm() {
    this.ngForm = this.fb.group({
      id: new FormControl(''),
      year: new FormControl('', [Validators.required]),
      season: new FormControl('', [Validators.required]),
      cropName: new FormControl(''),
      crop_name: new FormControl('', [Validators.required]),
      per_quintal_mrp: new FormControl('',),
      line_variety: new FormControl(''),
      crop_text: new FormControl(''),
      variety_text: new FormControl(''),
      variety: new FormControl('', [Validators.required]),
      packag_data: this.fb.array([
        // this.packagePriceForm()
      ]),
    })
    this.ngForm.controls['season'].disable();
    this.ngForm.controls['line_variety'].disable();
    this.ngForm.controls['year'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['season'].enable();
      }
    });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {  
        this.cropName = this.cropNameSecond
        let response = this.cropName.filter(x => x.crop_name.toLowerCase().includes(newValue.toLowerCase()))
        this.cropName = response
        // alert("123");

      }
      else {

        this.cropName = this.cropNameSecond
        this.selectVariety = ""
        this.ngForm.controls["variety"].setValue("");
      }
    });
    this.ngForm.controls['variety'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getParentalLineData(newValue);
        // this.getAvailableParentalLineData(newValue);
        this.getPageData();
        // this.getPackingSize()
        // this.packag_data.controls.forEach(control => {
        //   control.get('per_quintal_mrp')?.setValue('');
        //   control.get('per_quintal_mrp')?.setValue('');
        // }); 
        // this.packag_data.clear();
         // will store ID
        this.variety = this.varietySecond
        // let response = this.variety.filter(x => x.variety_name.toLowerCase().includes(newValue.toLowerCase()))
        // this.variety = response
      }
      else {
        this.variety = this.varietySecond
      }
    });
    this.ngForm.controls['variety_text'].valueChanges.subscribe(value => {
      if (value) {
         this.variety = this.varietySecond.filter(x =>
            x.variety_name?.toLowerCase().includes(value.toLowerCase())
          );
      } else {
          this.variety = this.varietySecond;
      }
    });
  }
  packagePriceForm(): FormGroup {
    return this.fb.group({      
      packag_size: ['', [Validators.required]], // will store ID
      per_quintal_mrp: ['', [Validators.required]], 
      // per_quintal_price:['',[Validators.required]],
    })
  }

  get packag_data(): FormArray {
    return this.ngForm.get('packag_data') as FormArray;
  }
  ngOnInit(): void {
    this.fetchData();
    this.addPackageData();
    // this.getPackingSize();
  }
  search(){
    this.getPageData()
    // this.getParentalLineData(null)
    this.selectCrop=''
    this.selectVariety=''
    this.varietyLine= []
    this.packag_data.controls.forEach(control => {
        control.get('per_quintal_mrp')?.setValue('');
        control.get('packag_size')?.setValue('');
    });
     
  }
  fetchData() {
    // this.getPageData();
  }
 
  getPackingSize() {
    let route = "get-variety-price-bag-size";
    let param = {
      "search": { 
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
        crop_code: this.ngForm.controls['crop_name'].value,
        variety_code: this.ngForm.controls['variety'].value || '',
        variety_line_code : this.ngForm.controls['line_variety'].value || '',
      }
    }    
    this._productionCenter.postRequestCreator(route, param,).subscribe(res => {
      // this.cropNameSecond
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        // this.packingSizeList = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        this.packingSizeList = (res?.EncryptedResponse?.data || []).map((item, index) => ({
          id: item.bag_size,      
          size: item.bag_size     
        }));
        // console.log("this.packingSizeList",this.packingSizeList);
      } else {
        this.packingSizeList = []; 
      }
    })
  }

  getCropData() {
    let route = "get-crop-list";
    this._masters.postRequestCreator(route).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.cropName = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        this.cropNameSecond = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        
      }
    })
  }

  getVarietyData(crop_code) {
    let route = "get-variety-list";
    let param = {
      "search": {
        "crop_code": crop_code,
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,

      }
    }
    this._productionCenter.postRequestCreator(route, param,).subscribe(res => {
      // this.cropNameSecond
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.variety = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        this.varietySecond = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
      } else {
        this.variety = [];
        this.varietySecond = []
      }
    })
  }

  getParentalLineData(variety_code) {
    // console.log('variety_code==', variety_code); 
    // let route = "get-variety-line-list";
    let route = "get-available-parental-line";
    let param = {
      "search": {
        "variety_code": variety_code ? variety_code : '',
        "crop_code": this.ngForm.controls['crop_name'].value,
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.ngForm.controls['line_variety'].setValue('');
        this.varietyLine = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        this.varietyLineSecond = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
         
        const validLines = this.varietyLine?.filter(item =>
          item.line_variety_name &&
          item.line_variety_name !== '' &&
          item.line_variety_name !== 'null'
        );
        // console.log("this.varietyLine.variety_line_code",validLines);
        if (validLines && validLines.length > 0) { 
          this.ngForm.controls['line_variety'].enable();
          // Add VALIDATOR
          this.ngForm.controls['line_variety'].setValidators([Validators.required]);
          this.ngForm.controls['line_variety'].updateValueAndValidity();
          // this.getPackingSize()
        } else {
          this.ngForm.controls['line_variety'].disable();
           // REMOVE VALIDATOR
          this.ngForm.controls['line_variety'].clearValidators();
          this.ngForm.controls['line_variety'].updateValueAndValidity();
          // this.getPackingSize()
        }
      } else {
        this.ngForm.controls['line_variety'].disable();
      }
    })
  }
  getAvailableParentalLineData(variety_code) {
    // console.log('variety_code==', variety_code); 
    let route = "get-available-parental-line";
    let param = {
      "search": {
        "variety_code": variety_code ? variety_code : '',
        "crop_code": this.ngForm.controls['crop_name'].value,
        year: this.ngForm.controls['year'].value,
        season: this.ngForm.controls['season'].value,
      }
    }
    this._productionCenter.postRequestCreator(route, param, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code === 200) {
        this.ngForm.controls['line_variety'].setValue('');
        this.varietyLine = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        this.varietyLineSecond = res && res.EncryptedResponse && res.EncryptedResponse.data ? res.EncryptedResponse.data : []
        if (this.varietyLine && this.varietyLine.length) { 
          // this.ngForm.controls['line_variety'].enable();
          // // Add VALIDATOR
          // this.ngForm.controls['line_variety'].setValidators([Validators.required]);
          // this.ngForm.controls['line_variety'].updateValueAndValidity();
          // this.getPackingSize()
        } else {
          // this.ngForm.controls['line_variety'].disable();
          //  // REMOVE VALIDATOR
          // this.ngForm.controls['line_variety'].clearValidators();
          // this.ngForm.controls['line_variety'].updateValueAndValidity();
          // this.getPackingSize()
        }
      } else {
        // this.ngForm.controls['line_variety'].disable();
      }
    })
  }

  getPageData(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
    if (!this.ngForm.controls['year'].value && !this.ngForm.controls['season'].value) {
      Swal.fire({
        title: '<p style="font-size:25px;">Select All Required Filed.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    this.isSearch = true;
    this.getCropData();
    this._productionCenter.postRequestCreator("get-variety-price-list", {
      page: loadPageNumberData,
      pageSize: 50,
      search: {
        "year": this.ngForm.controls['year'].value ? this.ngForm.controls['year'].value : '',
        "season": this.ngForm.controls['season'].value ? this.ngForm.controls['season'].value : '',
        "crop_code": this.ngForm.controls['crop_name'].value ? this.ngForm.controls['crop_name'].value : '',
        "variety_code": this.ngForm.controls['variety'].value ? this.ngForm.controls['variety'].value : ''
      }
    }, null).subscribe((apiResponse: any) => {
      // console.log(apiResponse);
      if (apiResponse !== undefined
        && apiResponse.EncryptedResponse !== undefined
        && apiResponse.EncryptedResponse.status_code == 200) {
        this.filterPaginateSearch.itemListPageSize = 4;
        // console.log(apiResponse);
        this.allData = apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data && apiResponse.EncryptedResponse.data.rows ? apiResponse.EncryptedResponse.data.rows : '';
        if (this.allData === undefined) {
          this.allData = [];
        }
        this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, 8, true);
        this.initSearchAndPagination();
      } else {
        this.allData = [];
      }
    });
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
  editData(data) {
    // this.getVarietyData(data.crop_code); 
    this.packingSizeList = [];
    this.ngForm.controls['year'].setValue(data.year);
    this.ngForm.controls['id'].setValue(data.id);
    this.ngForm.controls['season'].setValue(data.season);
    this.ngForm.controls['crop_name'].setValue(data.crop_code);
    this.ngForm.controls['crop_text'].setValue(data.crop_name);
    this.selectCrop = data.crop_name;
    this.selectCrop_crop_code = data.crop_cod;
    this.ngForm.controls['variety'].setValue(data.variety_code, { emitEvent: false });
    const exists = this.varietyLine?.some(
    x => x.variety_line_code === data.variety_line_code
    );

    if (!exists && data.variety_line_code) {
    this.varietyLine = [
      {
        variety_line_code: data.variety_line_code,
        line_variety_name: data.line_variety_name
      },
      ...(this.varietyLine || [])
    ];
    } 
    this.ngForm.controls['line_variety'].patchValue(data.variety_line_code, { emitEvent: false }); 
    // this.getPackingSize()  
    // console.log("variety_line_code",this.ngForm.controls['line_variety'].value)
    // this.ngForm.controls['variety_name'].setValue(data.variety_code);
    this.selectVariety = data.variety_name;

    // this.ngForm.controls['line_variety'].setValue('');
    this.ngForm.controls['per_quintal_mrp'].setValue(data.per_quintal_mrp);
    // this.ngForm.controls['packag_data'].setValue(data.package_data);
    // if (data.package_data && data.package_data.length) {
    //     console.log("data.package_data",data.package_data);
    //   this.packag_data.clear();
    //   for (let i = 0; i < data.package_data.length; i++) {
    //     this.addPackageData();
    //     // console.log("this.addPackageData();",this.addPackageData());
        
    //     const pkg = data.package_data[i]; 
    //     console.log("pkg",pkg);
    //     const matched = this.packingSizeList.find(x => x.size == pkg.packag_size);
    //     console.log("matched",matched);
    //     this.ngForm.controls['packag_data']['controls'][i].patchValue({
    //       packag_size: matched ? matched.id : '',    
    //       per_quintal_mrp: pkg?.per_quintal_mrp || ''
    //     });
    //     console.log("this.ngForm.controls['packag_data']['controls'][i]",this.ngForm.controls['packag_data']['controls'][i].value);
    //   }
    //   // for (let i = 0; i < data.package_data.length; i++) {
    //   //   this.addPackageData(); this.ngForm.controls['packag_data']['controls'][i].patchValue({
    //   //     // packag_size: data && data.package_data && data.package_data[i] && data.package_data[i]['packag_size'] ? data.package_data[i]['packag_size'] : '',

    //   //     per_quintal_mrp: data && data.package_data && data.package_data[i] && data.package_data[i]['per_quintal_mrp'] ? data.package_data[i]['per_quintal_mrp'] : ''
    //   //   });
    //   // }
    // }
    this.getPackingSize();

    setTimeout(() => {
      this.patchPackageData(data);
    }, 500);
    //      if (data.package_data && data.package_data.length) {

   
//   data.package_data.forEach(pkg => {
//     const exists = this.packingSizeList.some(x => x.size == pkg.packag_size);

//     if (!exists) {
//       this.packingSizeList.push({
//         id: pkg.packag_size,
//         size: pkg.packag_size
//       });
//     }
//   });

//   this.packag_data.clear();

//   for (let i = 0; i < data.package_data.length; i++) {
//     this.addPackageData();

//     const pkg = data.package_data[i];

//     const matched = this.packingSizeList.find(x => x.size == pkg.packag_size);

//     this.ngForm.controls['packag_data']['controls'][i].patchValue({
//       packag_size: matched ? matched.id : '',
//       per_quintal_mrp: pkg?.per_quintal_mrp || ''
//     });
//   }
    // }
    this.isEdit = true;
    // this.save(null,data)
  }

  patchPackageData(data) {
  if (data.package_data && data.package_data.length) {   

    // 🔥 ensure edit values exist
    data.package_data.forEach(pkg => {
      const exists = this.packingSizeList.some(x => x.size == pkg.packag_size);

      if (!exists) {
        this.packingSizeList.push({
          id: pkg.packag_size,
          size: pkg.packag_size
        });
      }
    });

    this.packag_data.clear();

    for (let i = 0; i < data.package_data.length; i++) {
      this.addPackageData();

      const pkg = data.package_data[i];

      const matched = this.packingSizeList.find(x => x.size == pkg.packag_size);

      this.packag_data.at(i).patchValue({
        packag_size: matched ? matched.id : '',
        per_quintal_mrp: pkg?.per_quintal_mrp || ''
      });
    }
  }
}

  clear() {
    this.packag_data.clear();
    this.addPackageData();
    // this.ngForm.controls['year'].setValue('');
    this.isEdit = false;
    this.ngForm.controls['crop_name'].setValue('');
    this.ngForm.controls['crop_text'].setValue('');
    this.selectCrop = '';
    this.selectVariety = '';
    this.selectCrop_crop_code = ''
    this.ngForm.controls['variety'].setValue('');
    this.ngForm.controls['line_variety'].setValue('');
    this.ngForm.controls['per_quintal_mrp'].setValue('');
  }

  hasDuplicatePackingSize(): boolean {
  const sizes = this.packag_data.controls
    .map(control => control.get('packag_size')?.value)
    .filter(v => v !== null && v !== '');
  return new Set(sizes).size !== sizes.length;
  }

  save(data) {
    
    if (this.hasDuplicatePackingSize()) {
      Swal.fire({
        title: '<p style="font-size:25px;">Duplicate Packing Size (Kg) detected. Please select unique values.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    // if (this.isLine) {
    //   Swal.fire({
    //     title: '<p style="font-size:25px;">Please Select Parental Line.</p>',
    //     icon: 'warning',
    //     confirmButtonText:
    //       'OK',
    //     confirmButtonColor: '#E97E15'
    //   })
    //   return;
    // }

    if (this.ngForm.invalid) {
      // console.log("this.ngForm",this.ngForm);
      // console.log("this.ngForm.invalid",this.ngForm.invalid);
      
      Swal.fire({
        title: '<p style="font-size:25px;">Please Fill All Required Field.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }

    let type;
    if (this.isEdit) {
      type = "edit";
    } else {
      type = ''
    }
     
    const getLocalData = localStorage.getItem('BHTCurrentUser');
    let datas = JSON.parse(getLocalData)
    let UserId = datas.id
    let route = "add-variety-price-list";
    // console.log(data.value.packag_data, ' data.value.packag_data')
    // console.log("edit data ",data); 
    if (this.isEdit) {
      this.line_code = this.ngForm.controls['line_variety'].value || ''; 
    } else {
      this.line_code = data?.value?.line_variety || '';
    }
    // console.log("edit data line_code11",this.line_code);
    let mappedPackageData = (data?.value?.packag_data || []).map(item => {
      const matched = this.packingSizeList.find(x => x.id == item.packag_size);

      return {
        packag_size: matched ? matched.size : '',  // ✅ convert id → size
        per_quintal_mrp: item.per_quintal_mrp
      };
    });
    let formData = {
      id: data && data.value && data.value.id ? data.value.id : '',
      year: data && data.value && data.value.year ? data.value.year : '',
      season: data && data.value && data.value.season ? data.value.season : '',
      crop_code: data && data.value && data.value.crop_name ? data.value.crop_name : '',
      variety_code: data && data.value && data.value.variety ? data.value.variety : '',
     
      variety_line_code: this.line_code, 
      // variety_line_code: data && data.value && data.value.line_variety ? data.value.line_variety : '',
      // per_quintal_mrp: data && data.value.per_quintal_mrp ? data.value.per_quintal_mrp : '',
      type: type ? type : '',
      // packag_data: data && data.value && data.value.packag_data ? data.value.packag_data : [],
      packag_data: mappedPackageData,
      user_id: UserId
      // valid_from:data.value.year
      // is_active:data.value.year
      // created_at
      // updated_at
    }

    this._productionCenter.postRequestCreator(route, formData, null).subscribe(res => {
      if (res && res.EncryptedResponse && res.EncryptedResponse.status_code == 200) {
        if (this.isEdit) {
          Swal.fire({
            title: '<p style="font-size:25px;">Data Update Successfully.</p>',
            icon: 'success',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
        } else {
          Swal.fire({
            title: '<p style="font-size:25px;">Data Save Successfully.</p>',
            icon: 'success',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
        }
        this.varietyLine= []
        this.selectVariety='',
        this.getVarietyData(null),
        // this.getParentalLineData(null),
        this.ngForm.controls['variety'].setValue('');
        // this.ngForm.controls['line_variety'].setValue('');
        // for Hide Line Variety Error After Save
        this.varietyLine = [];
        this.selectVariety = '';
        this.ngForm.patchValue({
          // variety: [],
          line_variety: ''
        });
        this.ngForm.markAsPristine();
        this.ngForm.markAsUntouched();
        //
        this.clear();
        this.getPageData();
        this.getPackingSize()
      } else {
        Swal.fire({
          title: '<p style="font-size:25px;">Data Not Saved.</p>',
          icon: 'warning',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        })
        this.getPageData();
      }
    })
  }

  // addPackageData() {
  //   this.packag_data.push(this.packagePriceForm());
  // }

  addPackageData() {  
  // if (this.packag_data.length >= this.packingSizeList.length) {
  //   Swal.fire({
  //     title: 'All packing sizes already selected',
  //     icon: 'warning',
  //     confirmButtonColor: '#E97E15'
  //   });
  //   return;
  // }
  this.packag_data.push(this.packagePriceForm());
  }

  removePackageData(value: number) {
    this.packag_data.removeAt(value);               
  }
  getAvailablePackingSizes(index: number): any[] {
  const currentValue = this.packag_data.at(index).get('packag_size')?.value;

  const selectedIds = this.packag_data.controls
    .map((control, i) => i !== index ? control.get('packag_size')?.value : null)
    .filter(val => val !== null && val !== '');

  return this.packingSizeList.filter(item =>
    item.id === currentValue || !selectedIds.includes(item.id)
  );
  }
  cgClick() {
    document.getElementById('crop_group').click();
  }
  cgClick1() {
    document.getElementById('variety').click();
  }
  cropNameValue(item: any) {
    this.selectCrop = item.crop_name;
    this.ngForm.controls["crop_text"].setValue("");
    this.selectCrop_crop_code = item.crop_code;
    this.getVarietyData(item.crop_code); 
    this.crop_name_data = item.crop_name;
    this.ngForm.controls['crop_name'].setValue(item.crop_code)
    // this.getPackingSize();
    this.getPageData()
  }
  // varietyNameValue(item: any) {

  //   this.selectVariety = item.variety_name;
  //   this.ngForm.controls["variety"].setValue("");
  //   this.variety_code = item.variety_code;

  //   this.ngForm.controls['variety_name'].setValue(item.variety_code)
  //   this.getPageData()
  // }
  varietyNameValue(data: { variety_code: string, variety_name: string }) { 
    this.varietySecond;
    this.selectVariety = data.variety_name;  
    // this.ngForm.controls['variety_text'].setValue("");
    // this.ngForm.controls['variety_name'].setValue(data.variety_code);
    this.ngForm.controls['variety'].setValue(data.variety_code);
    // this.ngForm.controls['variety'].setValue(data.variety_name);
    this.variety_code = data.variety_code;
    this.getPackingSize();
    this.getPageData();

  }
  onLineVarietyChange(event: any) {
  const selectedValue = event.target.value;
  this.ngForm.controls['line_variety'].setValue(event.target.value); 
  this.getPackingSize();
  }

  cropdatatext() {
    this.cropNameSecond;
    // console.log(' this.cropNameSecond;', this.cropNameSecond);
  }

  varietydatatext() {
    this.varietySecond;
    // console.log(' this.varietySecond;', this.varietySecond);
  }



  update() {

  }
}
