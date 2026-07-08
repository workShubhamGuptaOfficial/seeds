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
import jsPDF from 'jspdf'; 
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-details-of-disposal-seed-report',
  templateUrl: './details-of-disposal-seed-report.component.html',
  styleUrls: ['./details-of-disposal-seed-report.component.css']
})
export class DetailsOfDisposalSeedReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  ngForm!: FormGroup;
  fileName = 'NSR Details of Disposal of Seed Report';

 



//========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsImplementingList: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsSeedClass:IDropdownSettings={};
  dropdownSettingsVarietyList:IDropdownSettings={};

  dropdownSettingsDistrictList:IDropdownSettings={};
  dropdownSettingsCityList:IDropdownSettings={};

  inventoryYearData: any = [];
  seasonList: any = [];
  varietyList:any=[];
  seedClassList:any=[ ];
  cropDropdownList: any=[];
  varietyData:any=[];
  enableTable:any=[];
  row:any=[];
  districtList:any=[];
  cityList:any=[];

    loginUserType:any=null;
   implementingAgencyList:any=[];


  //========================================================== Global variable end ====================================================//


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
    private http: HttpClient
  ) {
      this.loginUserType = JSON.parse(localStorage.getItem('BHTCurrentUser'))?.user_type;
    this.dropdownSettingsImplementingList={
       idField: 'id',
      textField: 'user_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    }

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
    this.dropdownSettingsSeedClass = {
      idField: 'id',
      textField: 'seed_name',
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

    this.dropdownSettingsVarietyList={
      idField: 'id',
      textField: 'variety_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    }

    
    this.dropdownSettingsDistrictList={
      idField: 'id',
      textField: 'district_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    }

    this.dropdownSettingsCityList={
      idField: 'id',
      textField: 'city_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    }


    this.ngForm = this.fb.group({
      year_of_indent: ['',Validators.required],
      implementing_agency: [
        '',
        this.loginUserType == 'SD'
          ? Validators.required
          : []
      ],
      seed_class:['',Validators.required],
      season: ['',Validators.required],
      crop_code: ['',Validators.required],
      variety_code:['',Validators.required],
      district_code:['',Validators.required],
      city_code:['',Validators.required]
    });
  }
  
ngOnInit(): void {

  this.getAllYear();
  this.ngForm.get('year_of_indent')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((year) => {

      // SD USER
      if (this.loginUserType == 'SD') {

        this.resetFields([
          'implementing_agency',
          'seed_class',
          'season',
          'crop_code',
          'variety_code',
          'district_code',
          'city_code'
        ]);

        this.getAllImplementingAgency(year);

      }
      else {

        this.resetFields([
          'seed_class',
          'season',
          'crop_code',
          'variety_code',
          'district_code',
          'city_code'
        ]);

        this.getAllSeedClass(year,null);

      }

    });

  this.ngForm.get('implementing_agency')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((implementing_agency) => {

      if (this.loginUserType != 'SD') {
        return;
      }

      const year =
        this.ngForm.get('year_of_indent')?.value;

      this.resetFields([
        'seed_class',
        'season',
        'crop_code',
        'variety_code',
        'district_code',
        'city_code'
      ]);

      this.getAllSeedClass(
        year,
        implementing_agency
      );

    });

  this.ngForm.get('seed_class')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((seed_class) => {

      const year =
        this.ngForm.get('year_of_indent')?.value;

      const implementing_agency =
        this.ngForm.get('implementing_agency')?.value;

      this.resetFields([
        'season',
        'crop_code',
        'variety_code',
        'district_code',
        'city_code'
      ]);

      this.getAllSeason(
        year,
        seed_class,
        implementing_agency
      );

    });
  this.ngForm.get('season')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((season) => {

      const year =
        this.ngForm.get('year_of_indent')?.value;

      const seed_class =
        this.ngForm.get('seed_class')?.value;

      const implementing_agency =
        this.ngForm.get('implementing_agency')?.value;

      this.resetFields([
        'crop_code',
        'variety_code',
        'district_code',
        'city_code'
      ]);

      this.getAllCropBySeasonAndYear(
        season,
        year,
        seed_class,
        implementing_agency
      );

    });

  this.ngForm.get('crop_code')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((crop_code) => {

      const year =
        this.ngForm.get('year_of_indent')?.value;

      const seed_class =
        this.ngForm.get('seed_class')?.value;

      const season =
        this.ngForm.get('season')?.value;

      const implementing_agency =
        this.ngForm.get('implementing_agency')?.value;

      this.resetFields([
        'variety_code',
        'district_code',
        'city_code'
      ]);

      this.getAllVariety(
        season,
        year,
        seed_class,
        crop_code,
        implementing_agency
      );

    });

  this.ngForm.get('variety_code')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((variety_code) => {

      const crop_code =
        this.ngForm.get('crop_code')?.value;

      const year =
        this.ngForm.get('year_of_indent')?.value;

      const seed_class =
        this.ngForm.get('seed_class')?.value;

      const season =
        this.ngForm.get('season')?.value;

      const implementing_agency =
        this.ngForm.get('implementing_agency')?.value;

      this.resetFields([
        'district_code',
        'city_code'
      ]);

      this.getAllDistrict(
        season,
        year,
        seed_class,
        crop_code,
        variety_code,
        implementing_agency
      );

    });

  this.ngForm.get('district_code')?.valueChanges
    .pipe(debounceTime(300))
    .subscribe((district_code) => {
      const crop_code =
        this.ngForm.get('crop_code')?.value;
      const year =
        this.ngForm.get('year_of_indent')?.value;
      const seed_class =
        this.ngForm.get('seed_class')?.value;
      const season =
        this.ngForm.get('season')?.value;
      const variety_code =
        this.ngForm.get('variety_code')?.value;
      const implementing_agency =
        this.ngForm.get('implementing_agency')?.value;
      this.resetFields([
        'city_code'
      ]);
      this.getAllCity(
        season,
        year,
        seed_class,
        crop_code,
        variety_code,
        district_code,
        implementing_agency
      );

    });

}

resetFields(fields: string[]) {

  fields.forEach(field => {

    this.ngForm.get(field)?.reset(
      null,
      { emitEvent: false }
    );

  });

}



  getAllYear(){
    this.zsrmServiceService.getRequestCreator('get-delt-disposal-year').subscribe({
      next:(res=>{
        this.inventoryYearData=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllImplementingAgency(year:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[]
    };
    this.zsrmServiceService.postRequestCreator('get-disposal-implementing-agency-by-year',null,payload).subscribe({
      next:(res=>{
        this.implementingAgencyList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

   getAllSeedClass(year:any,implementing_agency){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
       implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    };
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-seedclass',null,payload).subscribe({
      next:(res=>{
        this.seedClassList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllSeason(year:any,seed_class:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      seed_class:seed_class?seed_class.map((item:any)=>item.id):[],
       implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    }
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-season',null,payload).subscribe({
      next:(res=>{
        this.seasonList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllCropBySeasonAndYear(season:any,year:any,seed_class:any,implementing_agency:any){
    const payload={
      year:year ?year.map((item:any)=>item.id):[],
      season:season ?season.map((item:any)=>item.id):[],
      seed_class: seed_class?seed_class.map((item:any)=>item.id):[],
       implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    }
    this.cropDropdownList=[];
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-crop',null,payload).subscribe({
      next:(res=>{
        this.cropDropdownList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })

  }

  getAllVariety(season:any,year:any,seed_class:any,crop_code:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      seed_class:seed_class?seed_class.map((item:any)=>item.id):[],
      season:season?season.map((item:any)=>item.id):[],
      crop_code:crop_code?crop_code?.map((item:any)=>item.id):[],
       implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    };
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-variety',null,payload).subscribe({
      next:(res=>{
        this.varietyList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllDistrict(season:any,year:any,seed_class:any,crop_code:any,variety_code:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      seed_class:seed_class?seed_class.map((item:any)=>item.id):[],
      season:season?season.map((item:any)=>item.id):[],
      crop_code:crop_code?crop_code?.map((item:any)=>item.id):[],
      variety_code:variety_code?variety_code.map((item:any)=>item.id):[],
       implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    };
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-district',null,payload).subscribe({
      next:(res=>{          
        this.districtList=res.Response.data;
      }),

      error:(err=>{
        console.log(err)
      })
    })
  }

  getAllCity(season:any,year:any,seed_class:any,crop_code:any,variety_code:any,district_code:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      seed_class:seed_class?seed_class.map((item:any)=>item.id):[],
      season:season?season.map((item:any)=>item.id):[],
      crop_code:crop_code?crop_code?.map((item:any)=>item.id):[],
      variety_code:variety_code?variety_code.map((item:any)=>item.id):[],
      district_code:district_code?district_code.map((item:any)=>item.id):[],
      implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    };
    this.zsrmServiceService.postRequestCreator('get-delt-disposal-city',null,payload).subscribe({
      next:(res=>{
        this.cityList=res.Response.data;
      }),

      error:(err=>{
        console.log(err)
      })
    })
  }



  getReportData(year:any,seed_class:any,season:any,crop_code:any,variety_code:any,district_code:any,city_code:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      seed_class:seed_class?seed_class.map((item:any)=>item.id):[],
      season:season?season.map((item:any)=>item.id):[],
      crop_code:crop_code?crop_code.map((item:any)=>item.id):[],
      variety_code:variety_code?variety_code.map((item:any)=>item.id):[],
      district_code:district_code?district_code.map((item:any)=>item.id):[],
      city_code:city_code?city_code.map((item:any)=>item.id):[],
      implementing_agency:implementing_agency?implementing_agency.map((item:any)=>item.id):[],
    }

     this.zsrmServiceService.postRequestCreator('get-delt-disposal-report',null,payload).subscribe({
      next:(res=>{
        this.row=res.Response.data;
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
         const crop_code = this.ngForm.get('crop_code')?.value;
          const year   = this.ngForm.get('year_of_indent')?.value;
          const seed_class=this.ngForm.get('seed_class')?.value; 
          const season = this.ngForm.get('season')?.value;
          const variety_code = this.ngForm.get('variety_code')?.value;
          const district_code = this.ngForm.get('district_code')?.value;
           const city_code = this.ngForm.get('city_code')?.value;
           const implementing_agency = this.ngForm.get('implementing_agency')?.value;
          this.getReportData(year,seed_class,season,crop_code,variety_code,district_code,city_code,implementing_agency);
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
     const crop_code = this.ngForm.get('crop_code')?.value;
      const year   = this.ngForm.get('year_of_indent')?.value;
      const seed_class=this.ngForm.get('seed_class')?.value; 
      const season = this.ngForm.get('season')?.value;
      const variety_code = this.ngForm.get('variety_code')?.value;
      const district_code = this.ngForm.get('district_code')?.value;
      const city_code = this.ngForm.get('city_code')?.value;
      const implementing_agency = this.ngForm.get('implementing_agency')?.value;
      this.getReportData(year,seed_class,season,crop_code,variety_code,district_code,city_code,implementing_agency);
  }









  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
      const element = document.getElementById('nsr-download-disposal-table');
      if (!element) {
        console.error('Table not found');
        return;
      }
      const today = new Date();
      const dateStr = today.toLocaleDateString('en-GB');
      const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element, {
        origin: 'A2',
        raw: true
      });
  
      XLSX.utils.sheet_add_aoa(
        ws,
        [[`NSR Details of Disposal of Seed Report | Date: ${dateStr}`]],
        { origin: 'A1' }
      );
  
      const range = XLSX.utils.decode_range(ws['!ref']!);
      const totalCols = range.e.c;
  
      ws['!merges'] = [
        {
          s: { r: 0, c: 0 },
          e: { r: 0, c: totalCols }
        }
      ];
      ws['!cols'] = [
        { wch: 10 },{ wch: 15 },{ wch: 12 },{ wch: 15 },{ wch: 20 },{ wch: 20 },
        { wch: 15 },{ wch: 12 },{ wch: 20 },{ wch: 25 },{ wch: 25 }
      ];
      for (let row = 2; row <= range.e.r; row++) {
        const cellRef = XLSX.utils.encode_cell({
          r: row,
          c: 0 
        });
        if (ws[cellRef] && ws[cellRef].v != null) {
          const value = String(ws[cellRef].v).trim();
  
          if (/^\d{4}-\d{2}$/.test(value)) {
            ws[cellRef] = {
              t: 's',
              v: value
            };
          }
        }
      }
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'NSR Report');
     XLSX.writeFile(wb, this.fileName+'.xlsx' || 'NSR_Details_of_disposal_Report.xlsx');
  }

 download() {
         const table = document.querySelector(
           '#nsr-download-disposal-table table'
         ) as HTMLTableElement;
         if (!table) {
           console.error('Table not found');
           return;
         }
         const pdf = new jsPDF('landscape', 'mm', 'a3');
         const pageWidth = pdf.internal.pageSize.getWidth();
         pdf.setFillColor(150, 56, 20);
         pdf.rect(0, 0, pageWidth, 18, 'F');
         pdf.setTextColor(255, 255, 255);
         pdf.setFont('helvetica', 'bold');
         pdf.setFontSize(16);
     
         pdf.text(
           'NSR Details of Disposal of Seed Report',
           pageWidth / 2,
           11,
           { align: 'center' }
         );
     
         autoTable(pdf, {
           html: table,
           startY: 25,
           theme: 'grid',
           showFoot: 'lastPage',
           styles: {
             fontSize: 8,
             cellPadding: 2,
             lineWidth: 0.1,
             lineColor: [200, 200, 200],
             overflow: 'linebreak',
             valign: 'middle'
           },
     
           headStyles: {
             fillColor: [233, 126, 21], // #E97E15
             textColor: [255, 255, 255],
             fontStyle: 'bold',
             halign: 'center',
             valign: 'middle',
             lineColor: [255, 255, 255],
             lineWidth: 0.5
           },
     
           footStyles: {
             fillColor: [245, 245, 245], // #f5f5f5
             textColor: [0, 0, 0],
             fontStyle: 'bold',
             lineColor: [180, 180, 180],
             lineWidth: 0.5
           },
     
           didParseCell: function (data) {
             if (data.section === 'head') {
               data.cell.styles.fillColor = [233, 126, 21];
               data.cell.styles.textColor = [255, 255, 255];
               data.cell.styles.lineColor = [255, 255, 255];
               data.cell.styles.lineWidth = 0.5;
             }
     
             if (data.section === 'foot') {
               data.cell.styles.fillColor = [245, 245, 245];
               data.cell.styles.textColor = [0, 0, 0];
               data.cell.styles.fontStyle = 'bold';
             }
           },
     
           margin: {
             top: 25,
             left: 5,
             right: 5
           }
         });
     
         pdf.save(`${this.fileName || 'NSR_Details_of_disposal_Report'}.pdf`);
  } 
}

