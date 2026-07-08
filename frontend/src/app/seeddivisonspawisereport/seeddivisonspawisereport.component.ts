import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { BreederService } from 'src/app/services/breeder/breeder.service';
import { RestService } from 'src/app/services/rest.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
// import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { IndenterService } from 'src/app/services/indenter/indenter.service';
import { MasterService } from 'src/app/services/master/master.service';

@Component({
  selector: 'app-seeddivisonspawisereport',
  templateUrl: './seeddivisonspawisereport.component.html',
  styleUrls: ['./seeddivisonspawisereport.component.css']
})
export class SeeddivisonspawisereportComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'Submitted-Indents-of-Breeder-Seed-spa-wise.xlsx';

  yearsData: any;
  seasonData: any;
  cropGroupData: any;
  cropData: any;
  crop_groups;
  cropListData
  selectCrop_group;
  crop_name_list=[]
  dropdownSettings: IDropdownSettings = {};
  dropdownSettingsCrop: IDropdownSettings = {};
  varietyData: any;
  totalIndentedQuantity: any;
  totalProduction: any;
  totalSurplus: any;
  spa_names

  selectedYear: any;
  selectedCropGroup: any;
  selectedCropName: any;
  today = new Date();

  indentData: any;
  cropGroupDataSecond: any;
  selectCrop_name: any;
  isCropName = false;
  cropDataSecond: any;
  yearOfIndent: any;
  seasonList: any;
  cropGroupList: any;
  cropTypeList: any;
  cropVarietList: any;
  state_cultivation
  cropGroupListArr = [];
  dataArr = [];
  finalData: any[];
  selectCrop_variety: any;
  variety_names: any;
  enableTable = false;
  spaName: any;
  cropList=[];
  cropDataList: any[];
  cropVarietListSecond: any;
  cropNameArr: any;
  spa_namesArr: any;
  

  constructor(private breederService: BreederService,
    private fb: FormBuilder,
    private service: SeedServiceService,
    private router: Router,
    private indentorService: IndenterService,
    private masterService: MasterService,
  ) {
    this.ngForm = this.fb.group({
      year_of_indent: [''],
      season: [''],
      crop_group: [''],
      crop_name: [''],
      crop_type: [''],
      crop_text: [''],
      name_text: [''],
      variety_name_text: [''],
      variety_name: [''],
      spa_name: [''],   


    });
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log(newValue)
        this.cropGroupData = this.cropGroupDataSecond
        let response = this.cropGroupData.filter(x => x.name.toLowerCase().startsWith(newValue.toLowerCase()))
        this.cropGroupData = response
      }
      else {
        // this.getCropGroupList(this.ngForm.controls['season'].value)
      }
    });

    this.ngForm.controls['name_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log(newValue)
        this.cropData = this.cropDataSecond;
        let response = this.cropData.filter(x => x.name.toLowerCase().startsWith(newValue.toLowerCase()))
        this.cropData = response
      }
      else {

      }
    });
    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getIndentorSpaSeason(newValue)
        this.ngForm.controls['season'].patchValue("");
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.ngForm.controls['variety_name'].setValue('');
        this.ngForm.controls['crop_type'].setValue('');
        this.ngForm.controls['spa_name'].setValue('');
        this.spa_names=''
      }

    });
    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getIndentorCropType(newValue)
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.ngForm.controls['variety_name'].setValue('');
        this.ngForm.controls['crop_type'].setValue('');
        this.ngForm.controls['spa_name'].setValue('');
        this.spa_names=''
      }
    });

    this.ngForm.controls['crop_type'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getIndentorVariety(newValue)
        this.ngForm.controls['crop_group'].patchValue("");
        this.ngForm.controls['crop_name'].patchValue("");
        this.ngForm.controls['variety_name'].setValue('');
        this.ngForm.controls['spa_name'].setValue('');
        this.spa_names=''
      }
    });

    this.ngForm.controls['spa_name'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.getIndentorCrop(newValue)    
      }
    });
  }

  ngOnInit(): void {
    this.yearsData = [];
    this.getIndentorSpaYear()
    this.dropdownSettings = {
      idField: 'id',
      // idField: 'item_id',
      textField: 'agency_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      // itemsShowLimit: 2,
      limitSelection: -1,
    };
  
    this.dropdownSettingsCrop = {
      idField: 'id',
      // idField: 'item_id',
      textField: 'agency_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      // itemsShowLimit: 2,
      limitSelection: -1,
    };


  }
  

  getFinancialYear(year) {
    let arr = []
    arr.push(String(parseInt(year)))
    let last2Str = String(parseInt(year)).slice(-2)
    let last2StrNew = String(Number(last2Str) + 1);
    arr.push(last2StrNew)
    return arr.join("-");
  }


  onSearch() {
    if ((!this.ngForm.controls["year_of_indent"].value && !this.ngForm.controls["season"].value && !this.ngForm.controls["crop_type"].value)) {
      Swal.fire({
        toast: false,
        icon: "error",
        title: "Please Select Something ",
        position: "center",
        showConfirmButton: false,
        timer: 3000,
        showCancelButton: false,

        customClass: {
          title: 'list-action-confirmation-title',
          actions: 'list-confirmation-action'
        }
      })

      return;
    }
    if ((!this.ngForm.controls["season"].value && !this.ngForm.controls["crop_type"].value)) {
      Swal.fire({
        toast: false,
        icon: "error",
        title: "Please Select Season And Crop Type",
        position: "center",
        showConfirmButton: false,
        timer: 3000,
        showCancelButton: false,

        customClass: {
          title: 'list-action-confirmation-title',
          actions: 'list-confirmation-action'
        }
      })

      return;
    }
    if ((!this.ngForm.controls["crop_type"].value)) {
      Swal.fire({
        toast: false,
        icon: "error",
        title: "Please Select Crop Type ",
        position: "center",
        showConfirmButton: false,
        timer: 3000,
        showCancelButton: false,

        customClass: {
          title: 'list-action-confirmation-title',
          actions: 'list-confirmation-action'
        }
      })

      return;
    }


    else {
      let searchObject = {};
      this.selectedYear = 'NA';
      this.selectedCropGroup = 'NA';
      this.selectedCropName = 'NA';
      let spa_name = this.ngForm.controls['spa_name'].value;
      let crop_name = this.ngForm.controls['crop_name'].value;
      let spanName = [];      
      let cropNameArr = [];      
      this.enableTable = true;
      for (let i in spa_name) {
        spanName.push(spa_name && spa_name[i] && spa_name[i].id ? spa_name[i].id : '')
      }
      for (let i in crop_name) {
        cropNameArr.push(crop_name && crop_name[i] && crop_name[i].id ? crop_name[i].id : '')
      }
      
      const param = {
        search: {
          year: this.ngForm.controls["year_of_indent"].value,
          season: this.ngForm.controls["season"].value,
          crop_type: this.ngForm.controls['crop_type'].value,
          spa_name: spanName && (spanName.length>0)? spanName :'',
          crop_codes:this.ngForm.controls['crop_name'].value,  
          type:'seeddivision'       
        }
      }
      this.cropNameArr= this.selectCrop_group ?  this.selectCrop_group  :'';
      this.spa_namesArr = spa_name 
     console.log(this.cropNameArr,'this.cropNameArr')
      this.masterService.postRequestCreator('getIndentorSpaWiseBreederSeedIndentor', null, param).subscribe(data => {
        let agencyArr = [];
        let cropName = [];
        let arr = [];
        let res = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : '';
        for (let i in res) {
          agencyArr.push(res && res[i] && res[i].agency_name ? res[i].agency_name : '')
          agencyArr = [...new Set(agencyArr)]
        }
        for (let i in res) {
          cropName.push(res && res[i] && res[i].crop_name ? res[i].crop_name : '')
          cropName = [...new Set(cropName)]
        }


        const toal_weight = res.reduce((a, {agency_name, indent_quantity}) => (a[agency_name] = (a[agency_name] || 0) + +indent_quantity, a), {});
        let weight = Object.values(toal_weight);

        const sums = {};

        res.forEach(item => {
          if (sums[item.indent_quantity]) {
            sums[item.indent_quantity] += item.value;
          } else {
            sums[item.indent_quantity] = item.value;
          }
        });
        
        const crop_name = res.reduce((a, { crop_name, indent_quantity }) => (a[crop_name] = (a[crop_name] || 0) + +indent_quantity, a), {});
        let crop_nameArr = Object.values(crop_name);

        var sum = 0;

        // Running the for loop
        crop_nameArr.forEach((element: any) => {
          sum = sum + element;


        });

        let totalWeightArr = [];
        for (let i in weight) {
          totalWeightArr.push({
            'total_weight': weight[i]

          })
        }
        let i = 0;
        let newObj = [];

       
        this.finalData = res; 
        for(let index of this.finalData){
          let sum=0
          for(let j of  index.crops){
            j.variety_count=j.varieties.length
          for(let value of j.varieties){
            sum+= value.indent_qunatity;
            index.total_indent= sum


          }

          }          
        }
      })


      this.varietyData = [];
      const pageData = []
    }
  }

  sumArray(a, b) {
    var c = [];
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      c.push((a[i] || 0) + (b[i] || 0));
    }
    return c;
  }


  clear() {
    this.ngForm.controls['year_of_indent'].patchValue("");
    this.ngForm.controls['season'].patchValue("");
    this.ngForm.controls['crop_group'].patchValue("");
    this.ngForm.controls['crop_name'].patchValue("");
    this.ngForm.controls['variety_name'].setValue('');
    this.ngForm.controls['crop_type'].setValue('');
    this.ngForm.controls['spa_name'].setValue('');
    this.seasonList=[];
    this.cropTypeList=[];
    this.cropNameArr='';
    this.spa_namesArr=[]
    this.selectCrop_group='';
    this.cropVarietList=[]



    this.spa_names=''
    this.variety_names = '';
    this.enableTable = false;

    this.isCropName = false;

    this.varietyData = []
    this.selectedYear = '';
    this.selectedCropGroup = '';
    this.selectedCropName = '';
    this.finalData = []
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  onclick = function (event) {
    if (!event.target.matches('.dropbtn')) {
      var dropdowns = document.getElementsByClassName("dropdown-content");
      var i;
      for (i = 0; i < dropdowns.length; i++) {
        var openDropdown = dropdowns[i];
        if (openDropdown.classList.contains('show')) {
          openDropdown.classList.remove('show');
        }
      }
    }
  }

  // exportexcel(): void {
  //   let element = document.getElementById('excel-tables');
  //   const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

  //   const wb: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  //   XLSX.writeFile(wb, this.fileName);

  // }

  
 

   exportexcel(): void {
  const element = document.getElementById('excel-tables');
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



 

  download() {
    const name = 'Submitted-Indents-of-Breeder-Seed-(SPA Wise)-report';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      margin: [10, 5, 0, 5],
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        text:'submit indent',
        dpi: 300,
        scale: 1,
        // width:50px,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }
  cgClick() {
    document.getElementById('crop_group').click();
  }
  cropGroup(item: any) {
    this.ngForm.controls['crop_text'].setValue('')
    this.crop_groups = item && item.name ? item.name : '';

    this.ngForm.controls['crop_group'].setValue(item && item.value ? item.value : '');

  }
  cnclick() {
    document.getElementById('crop_name').click();
  }
  crop_name(item: any) {
    this.selectCrop_group = item && item.crop_name ? item.crop_name : '';
    this.ngForm.controls['crop_name'].setValue(item && item.id ? item.id : '')
  console.log(this.ngForm.controls['crop_name'].value ,'item',item)
  }
  getIndentorSpaYear() {
    const data = localStorage.getItem('BHTCurrentUser');
    const userData = JSON.parse(data)
    const param ={
      user_id:userData.id,
      search:{
        type:"seeddivision"
      }
    }
    this.masterService.postRequestCreator('get-indentor-year-list-second-indentor', null, param).subscribe(data => {
      this.yearOfIndent = data && data.EncryptedResponse && data.EncryptedResponse.data
    })
  }
  getIndentorSpaSeason(newValue) {
    const param = {
      search: {
        year: newValue,
        type:"seeddivision"
      }
    }
    this.masterService.postRequestCreator('get-indentor-season-list-second-indentor', null, param).subscribe(data => {
      this.seasonList = data && data.EncryptedResponse && data.EncryptedResponse.data
    })
  }
  getIndentorCropGroup(newValue) {
    const param = {
      // search:{
      //   season:newValue,
      //   year:this.ngForm.controls['year_of_indent'].value
      // }
      search: {
        crop_type: newValue,
        season: this.ngForm.controls['season'].value,
        year: this.ngForm.controls['year_of_indent'].value,
        type:"seeddivision"
      }
    }
    this.indentorService.postRequestCreator('get-indentor-cropGroup-list', null, param).subscribe(data => {
      this.cropGroupList = data && data.EncryptedResponse && data.EncryptedResponse.data;



    })
  }
  getIndentorCropType(newValue) {
    const param = {
      search: {
        season: newValue,
        year: this.ngForm.controls['year_of_indent'].value,
        type:"seeddivision"
      }
    }
    this.masterService.postRequestCreator('getindentorCropTypelistSecondIndentor', null, param).subscribe(data => {
      this.cropTypeList = data && data.EncryptedResponse && data.EncryptedResponse.data
    })
  }

  getIndentorVariety(newValue) {
    console.log('new', newValue)
    const param = {
      search: {
        crop_type: this.ngForm.controls['crop_type'].value,
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        type:"seeddivision"
      }
    }
    this.masterService.postRequestCreator('getIndentorSpaNameBreederSeedIndentor', null, param).subscribe(data => {
      this.cropVarietListSecond = data && data.EncryptedResponse && data.EncryptedResponse.data;    
      this.cropVarietListSecond = this.cropVarietListSecond.filter((arr, index, self) =>
    index === self.findIndex((t) => (t.agency_name === arr.agency_name )))
   
    })
    let spaNameList=[]
  }
  getIndentorCrop(newValue) {
    ;let spaName=[]
    for(let value of newValue){
      spaName.push(value.id)

    }
    this.cropVarietList=[]
    const param = {
      search: {
        crop_type: this.ngForm.controls['crop_type'].value,
        year: this.ngForm.controls['year_of_indent'].value,
        season: this.ngForm.controls['season'].value,
        type:"seeddivision",
        spaName:spaName && spaName.length>0 ?spaName:'',        
      }
    }
    this.masterService.postRequestCreator('getindentorCroplistindentor', null, param).subscribe(data => {
      let res = data && data.EncryptedResponse && data.EncryptedResponse.data;
      this.cropList=[]
      res.forEach(element => {
        const temp={
          crop_name:element.crop_name,
          id:element.crop_code,
        }
        this.cropList.push(temp)
      });
      this.cropVarietList = this.cropList

      console.log("this.cropVarietList",this.cropList);
    //   this.cropVarietList = this.cropVarietList.filter((arr, index, self) =>
    // index === self.findIndex((t) => (t.agency_name === arr.agency_name )))
   
    })
    let spaNameList=[]
  }

  varietyNames(data) {
    this.spa_names =data && data.agency_detail && data.agency_detail.agency_name ? data.agency_detail.agency_name :'';
    this.ngForm.controls['spa_name'].setValue(data && data.agency_detail && data.agency_detail.user_id ? data.agency_detail.user_id :'')
  }
  cvClick() {
    document.getElementById('spa_name').click();
  }
  createNestedJSONById(mainArray, nestedArray, idKey, nestedKey) {
    return mainArray.reduce((result, item) => {
      const nestedItems = nestedArray.filter(nestedItem => nestedItem[idKey] === item[idKey] && nestedItem['variety_name'] === item['variety_name']);
      if (nestedItems.length > 0) {
        item[nestedKey] = nestedItems;
      }
      result.push(item);
      return result;
    }, []);
  }
  getCropNamefrommlist(crop){
    console.log(crop)
    let temp=[]
    crop.forEach(obj=>{
      if(obj.crop_name){
        temp.push(obj.crop_name)
      }
    })
    return temp.toString().length>30 ? temp.toString().substring(0,30) + '...':temp.toString();  
  }
  getSpafrommlist(item){
    let temp=[]
    item.forEach(obj=>{
      if(obj.agency_name){
        temp.push(obj.agency_name)
      }
    })
    return temp.toString().length>30 ? temp.toString().substring(0,30) + '...':temp.toString();  
  }  
}
