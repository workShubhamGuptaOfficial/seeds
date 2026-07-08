import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import * as html2PDF from 'html2pdf.js';
import { BreederService } from 'src/app/services/breeder/breeder.service';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
@Component({
  selector: 'app-production-center-wise-details-report',
  templateUrl: './production-center-wise-details-report.component.html',
  styleUrls: ['./production-center-wise-details-report.component.css']
})
export class ProductionCenterWiseDetailsReportComponent implements OnInit {
  ngForm!: FormGroup;
  rowspan = 3
  fileName = 'submit-indents-breeder-seeds.xlsx';
  isCropName = false
  productionData = [
    {
      'variety': 'godavari',
      'indent_quantity': 32,
      'name_bspc': 'ABC',
    },
    {
      'variety': 'godavari',
      'indent_quantity': 32,
      'name_bspc': 'XYZ',
    },
    {
      'variety': 'MANJULA (K-329)',
      'indent_quantity': 50,
      'name_bspc': 'XYZ',
    },

  ]
  dropdownSettings: IDropdownSettings = {};

  yearsData: any;
  seasonData: any;
  cropGroupData: any;
  cropData: any;

  varietyData: any;
  totalIndentedQuantity: any;
  totalProduction: any;
  totalSurplus: any;

  selectedYear: any;
  selectedCropGroup: any;
  selectedCropName: any;
  today = new Date();
  authUserId: any;
  cropTypeLoginWise: string;
  crop_groups;
  cropGroupDatasecond: any;
  selectCrop_group: any;
  cropDataSecond: any;
  dataToDisplay: any;
  usertType: any;
  disableBtn: boolean;
  selectedSeason: string;
  quantity: string;
  total_amount_indent_quantitysum: any;
  quantityValue: any;
  sumOftotalProducedQty: any;
  unitValue: string;

  constructor(private fb: FormBuilder,
    private breederService: BreederService) { this.createEnrollForm() }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      year_of_indent: new FormControl(''),
      season: new FormControl(''),
      crop_group: new FormControl(''),
      crop_text: new FormControl('',),
      crop_name: new FormControl('',),
      name_text: new FormControl('',),

    });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      // console.log(response)   


      if (newValue && this.cropGroupData && this.cropGroupData.length) {
        // this.getCropData()
        this.cropGroupData = this.cropGroupDatasecond;
        let response = this.cropGroupData.filter(x => x.name.toLowerCase().startsWith(newValue.toLowerCase()))
        this.cropGroupData = response
      }
      else {
        this.getcropGroup(this.ngForm.controls['season'].value)
      }
    });
    this.ngForm.controls['name_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log(newValue)
        this.cropData = this.cropDataSecond
        let response = this.cropData.filter(x => x.name.toLowerCase().startsWith(newValue.toLowerCase()))

        this.cropData = response
        // this.croupGroupListsecond=this.croupGroupList
        // console.log('this.cropNameDataSecond',this.category_agency_data,this.cropNameData)

      }
      else {
        this.getCropNameData(this.ngForm.controls['crop_group'].value)
      }
    });
  }

  ngOnInit(): void {
    let arr = [];
    for (let i = 0; i < this.productionData.length; i++) {
      arr.push(this.productionData[i].variety)
    }
    this.dropdownSettings = {
      idField: 'value',
      textField: 'name',
      enableCheckAll: false,
      allowSearchFilter: true,
      singleSelection: true,
      closeDropDownOnSelection: true,

      // itemsShowLimit: 2,
      limitSelection: -1,
    };

    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    this.authUserId = data.id;
    this.usertType = data && data.user_type ? data.user_type : ''
    if (data.user_type == 'ICAR') {
      this.cropTypeLoginWise = 'A';
    } else if (data.user_type == 'HICAR') {
      this.cropTypeLoginWise = 'H';
    }
    this.yearsData = [];

    const param = {
      user_id: this.authUserId,
      user_type: data && data.user_type ? data.user_type : ''

    }
    this.breederService.postRequestCreator("getYearDataForProducedBreederSeedDetailsSecond", null, param).subscribe((data: any) => {
      if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
        data.EncryptedResponse.data.forEach(element => {
          let yearString = this.getFinancialYear(element.year);
          this.yearsData.push({
            value: element.year,
            name: yearString
          })
        });
      }
    })

    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';
        this.ngForm.controls['season'].patchValue("");
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");

        let object = {
          "year": Number(newValue),
          user_type: data && data.user_type ? data.user_type : ''
        }

        this.seasonData = []
        this.breederService.postRequestCreator("getSeasonDataproductionSecond", null, object).subscribe((data: any) => {
          if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
            data.EncryptedResponse.data.forEach(element => {
              this.seasonData.push({
                value: element['m_season.season_code'],
                name: element['m_season.season']
              })
            });
          }
        })
      }
    })

    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.getcropGroup(newValue)
        this.isCropName = false;
        this.selectCrop_group = '';
        this.crop_groups = '';

        // let object = {
        //   "year": Number(this.ngForm.controls['year_of_indent'].value),
        //   "season": newValue,
        //   "crop_type":this.cropTypeLoginWise
        // }


      }
    })

    this.ngForm.controls['crop_group'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isCropName = true
        this.selectCrop_group = '';

        this.ngForm.controls['crop_name'].patchValue("");
        this.getCropNameData(newValue)



      }
    })

  }

  getCropNameData(newValue) {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let object = {
      "year": Number(this.ngForm.controls['year_of_indent'].value),
      "season": this.ngForm.controls['season'].value,
      "group_code": newValue,
      user_type: data && data.user_type ? data.user_type : ''
    }

    this.cropData = []
    this.breederService.postRequestCreator("getCropDataProductionseedSecond", null, object).subscribe((data: any) => {
      if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
        data.EncryptedResponse.data.forEach(element => {
          this.cropData.push({
            value: element['crop_code'],
            name: element['m_crop.crop_name']
          })
          this.cropDataSecond = this.cropData
        });
      }
    })
  }
  getcropGroup(newValue) {
    const BHTCurrentUser = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(BHTCurrentUser);
    let object = {
      "year": Number(this.ngForm.controls['year_of_indent'].value),
      "season": newValue,
      user_type: data && data.user_type ? data.user_type : ''
    }
    this.cropGroupData = []
    this.breederService.postRequestCreator("getCropGroupDataProductionSecond", null, object).subscribe((data: any) => {
      if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
        data.EncryptedResponse.data.forEach(element => {
          this.cropGroupData.push({
            value: element['group_code'],
            name: element['m_crop.m_crop_group.group_name']
          })
        });
        this.cropGroupDatasecond = this.cropGroupData
      }
    })
  }

  getFinancialYear(year) {
    let arr = []
    arr.push(String(parseInt(year)))
    let last2Str = String(parseInt(year)).slice(-2)
    let last2StrNew = String(Number(last2Str) + 1);
    arr.push(last2StrNew)
    return arr.join("-");
  }

  getPageData() {
    // let object = {
    //   "year": 
    // }
    // this.breederService.postRequestCreator()
  }

  onSearch() {
    if ((!this.ngForm.controls["year_of_indent"].value && !this.ngForm.controls["season"].value && !this.ngForm.controls["crop_group"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }
    if ((!this.ngForm.controls["season"].value && !this.ngForm.controls["crop_group"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Season.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }
    if ((!this.ngForm.controls["crop_group"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Crop Group.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }
    if ((!this.ngForm.controls["crop_name"].value && this.ngForm.controls["crop_name"].value.length < 0)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Crop Name.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })

      return;
    }

    else {
      let searchObject = {};
      this.selectedYear = 'NA';
      this.selectedCropGroup = 'NA';
      this.selectedSeason = 'Na'
      this.selectedCropName = 'NA';
      this.disableBtn = false;

      if (this.ngForm.controls["year_of_indent"] && this.ngForm.controls["year_of_indent"].value) {
        searchObject['year'] = Number(this.ngForm.controls["year_of_indent"].value);
        this.selectedYear = this.ngForm.controls["year_of_indent"].value;
      }

      if (this.ngForm.controls["season"] && this.ngForm.controls["season"].value) {
        searchObject['season'] = this.ngForm.controls["season"].value;
        this.selectedSeason = this.ngForm.controls["season"].value;
      }

      if (this.ngForm.controls["crop_group"] && this.ngForm.controls["crop_group"].value) {
        searchObject['group_code'] = this.ngForm.controls["crop_group"].value;

        this.cropGroupData.forEach(element => {
          if (element.value == this.ngForm.controls["crop_group"].value) {
            this.selectedCropGroup = element['name']
          }
        });
      }
      let cropNameData = []
      if (this.ngForm.controls["crop_name"] && this.ngForm.controls["crop_name"].value) {
        searchObject['crop_code'] = this.ngForm.controls["crop_name"].value;
        this.ngForm.controls["crop_name"].value.forEach(element=>{
          cropNameData.push(element.name);
        })
        // this.quantity =this.ngForm.controls["crop_name"].value && this.ngForm.controls["crop_name"].value.split('')[0] == 'A' ? 'Quintal' : 'Kg'
        this.cropData.forEach(element => {
          console.log('element====',element);
          // if (element.value == this.ngForm.controls["crop_name"].value) {
            // cropNameData.push(element.name);
            if(element && element.value.slice(0,1) =="A" ) {
              // Quintal
              this.unitValue = "Quintal"
            }else{
              this.unitValue = "Kg"
            }
          // }
        });
      }
      this.selectedCropName = cropNameData ? cropNameData.toString():'';



      this.varietyData = [];
      let pageData = [];
      let cropName = []

      if (this.ngForm.controls['crop_name'].value && this.ngForm.controls['crop_name'].value.length > 0) {
        for (let item of this.ngForm.controls['crop_name'].value) {
          cropName.push(item && item.value ? item.value : '')
        }
      }
      const param = {
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        group_code: this.ngForm.controls['crop_group'].value,
        crop_code: cropName && cropName.length > 0 ? cropName : '',
      }

      this.breederService.postRequestCreator('getproductionSeedData', null, param).subscribe(data => {

        let apires = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
        let filteredData = apires && apires.filteredData ? apires.filteredData : '';
        let indentordata = apires && apires.indentordata ? apires.indentordata : '';
        let allocateddata = apires && apires.allocateddata ? apires.allocateddata : '';
        let allocateddatas = allocateddata ? allocateddata.flat() : '';

        const uniqueIndentorDataMap = []
        for (const item of indentordata) {
          let keys = ['variety_id', 'id']
          const key = keys.map(k => item[k]).join('_'); // Generate a unique key based on the specified keys

          if (!uniqueIndentorDataMap[key]) {
            uniqueIndentorDataMap[key] = { ...item }; // Copy the object
          } else {
            uniqueIndentorDataMap[key].total_amount_indent_quantity += item.total_amount_indent_quantity; // Calculate the sum based on the "value" property
          }
        }
        const uniqueJsonArrays = Object.values(uniqueIndentorDataMap);
        for (let data of uniqueJsonArrays) {
          for (let val of filteredData) {
            for (let item of val.variety) {

              if (val.variety_id == data.variety_id) {
                val.total_amount_indent_quantity = (data.total_amount_indent_quantity || 0)
                val.indent_id = (data.id || 'NA')
                item.indent_id = (data.id || 'NA')
              }
            }
          }

        }


        const uniqueDataMap = {}
        for (const item of allocateddatas) {
          let keys = ['variety_id', 'production_center_id']
          const key = keys.map(k => item[k]).join('_'); // Generate a unique key based on the specified keys

          if (!uniqueDataMap[key]) {
            uniqueDataMap[key] = { ...item }; // Copy the object
          } else {
            uniqueDataMap[key].quantity_of_seed_produced += item.quantity_of_seed_produced; // Calculate the sum based on the "value" property
          }
        }
        const uniqueAllocationJsonArray = Object.values(uniqueDataMap);

        const unquiAllocationArr = [];
        unquiAllocationArr.push(uniqueAllocationJsonArray)
        let unquiAllocationArrs = unquiAllocationArr && unquiAllocationArr[0] ? unquiAllocationArr[0] : ''
        let abc;
        abc = this.mergeArrays(uniqueJsonArrays, unquiAllocationArrs)

        let result = [];
        abc.forEach(element => {
          if (element.quantity_of_seed_produced) {
            result.push(element)
          }

        });
        const mergedData = indentordata.reduce((result, item) => {
          if (!result[item.variety_id]) {
            result[item.variety_id] = { ...item };
          } else {
            result[item.variety_id].total_amount_indent_quantity += item.total_amount_indent_quantity;
          }
          return result;
        }, {});
        let arrr = Object.values(mergedData)
        let allocationarr = [];
        allocationarr.push(arrr)
        let allocationarr2 = allocationarr ? allocationarr[0] : ''




        for (let data of unquiAllocationArrs) {
          for (let item of filteredData) {
            for (let val of item.variety) {
              if (data.variety_id == val.variety_id && data.production_center_id == val.userId) {
                val.qty = data.quantity_of_seed_produced
              }
            }
          }
        }
        for (let data of allocationarr2) {
          for (let val of filteredData) {
            if (data.variety_id == val.variety_id) {
              val.total_amount_indent_quantity = (data.total_amount_indent_quantity || 0)
            }

          }

        }
        let total_amount_indent_quantitysum = 0;
        for (let val of filteredData) {
          val.totalvarieylength = val.variety.length;
          let sum = 0;
          let diff = 0
          total_amount_indent_quantitysum += val.total_amount_indent_quantity
          val.total_amount_indent_quantitysum = total_amount_indent_quantitysum
          for (let data of val.variety) {
           

              sum += data && data.total_indent ? parseFloat(data.total_indent) : 0
              val.totalProducedQty = sum
  
              diff = parseFloat(val.total_amount_indent_quantity) - parseFloat(data.produced_qty)
              data.totalDiff = diff
            

          }
        }

        this.dataToDisplay = filteredData
        if (this.dataToDisplay && this.dataToDisplay.length > 0) {

          this.total_amount_indent_quantitysum = this.dataToDisplay.reduce((total, item) => total + item.total_amount_indent_quantity, 0);
          this.sumOftotalProducedQty = this.dataToDisplay.reduce((total, item) => total + item.totalProducedQty, 0);
          this.quantityValue = this.dataToDisplay.reduce((totalSum, item) => {
            const valuesSum = item.variety.reduce((acc, value) => acc + value.qty, 0);
            return totalSum + valuesSum;
          }, 0);
        }
        let forward_by_icar = [];
        let forward_by_pdpc = [];

        for (let val of filteredData) {

          if (this.usertType == 'ICAR' || this.usertType == 'HICAR') {
            // forward_by_icar.push(val.forward_by_icar)
            if (val.forward_by_icar == 1) {
              this.disableBtn = true
            } else {
              this.disableBtn = false
            }
          }
          else
            if (val.forward_by_pdpc == 1) {
              this.disableBtn = true
            } else {
              this.disableBtn = false
            }

        }

      })
      // Convert the unique data back to JSON format


      // this.breederService.postRequestCreator("getPageDataForProducedBreederSeedDetails", null, searchObject).subscribe((data: any) => {
      //   if (data && data.EncryptedResponse && data.EncryptedResponse.data) {
      //     data.EncryptedResponse.data.forEach(element => {
      //       let object = {
      //         year: element.year,
      //         season: element.season,
      //         crop_code: element.crop_code,
      //         variety_id: element.variety_id
      //       }

      //       this.breederService.postRequestCreator("getBSPDataForProducedBreederSeedDetails", null, object).subscribe((bspData: any) => {
      //         let bsp_array = [];

      //         bspData.EncryptedResponse.data.forEach(result => {

      //           let labelObject = {
      //             year: result.year,
      //             season: result.season,
      //             crop_code: result.crop_code,
      //             variety_id: result.variety_id
      //           }

      //           this.breederService.postRequestCreator("getLabelNumberDataForProducedBreederSeedDetails", null, labelObject).subscribe((labelData: any) => {
      //             let labelsData = labelData.EncryptedResponse.data;
      //             labelsData.forEach(labelsDataElement => {
      //               bsp_array.push({
      //                 bspc_name: result['bsp1_production_centers.user.name'],
      //                 allocation_quantity: result['bsp1_production_centers.quantity_of_seed_produced'],
      //                 quantity_of_breeder_seed_produced: labelsDataElement.quantity ? labelsDataElement.quantity : 0
      //               })
      //             });


      //             let variety_object = {
      //               variety_name: element['m_crop_variety.variety_name'],
      //               variety_id: element.variety_id,
      //               indent_quantity: element.indent_quantity,
      //               bspc_data: bsp_array
      //             }

      //             pageData.push(variety_object)

      //             this.totalIndentedQuantity = 0;
      //             this.totalProduction = 0;
      //             this.totalSurplus = 0;
      //             if (pageData && pageData.length > 0) {
      //               pageData.forEach(element => {
      //                 if (element.bspc_data && element.bspc_data.length > 0) {
      //                   let total_production = 0
      //                   element.bspc_data.forEach(row => {
      //                     total_production += (row.quantity_of_breeder_seed_produced ? Number(row.quantity_of_breeder_seed_produced) : 0);
      //                   });
      //                   element['total_production'] = total_production;
      //                 } else {
      //                   element['total_production'] = 0;
      //                 }
      //                 this.totalIndentedQuantity += element.indent_quantity;
      //                 this.totalProduction += element['total_production'];
      //                 this.totalSurplus = Number(this.totalProduction - this.totalIndentedQuantity);
      //                 // this.totalSurplus = parseInt( this.totalSurplus );
      //                 console.log(" this.totalSurplus",  this.totalSurplus)

      //               });
      //             }

      //             this.varietyData = pageData;

      //           })
      //         });
      //       })
      //     });
      //   }


      // })
    }
  }

  onClear() {
    this.ngForm.controls['year_of_indent'].patchValue("");
    this.ngForm.controls['season'].patchValue("");
    this.ngForm.controls['crop_group'].patchValue("");
    this.ngForm.controls['crop_name'].patchValue("");
    this.selectCrop_group = '';
    this.crop_groups = '';
    this.disableBtn = false;
    this.dataToDisplay = []
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }
  download() {
    const name = 'submit-indents-breeder-seeds';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 192,
        scale: 4,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }
  // exportexcel(): void {
  //   /* pass here the table id */
  //   let element = document.getElementById('excel-table-data');
  //   const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

  //   /* generate workbook and add the worksheet */
  //   const wb: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  //   /* save to file */
  //   XLSX.writeFile(wb, this.fileName);

  // }
  
 

   exportexcel(): void {
  const element = document.getElementById('excel-table-data');
  if (!element) {
    console.error('❌ Table element not found!');
    return;
  }

  // Convert HTML table to worksheet
  const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
  const range = XLSX.utils.decode_range(ws['!ref']!);
  const colWidths: XLSX.ColInfo[] = [];

  // 🧮 Auto column width based on text length
  for (let C = range.s.c; C <= range.e.c; ++C) {
    let maxWidth = 10;
    for (let R = range.s.r; R <= range.e.r; ++R) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellRef];
      if (cell && cell.v) {
        const len = cell.v.toString().length;
        if (len > maxWidth) maxWidth = len;
      }
    }
    colWidths.push({ width: maxWidth + 3 });
  }
  ws['!cols'] = colWidths;

  // 🎨 Apply border + alignment + compute row height
  const rowHeights: { [key: number]: number } = {};

  for (let R = range.s.r; R <= range.e.r; ++R) {
    let maxLineCount = 1;
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellRef];
      if (!cell) continue;

      const borderStyle = {
        top: { style: 'thin', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left: { style: 'thin', color: { rgb: '000000' } },
        right: { style: 'thin', color: { rgb: '000000' } }
      };

      // Split by new lines or long text estimation
      const value = cell.v?.toString() || '';
      const lineCount = value.split(/\r?\n/).length + Math.floor(value.length / 35);
      if (lineCount > maxLineCount) maxLineCount = lineCount;

      // Default style
      cell.s = {
        border: borderStyle,
        alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      };
    }

    // Adjust row height (approx. 15 points per line)
    rowHeights[R] = Math.max(20, maxLineCount * 15);
  }

  ws['!rows'] = Object.keys(rowHeights).map(r => ({ hpt: rowHeights[+r] }));

  // 🧱 Apply heading style only to top two rows (0 and 1)
  const headerRows = [0, 1];
  for (const headerRow of headerRows) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: headerRow, c: C });
      const cell = ws[cellRef];
      if (cell) {
        cell.s = {
          ...cell.s,
          font: { bold: true, color: { rgb: '000000' }, sz: 12 },
          fill: { fgColor: { rgb: 'D9E1F2' } }, // light blue background
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
        };
      }
    }
  }

  // ❄️ Freeze after both heading rows
  ws['!freeze'] = { xSplit: 0, ySplit: 2 };

  // 📘 Create workbook and sheet
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Seed Report');

  // 💾 Download Excel
  XLSX.writeFile(wb, this.fileName);
}



 
  cropGroup(item: any) {
    this.cropGroupData = this.cropGroupDatasecond;
    this.ngForm.controls['crop_text'].setValue('',{emitEvent:false})
    this.crop_groups = item && item.name ? item.name : '';
    this.ngForm.controls['crop_group'].setValue(item && item.value ? item.value : '');
  }
  cgClick() {
    document.getElementById('crop_group').click();
  }
  cnClick() {
    document.getElementById('crop_name').click();
  }
  crop_name(item: any) {
    this.selectCrop_group = item && item.name ? item.name : '';
    this.ngForm.controls["name_text"].setValue("");
    this.ngForm.controls['crop_name'].setValue(item && item.value ? item.value : '')
  }
  cnclick() {
    document.getElementById('crop_name').click();
  }

  mergeArrays(arr1, arr2) {
    const mergedArray = arr1.map(item1 => {
      // Find the corresponding item in the second array based on multiple conditions
      const correspondingItem = arr2.find(item2 => {
        // Add your multiple conditions here for matching
        return item2.variety_id === item1.variety_id && item2.indent_of_breederseed_id === item1.id;
      });

      if (correspondingItem) {
        // Merge properties from both arrays
        return { ...item1, ...correspondingItem };
      } else {
        // If no corresponding item found in array2, return the item from array1 as is
        return { ...item1 };
      }
    });

    // Add items from array2 that don't exist in array1
    arr2.forEach(item2 => {
      const existingItem = arr1.find(item1 => item1.variety_id === item2.variety_id && item1.id === item2.indent_of_breederseed_id);
      if (!existingItem) {
        mergedArray.push({ ...item2 });
      }
    });

    return mergedArray;
  }

  forward() {
    if(this.usertType=='ICAR' || this.usertType=='HICAR'){
      
        Swal.fire({
        toast: false,
        icon: "question",
        title: "Are You Sure To Forward to Seed Division ?",
        position: "center",
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "No",
        customClass: {
          title: 'list-action-confirmation-title',
          actions: 'list-confirmation-action'
        }
      }).then(result => {
        if (result.isConfirmed) {
          let VarietId = []
          for (let data of this.dataToDisplay) {
            VarietId.push(data.variety_id)
      
          }
          let cropname = [];
      
          if (this.ngForm.controls['crop_name'].value && this.ngForm.controls['crop_name'].value.length > 0) {
      
            for (let data of this.ngForm.controls['crop_name'].value) {
      
              cropname.push(data && data.value ? data.value : '')
            }
          }
          const param = {
            VarietId: VarietId,
            user_type: this.usertType,
            year: this.ngForm.controls['year_of_indent'].value,
            season: this.ngForm.controls['season'].value,
            group_code: this.ngForm.controls['crop_group'].value,
            crop_code: cropname && cropname.length > 0 ? cropname : '',
            user_id: this.authUserId ? this.authUserId : ''
      
          }
          this.breederService.postRequestCreator('forward', null, param).subscribe(apiResponse => {
            if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code && apiResponse.EncryptedResponse.status_code == 200) {
              this.disableBtn = true
              Swal.fire({
                // toast: true,
                title: '<p style="font-size:25px;">Data Has Been Successfully Forwarded.</p>',
                icon: 'success',
                confirmButtonText:
                  'OK',
                confirmButtonColor: '#E97E15',
      
              })
            }
      
          })
        }

    })
  
  }
  else{
    Swal.fire({
      toast: false,
      icon: "question",
      title: "Are You Sure To Forward to ICAR ?",
      position: "center",
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      customClass: {
        title: 'list-action-confirmation-title',
        actions: 'list-confirmation-action'
      }
    }).then(result => {
      if (result.isConfirmed) {
        let VarietId = []
        for (let data of this.dataToDisplay) {
          VarietId.push(data.variety_id)
    
        }
        let cropname = [];
    
        if (this.ngForm.controls['crop_name'].value && this.ngForm.controls['crop_name'].value.length > 0) {
    
          for (let data of this.ngForm.controls['crop_name'].value) {
    
            cropname.push(data && data.value ? data.value : '')
          }
        }
        const param = {
          VarietId: VarietId,
          user_type: this.usertType,
          year: this.ngForm.controls['year_of_indent'].value,
          season: this.ngForm.controls['season'].value,
          group_code: this.ngForm.controls['crop_group'].value,
          crop_code: cropname && cropname.length > 0 ? cropname : '',
          user_id: this.authUserId ? this.authUserId : ''
    
        }
        this.breederService.postRequestCreator('forward', null, param).subscribe(apiResponse => {
          if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code && apiResponse.EncryptedResponse.status_code == 200) {
            this.disableBtn = true
            Swal.fire({
              // toast: true,
              title: '<p style="font-size:25px;">Data Has Been Successfully Forwarded.</p>',
              icon: 'success',
              confirmButtonText:
                'OK',
              confirmButtonColor: '#E97E15',
    
            })
          }
    
        })
      }

  })
  }

  }
  calculateSum(number) {
    let sum = 0;
    let myNums = [];
    myNums.push(number)
    if (myNums && myNums.length > 0) {

      for (let i = 0; i < myNums.length; i++) {
        sum += myNums[i];
      }
      return sum
    } else {
      return number;
    }
    // this.sum = this.jsonData.reduce((total, item) => total + item.value, 0);
  }
  parseFloat(item){
    return parseFloat(item)
  }
}
