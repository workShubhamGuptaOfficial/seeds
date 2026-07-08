import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-cs-distribution-seed-division',
  templateUrl: './cs-distribution-seed-division.component.html',
  styleUrls: ['./cs-distribution-seed-division.component.css']
})
export class CsDistributionSeedDivisionComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  ngForm!: FormGroup;
  fileName = 'CS distribution.xlsx';

 



//========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsState:IDropdownSettings={};
  inventoryYearData: any = [];
  seasonList: any = [];
  cropDropdownList: any=[];
  varietyData:any=[];
  enableTable:any=[];
  row:any=[];
  stateList:any=[];




  //========================================================== Global variable end ====================================================//


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
    private http: HttpClient
  ) {


    this.dropdownSettingsYear = {
      idField: 'id',
      textField: 'year_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeason = {
      idField: 'id',
      textField: 'season_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.dropdownSettingsState = {
      idField: 'id',
      textField: 'state_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };


    
    this.dropdownSettingsCropList = {
      idField: 'id',
      textField: 'crop_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.ngForm = this.fb.group({
      year_of_indent: ['',Validators.required],
      season: ['',Validators.required],
      state_name:['',Validators.required],
      crop_name: [''],
    });
  }
  
  ngOnInit(): void {
    this.getAllYear();
    // this.getAllSeason();
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year   = this.ngForm.get('year_of_indent')?.value;
          this.getAllSeason(year);
      });

       this.ngForm.get('season')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
          const season = this.ngForm.get('season')?.value;
          const year   = this.ngForm.get('year_of_indent')?.value;

          this.getAllStateByYearSeason(year,season);
      });


    this.ngForm.get('state_name')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year   = this.ngForm.get('year_of_indent')?.value;
        const state   = this.ngForm.get('state_name')?.value;

        this.getAllCropBySeasonStateAndYear(season, year,state);
      });

     


  }


  getAllYear(){
    this.zsrmServiceService.getRequestCreator('get-all-cs-distribution-seed-division-year').subscribe({
      next:(res=>{
        this.inventoryYearData=res.data;  
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllSeason(year:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[]
    }
    this.ngForm.get('season')?.reset();
     this.ngForm.get('state_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-cs-distribution-seed-division-season-by-year',null,payload).subscribe({
      next:(res=>{
        this.seasonList=res.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  

  getAllStateByYearSeason(year:any,season:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      season:season?season.map(((item:any)=>item.id)):[]
    }
    this.ngForm.get('state_name')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this.zsrmServiceService.postRequestCreator('get-all-cs-quality-seed-division-state-by-season-year',null,payload).subscribe({
      next:(res=>{
        this.stateList=res.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }


  getAllCropBySeasonStateAndYear(season:any,year:any,state:any){
    const payload={
      year:year ?year.map((item:any)=>item.id):[],
      season:season ?season.map((item:any)=>item.id):[],
      state:state ?state.map((item:any)=>item.id):[]
    }
   this.ngForm.get('crop_name')?.reset();
    this.cropDropdownList=[];

    this.zsrmServiceService.postRequestCreator('get-cs-distribution-seed-division-crop-by-season-state-and-year',null,payload).subscribe({
      next:(res=>{
        this.cropDropdownList=res.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })

  }

  getDataByYearSeasonStateAndCrop(season:any,year:any,state:any,crop:any){
    const payload={
      season:season?season.map((item:any)=>item.id):[],
      year:year?year.map((item:any)=>item.id):[],
      crop:crop?crop.map((item:any)=>item.id):[],
      state:state?state.map((item:any)=>item.id):[]
    }

     this.zsrmServiceService.postRequestCreator('get-cs-distribution-seed-division-by-year-season-state-crop',null,payload).subscribe({
      next:(res=>{
        this.row=res;
      }),
      error:(err=>{ 
        console.log(err)
      })
    })



  }

  onSearch(){
    if ((!this.ngForm.controls["year_of_indent"].value)) {
        Swal.fire({
          title: '<p style="font-size:25px;">Please Select Something.</p>',
          icon: 'error',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        })

        return;
      }
      if ((!this.ngForm.controls["season"].value)) {
        Swal.fire({
          title: '<p style="font-size:25px;">Please Select Season.</p>',
          icon: 'error',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        })

        return;
      }

      else {
        const season = this.ngForm.get('season')?.value;
        const year   = this.ngForm.get('year_of_indent')?.value;
        const crop  = this.ngForm.get('crop_name')?.value;
        const state  = this.ngForm.get('state_name')?.value;
        this.getDataByYearSeasonStateAndCrop(season, year,state,crop);
    }
  }
  get isClearDisabled(): boolean {
  const { season, year_of_indent, crop_name } = this.ngForm.value;

  return !(
    this.hasValue(season) ||
    this.hasValue(year_of_indent) ||
    this.hasValue(crop_name)
  );
}
private hasValue(value: any): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return value !== null && value !== undefined && value !== '';
}




  clear() {
    this.ngForm.reset();
    const season = this.ngForm.get('season')?.value ;
    const year   = this.ngForm.get('year_of_indent')?.value;
    const crop  = this.ngForm.get('crop_name')?.value;
    const state  = this.ngForm.get('state_name')?.value;
     this.getDataByYearSeasonStateAndCrop(season, year,state,crop);
  }









  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

exportexcel(): void {
  const element = document.getElementById('cs-distribution-download-excel-tables');
  const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-GB');
  XLSX.utils.sheet_add_aoa(ws, [[]], { origin: 'A1' });
  XLSX.utils.sheet_add_aoa(
    ws,
    [[` CS Distribution (Variety-wise) | Date: ${dateStr} | Unit:Quintal`]],
    { origin: 'A1' }
  );
  ws['!merges'] = ws['!merges'] || [];
  ws['!merges'].push({
    s: { r: 0, c: 0 },
    e: { r: 0, c: 20 } 
  });
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, this.fileName);
}


  download() {
    const name = 'Crop-wise-srp-report';
    const element = document.getElementById('excel-table');
    const options = {
      filename: `${name}.pdf`,
      margin: [10, 3, 3, 3],

      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        dpi: 300,
        scale: 2,
        // width:50px,
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }




}
