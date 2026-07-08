import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-variety-wise-lifting',
  templateUrl: './variety-wise-lifting.component.html',
  styleUrls: ['./variety-wise-lifting.component.css']
})
export class VarietyWiseLiftingComponent implements OnInit {

  ngForm!: FormGroup;
  data = [
    {
      "crop": "Crop 1",
      "varieties": [
        {
          "variety": "Variety 1",
          "parental_lines": [
            {
              "line": "Line 1",
              "indent": 10,
              "percent": 50,
              "reason": "xyz",
              "bspcs": [
                { "bspc_id": 1, "agency": "A1", "lifted": 10 },
                { "bspc_id": 2, "agency": "A2", "lifted": 20 }
              ]
            },
            {
              "line": "Line 2",
              "indent": 10,
              "percent": 50,
              "reason": "xyz",
              "bspcs": [
                { "bspc_id": 1, "agency": "A1", "lifted": 10 },
                { "bspc_id": 2, "agency": "A2", "lifted": 20 }
              ]
            }
          ]
        },
        {
          "variety": "Variety 2",
          "indent": 8,
          "percent": 40,
          "reason": "abc",
          "bspcs": [
            { "bspc_id": 3, "agency": "B1", "lifted": 5 },
            { "bspc_id": 4, "agency": "B2", "lifted": 10 }
          ]
        }
      ]
    },
    {
      "crop": "Crop 2",
      "varieties": [
        {
          "variety": "Variety 1",
          "parental_lines": [
            {
              "line": "Line 1",
              "indent": 10,
              "percent": 50,
              "reason": "xyz",
              "bspcs": [
                { "bspc_id": 1, "agency": "A1", "lifted": 10 },
                { "bspc_id": 2, "agency": "A2", "lifted": 20 }
              ]
            },
            {
              "line": "Line 2",
              "indent": 10,
              "percent": 50,
              "reason": "xyz",
              "bspcs": [
                { "bspc_id": 1, "agency": "A1", "lifted": 10 },
                { "bspc_id": 2, "agency": "A2", "lifted": 20 }
              ]
            }
          ]
        }
      ]
    }
  ];
  yearList: any;
  seasonList: any;
  cropList: any;
  varietyList: any;
  parentalLineList: any = [];
  basicData: any;
  bspcList: any;
  gridData: any;
  visibleGrid: boolean = false;
  isEditMode = false;
  reason: any = [
    {
      "id": 1,
      "name": "Seed not available"
    },
    {
      "id": 2,
      "name": "Breeder did not supply"
    },
    {
      "id": 3,
      "name": "State demand changed"
    },
    {
      "id": 4,
      "name": "Late approach"
    },
    {
      "id": 5,
      "name": "Other"
    }
  ]
  isFormVisible: boolean = false;
  agencyList: any;
  dropdownOpen: boolean[] = [];
  filteredList: any[] = [];
  filteredAgencyList: any[] = [];
  selectBspc: any;
  bspcListSecond: any;
  dropdownSettingsBspc: IDropdownSettings = {};

  constructor(private fb: FormBuilder, private zsrmServiceService: ZsrmServiceService
  ) {
    this.createForm()
  }
  createForm() {
    this.ngForm = this.fb.group({
      id: [],
      year: ['', Validators.required],
      season: ['', Validators.required],
      crop: ['', Validators.required],
      variety: ['', Validators.required],
      variety_line: [''],
      crop_name: [''],
      variety_name: [],
      total_lifting: [0],
      parental_name: [],
      allotment: [],
      bspc_text: [],
      total_lifted: [],
      percent: [],
      reason: ['', Validators.required],
      indent_qnt: [],
      rows: this.fb.array([])
    });
    this.ngForm.controls['year'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getSeason();
      }
    });

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getCrop();
      }
    });

    this.ngForm.controls['crop'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getVariety();
        this.getGridData();
      }
    });

    this.ngForm.controls['variety'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log('newValue===', newValue);
        this.isFormVisible = true
        this.getParentalLine();
        if (this.parentalLineList.length < 1) {
          this.getBasicData();
        }
      }
    });

    this.ngForm.controls['variety_line'].valueChanges.subscribe(newValue => {
      if (newValue) {
        // this.getParentalLine();
        this.getBasicData();
      }
    });

    this.ngForm.get('allotment')?.valueChanges.subscribe(() => {
      this.calculateTotals();
    });

    // this.ngForm.controls['bspc_text'].valueChanges.subscribe(newValue => {
    //   if (newValue) {

    //     this.bspcList = this.bspcListSecond
    //     let response = this.bspcList.filter(x => x.crop_name.toLowerCase().includes(newValue.toLowerCase()))
    //     this.bspcList = response

    //   }
    // });

  }

  ngOnInit() {
    this.addRow();
    this.getYear();
    this.getBspcData(null);
    this.fetchData();
    // this.filteredList = this.rows.controls.map(() => [...this.bspcList]);
    // this.filteredAgencyList = this.rows.controls.map((_, i) =>
    //   this.getFilteredAgencyList(i)
    // );
    // this.getGridData();
  }
  fetchData() {
    this.dropdownSettingsBspc = {
      singleSelection: true,   // ✅ MOST IMPORTANT
      idField: 'id',
      textField: 'bspc_name',
      enableCheckAll: false,
      allowSearchFilter: true,
      closeDropDownOnSelection: true, // UX better
      // itemsShowLimit: 2,
      // limitSelection: -1,
    };

  }

  get rows(): FormArray {
    return this.ngForm.get('rows') as FormArray;
  }

  onSearch(event: any, index: number) {
    const searchText = event.target.value.toLowerCase();

    // base list = tumhara old duplicate remove logic
    const baseList = this.getFilteredAgencyList(index);

    this.filteredAgencyList[index] = baseList.filter((item: any) =>
      item.bspc_name.toLowerCase().includes(searchText)
    );
  }

  addRow() {
    const row = this.fb.group({
      bspc_id: [],
      lifted: [0, Validators.required]
    });

    row.valueChanges.subscribe(() => this.calculatePercent());
    this.rows.push(row);
    this.calculateTotals(); // ✅ important
    this.filteredAgencyList = this.rows.controls.map((_, i) =>
      this.getFilteredAgencyList(i)
    );
  }

  removeRow(index: number) {
    this.rows.removeAt(index);
    this.calculatePercent();
    this.calculateTotals(); // ✅ important
  }

  calculatePercent() {
    const allotment = Number(this.ngForm.value.allotment) || 0;

    const totalLifted = this.rows.controls.reduce((sum: number, row: any) => {
      return sum + Number(row.value.lifted || 0);
    }, 0);

    const percent = allotment > 0
      ? ((totalLifted / allotment) * 100).toFixed(2)
      : 0;

    this.ngForm.patchValue({ percent }, { emitEvent: false });
  }

  calculateTotals() {
    let total = 0;

    this.rows.controls.forEach((group: any) => {
      const value = Number(group.get('lifted')?.value) || 0;
      total += value;
    });
    const allotment = Number(this.ngForm.get('allotment')?.value) || 0;
    const percent = allotment > 0 ? (total / allotment) * 100 : 0;
    // ✅ Patch values
    this.ngForm.patchValue({
      total_lifting: total,
      percent: percent.toFixed(2)
    }, { emitEvent: false });
  }
  setBspcData(bspcs: any[]) {

    const formArray = this.rows;

    if (!formArray) {
      console.error("FormArray not initialized!");
      return;
    }

    formArray.clear();

    if (bspcs && bspcs.length) {

      bspcs.forEach(item => {

        const selectedObj = this.bspcList.find(
          (x: any) => Number(x.id) === Number(item.bspc_id)
        );

        const group = this.fb.group({
          bspc_id: [[]],   // 🔥 ALWAYS ARRAY
          lifted: [item.lifted]
        });

        formArray.push(group);

        // 🔥 PATCH AFTER PUSH
        setTimeout(() => {
          group.get('bspc_id')?.setValue(
            selectedObj ? [selectedObj] : []
          );
        });

      });

    } else {
      this.addRow();
    }
  }
  setBspcDataOld(bspcs: any[]) {
    this.rows.clear();
    if (bspcs && bspcs.length) {

      let selectedObj;
      bspcs.forEach(item => {
        //  find full object from list
        let selectedObj = this.bspcList.find(
          (x: any) => x.id == item.bspc_id

        );
        console.log('selectedObj', selectedObj);
        this.rows.push(
          this.fb.group({
            bspc_id: [selectedObj],
            lifted: item.lifted
          })
        );
      });

    } else {
      this.addRow();
    }
    // if (bspcs && bspcs.length) {
    //   bspcs.forEach(item => {

    //     //  find full object from list
    //     const selectedObj = this.bspcList.find(
    //       (x: any) => x.id == item.bspc_id
    //     );
    //     console.log('selectedObj====',selectedObj);
    //     this.rows.push(
    //       this.fb.group({
    //         bspc_id: selectedObj ? [selectedObj] : [],   //  IMPORTANT
    //         lifted: item.lifted
    //       })
    //     );
    //   });
    // } else {
    //   this.addRow();
    // }
    // if (bspcs && bspcs.length) {
    //   bspcs.forEach(item => {
    //     this.rows.push(
    //       this.fb.group({
    //         bspc_id: item.bspc_id,
    //         lifted: item.lifted
    //       })
    //     );
    //   });
    // } else {
    //   this.addRow();
    // }
  }

  onEdit(data: any, cropName: string, cropCode: string, varietyName: string, varietyCode: string) {
    console.log("EDIT DATA:", data);
    this.isEditMode = true;
    //  STEP 1: set base values
    this.ngForm.patchValue({
      id: data.id || null,
      // year: this.ngForm.controls['year'].value,
      // season:this.ngForm.controls['s'].value,
      crop: cropCode,
      crop_name: cropName,
      variety_name: varietyName,
      variety: varietyCode,
      allotment: data.indent,
      percent: data.percent,
      reason: data.reason
    });

    //  STEP 2: Parent / No Parent handling
    if (data.line) {
      this.ngForm.patchValue({
        variety_line: data.variety_line_code,
        parental_name: data.line
      });
    } else {
      this.ngForm.patchValue({
        variety_line: null,
        parental_name: null
      });
    }

    // 🔥 STEP 3: BSPC Patch
    this.setBspcData(data.bspcs);
    this.calculateTotals();
  }

  submit() {
    console.log('bspc data', this.rows.value);
    // return;
    if (this.ngForm.invalid) {
      Swal.fire({
        title: '<p style="font-size:25px;">Fill Form Correctly.</p>',
        icon: 'warning',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    // NEW VALIDATION (IMPORTANT)
    const hasZero = this.rows.value.some((row: any) =>
      !row.lifted || Number(row.lifted) === 0
    );

    if (hasZero) {
      Swal.fire({
        title: '<p style="font-size:25px;">BS Lifted cannot be 0.</p>',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#E97E15'
      });
      return;
    }
    const form = this.ngForm.value;

    const payload = {
      id: form.id || null,
      year: form.year,
      season: form.season,
      crop_code: form.crop,
      variety_code: form.variety,
      variety_line_code: form.variety_line || null,
      allotment: form.allotment,
      lifting_percent: form.percent,
      indent_qnt: form.indent_qnt,
      reason: form.reason,
      bspcs: this.rows.value
    };

    this.zsrmServiceService.postRequestCreator('modify-lifting-data', null, payload).subscribe({
      next: (res: any) => {
        if (res.Response.status_code === 200) {
          Swal.fire({
            title: `<p style="font-size:25px;">${this.isEditMode ? 'Data Updated Successfully.' : 'Data Saved Successfully.'}</p>`,
            icon: 'success',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
          this.getGridData();
          this.resetForm();
        }
        if (res.Response.status_code === 201) {
          Swal.fire({
            title: '<p style="font-size:25px;">Data Already Exist.</p>',
            icon: 'warning',
            confirmButtonText:
              'OK',
            confirmButtonColor: '#E97E15'
          })
          return
        }
      },
      error: (err) => console.log(err)
    });
  }

  getCropRowspan(crop: any) {
    return crop.varieties.reduce((total: number, v: any) => {

      // Case 1: parental lines present
      if (v.parental_lines?.length) {
        return total + v.parental_lines.reduce(
          (sum: number, p: any) => sum + p.bspcs.length,
          0
        );
      }

      // Case 2: direct bspc
      return total + (v.bspcs?.length || 0);

    }, 0);
  }

  getVarietyRowspan(variety: any) {
    if (variety.parental_lines?.length) {
      return variety.parental_lines.reduce(
        (sum: number, p: any) => sum + p.bspcs.length,
        0
      );
    }
    return variety.bspcs?.length || 1;
  }

  getParentRowspan(parent: any) {
    return parent.bspcs.length;
  }

  getYear() {
    const api = `get-lifting-year`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        console.log('res.Response.data ===', res.Response.data);
        if (res.Response.status_code == 200) {
          this.yearList = res.Response.data ? res.Response.data : [];
        } else { this.yearList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getSeason() {
    const year = this.ngForm.controls['year'].value;
    const api = `get-lifting-season?year=${year}`;

    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.seasonList = res.Response.data ? res.Response.data : [];
        } else { this.seasonList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getCrop() {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;

    const api = `get-lifting-crop?year=${year}&season=${season}`;

    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.cropList = res.Response.data ? res.Response.data : [];
        } else { this.cropList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getVariety() {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop = this.ngForm.controls['crop'].value;

    const api = `get-lifting-variety?crop_code=${crop}&year=${year}&season=${season}`;

    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.varietyList = res.Response.data ? res.Response.data : [];
        } else { this.varietyList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getParentalLine() {
    const year = this.ngForm.controls['year'].value;
    const season = this.ngForm.controls['season'].value;
    const crop = this.ngForm.controls['crop'].value;
    const variety = this.ngForm.controls['variety'].value;
    const api = `get-lifting-parental-line?variety_code=${variety}&crop_code=${crop}&year=${year}&season=${season}`;

    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.parentalLineList = res.Response.data ? res.Response.data : [];
        } else { this.parentalLineList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getBasicData() {
    const form = this.ngForm.value;
    console.log('form===', form);
    const api = "get-basic-data";
    const payload = {
      "search": {
        year: form.year || null,
        season: form.season || null,
        crop_code: form.crop || null,
        variety_code: this.ngForm.controls['variety'].value || null,
        variety_line_code: this.ngForm.controls['variety_line'].value || null
        // variety_code:this,ng || ""
      }
    };
    this.zsrmServiceService.postRequestCreator(api, null, payload).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.basicData = res.Response.data ? res.Response.data : [];
          console.log('this.basicData', this.basicData);
          this.ngForm.controls['allotment'].setValue(this.basicData?.allotted_quantity || 0);
          this.ngForm.controls['indent_qnt'].setValue(this.basicData?.indent_quantity || 0);
        } else { this.basicData = [] }
      },
      error: (err) => console.log(err)
    });
  }

  getBspcData(event) {
    const api = `get-bspc-data`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.bspcList = res.Response.data ? res.Response.data : [];
          this.bspcListSecond = res.Response.data ? res.Response.data : [];

        } else { this.bspcList = [] }
      },
      error: (err) => console.log(err)
    });
  }

  deleteData(id: number) {
    Swal.fire({
      title: "Do you want to Delete ?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Yes",
      denyButtonText: `No`
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        Swal.fire("Data Deleted Successfully!", "", "success")
        const api = `delete-lifting-data?id=${id}`;
        this.zsrmServiceService.getRequestCreator(api).subscribe({
          next: (res: any) => {
            if (res.Response.status_code == 200) {
              this.getGridData();
            } else {
              this.getGridData();
            }
          },
          error: (err) => console.log(err)
        });

      }
      // else if (result.isDenied) Swal.fire("Changes are not saved", "", "info");
    });

  }

  getGridData() {
    this.visibleGrid = true;
    const payload = {
      "search": {
        year: this.ngForm.controls['year'].value || "",
        season: this.ngForm.controls['season'].value || "",
        crop_code: this.ngForm.controls['crop'].value || "",
      }
    };

    this.zsrmServiceService.postRequestCreator('get-lifting-data', null, payload).subscribe({
      next: (res: any) => {
        if (res.Response.status_code == 200) {
          this.gridData = res.Response.data ? res.Response.data : [];
        } else { this.gridData = [] }
      },
      error: (err) => console.log(err)
    });
  }

  resetForm() {
    this.isEditMode = false;
    this.isFormVisible = false;
    // ✅ Reset main form

    // this.ngForm.reset();

    // ✅ Default values set (important)
    this.ngForm.patchValue({
      variety: '',
      variety_line: '',
      allotment: 0,
      percent: 0,
      reason: '',
      id: null,
      total_lifted: 0,
      total_lifting: 0
    });

    // ✅ Clear BSPC FormArray
    this.rows.clear();

    // ✅ Add one default row
    this.addRow();

    // eset edit mode

    // Clear dropdown lists (optional but recommended)
    // this.seasonList = [];
    // this.cropList = [];
    // this.varietyList = [];
    // this.parentalLineList = [];
  }

  //  All selected IDs except current row
  getFilteredAgencyListOld(index: number) {

    // 🔥 selected IDs (convert to number)
    const selectedIds = this.rows.controls
      .map((ctrl: any, i: number) => {
        if (i !== index) {
          return Number(ctrl.get('bspc_id')?.value);
        }
        return null;
      })
      .filter((id: any) => id !== null);

    const currentValue = Number(this.rows.at(index).get('bspc_id')?.value);
    console.log('bspcList', this.bspcList);
    if (this.bspcList && this.bspcList.length) {
      return this.bspcList.filter((agency: any) => {
        return (
          !selectedIds.includes(Number(agency.id)) ||
          Number(agency.id) === currentValue
        );
      });
    }
  }

  getFilteredAgencyListOld2(index: number) {

    //  saare selected bspc ids nikalo
    const selectedIds = this.rows.controls
      .map((ctrl: any, i: number) => {
        if (i !== index) {
          return ctrl.get('bspc_id')?.value?.[0]?.id; // 👈 multiselect structure
        }
        return null;
      })
      .filter((id: any) => id !== null && id !== undefined);

    // current selected (edit case)
    const currentValue = this.rows.at(index).get('bspc_id')?.value?.[0]?.id;
    if (this.bspcList && this.bspcList.length) {
      return this.bspcList.filter((agency: any) =>
        !selectedIds.includes(agency.id) || agency.id === currentValue
      );
    }
  }

  getFilteredAgencyList(index: number) {
    const selectedIds = this.rows.controls
      .map((ctrl: any, i: number) => {
        if (i !== index) {
          return ctrl.get('bspc_id')?.value?.[0]?.id;
        }
        return null;
      })
      .filter((id: any) => id !== null && id !== undefined);

    // CURRENT VALUE (IMPORTANT)
    const currentValue = this.rows.at(index).get('bspc_id')?.value?.[0]?.id;
    if (this.bspcList && this.bspcList.length) {
      return this.bspcList.filter((agency: any) =>
        !selectedIds.includes(agency.id) || agency.id === currentValue
      );
    }
  }

  getReasonName(id: any) {
    const item = this.reason.find((r: any) => r.id == id);
    return item ? item.name : '';
  }

  // decimal validation
  validateDecimal(event: any) {
    let value = event.target.value;

    //  Remove non-numeric except dot
    value = value.replace(/[^0-9.]/g, '');

    //  Prevent multiple dots
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts[1];
    }

    //  Limit 2 decimal places
    if (parts[1]?.length > 2) {
      value = parts[0] + '.' + parts[1].substring(0, 2);
    }
    event.target.value = value;
  }

  onDecimalInput(event: any) {
    let value = event.target.value;

    //  Remove invalid chars
    value = value.replace(/[^0-9.]/g, '');

    //  Only one dot allowed
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts[1];
    }

    //  Limit decimal to 2 digits
    if (parts[1]) {
      value = parts[0] + '.' + parts[1].substring(0, 2);
    }

    event.target.value = value;
  }
  formatDecimal(event: any) {
    let value = event.target.value;

    if (value) {
      value = parseFloat(value).toFixed(2);
    }

    event.target.value = value;
  }
  toggleDropdown(index: number) {
    this.dropdownOpen[index] = !this.dropdownOpen[index];

    // Reset filter with duplicate logic
    this.filteredList[index] = this.getFilteredAgencyList(index);
  }
  filterAgency(event: any, index: number) {
    const search = event.target.value.toLowerCase();

    const baseList = this.getFilteredAgencyList(index);

    this.filteredList[index] = baseList.filter((item: any) =>
      item.bspc_name.toLowerCase().includes(search)
    );
  }
  selectAgency(value: any, index: number) {
    this.rows.at(index).get('bspc_id')?.setValue(value.id);
    this.dropdownOpen[index] = false;
  }
  getSelectedAgencyName(index: number) {
    const id = this.rows.at(index).get('bspc_id')?.value;
    return this.bspcList.find((x: any) => x.id == id)?.bspc_name;
  }
  onAgencyChange(index: number) {

    // 🔥 reset list (remove search filter)
    this.filteredAgencyList[index] = this.getFilteredAgencyList(index);

  }
  cropdatatext() {

  }

  bspcNameValue(i, item: any) {
    this.selectBspc = item.bspc_name;
    this.ngForm.controls["bspc_text"].setValue("");
    this.ngForm.controls['bspc_id'].setValue(item.id);
  }

}
