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
  selector: 'app-transport-processing-and-parcking-report',
  templateUrl: './transport-processing-and-parcking-report.component.html',
  styleUrls: ['./transport-processing-and-parcking-report.component.css']
})
export class TransportProcessingAndPackingReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  ngForm!: FormGroup;
  fileName = 'NSR Transport,Processing and Packing Charges Report';

 



//========================================================== Global variable start ====================================================//

  dropdownSettingsYear: IDropdownSettings = {};
   dropdownSettingsImplementingList: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsSeedClass:IDropdownSettings={};
  dropdownSettingsVarietyList:IDropdownSettings={};

  inventoryYearData: any = [];
  seasonList: any = [];
  varietyList:any=[];
  seedClassList:any=[ ];
  cropDropdownList: any=[];
  varietyData:any=[];
  enableTable:any=[];
  row:any=[];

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
    

    this.ngForm = this.fb.group({
      year_of_indent: ['',Validators.required],
      implementing_agency: [
        '',
        this.loginUserType == 'SD'
          ? Validators.required
          : []
      ]
    });
  }
  
  ngOnInit(): void {

    this.getAllYear();
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe((year) => {
        if (this.loginUserType == 'SD') {
          this.resetFields([
            'implementing_agency',
            'seed_class',
            'season',
            'crop_code',
            'variety_code'
          ]);
          this.getAllImplementingAgency(year);
        }
        else {
          this.resetFields([
            'seed_class',
            'season',
            'crop_code',
            'variety_code'
          ]);
        }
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
    this.zsrmServiceService.getRequestCreator('get-transport-processing-year').subscribe({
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
    this.zsrmServiceService.postRequestCreator('get-transport-processing-implementing-agency-by-year',null,payload).subscribe({
      next:(res=>{
        this.implementingAgencyList=res.Response.data;
      }),
      error:(err=>{
        console.log(err)
      })
    })
  }


  getDataByYearSeasonAndCrop(year:any,implementing_agency:any){
    const payload={
      year:year?year.map((item:any)=>item.id):[],
      implementing_agency:implementing_agency?implementing_agency?.map((item:any)=>item.id):[]
    };
     this.zsrmServiceService.postRequestCreator('get-transport-processing-and-packaging-report',null,payload).subscribe({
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
      else {
          const year   = this.ngForm.get('year_of_indent')?.value;
          const implementing_agency = this.ngForm.get('implementing_agency')?.value;
          this.getDataByYearSeasonAndCrop(year,implementing_agency)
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
    this.row=[];
      const year   = this.ngForm.get('year_of_indent')?.value;
      const implementing_agency = this.ngForm.get('implementing_agency')?.value;
      this.getDataByYearSeasonAndCrop(year,implementing_agency)
  }
  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
    const element = document.getElementById('nsr-download-tranport-processing-report-table');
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
      [[`NSR Transport,Processing and Packing Charges Report | Date: ${dateStr}`]],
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
      { wch: 10 },
      { wch: 15 },
      { wch: 12 },
      { wch: 15 },
      { wch: 20 },
      { wch: 20 },
      { wch: 15 },
      { wch: 12 },
      { wch: 20 },
      { wch: 25 },
      { wch: 25 }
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
      XLSX.writeFile(wb, this.fileName+'.xlsx' || 'NSR_Tranport_Processing_Report.xlsx');
  }



  
  download() {
        const table = document.querySelector(
          '#nsr-download-tranport-processing-report-table table'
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
          'NSR Transport, Processing and Packing Charges Report',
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
    
        pdf.save(`${this.fileName || 'NSR_Tranport_Processing_Report'}.pdf`);
  } 
}

