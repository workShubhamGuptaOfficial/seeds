import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import jsPDF from 'jspdf'; 
import autoTable from 'jspdf-autotable';
@Component({
  selector: 'app-indenter-report',
  templateUrl: './indenter-report.component.html',
  styleUrls: ['./indenter-report.component.css']
})
export class IndenterReportComponent implements OnInit {

  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  indenterList:any=[];
  spaWiseReportList:any=[];
   ngForm!: FormGroup;
   fileName= "Spa Report";


  dropdownSettingsState: IDropdownSettings = {};
  constructor(
    private fb: FormBuilder,
    private service: SeedServiceService) {
    this.dropdownSettingsState = {
      singleSelection: true,
      idField: 'id',
      textField: 'name',
      enableCheckAll: false,
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };
    this.createForm();
  }

    ngOnInit(): void {
    this.getIndenterList();
  
  }

  createForm(){
    this.ngForm = this.fb.group({
      state_code:['',[Validators.required]]
    });
  }

  async getIndenterList() {
    this.service
      .getRequestCreatorNew("get-indenter-list")
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
          && apiResponse.EncryptedResponse.status_code == 200) {
          this.indenterList = apiResponse.EncryptedResponse.data;
        }
      });
  }


  async getSpaWiseReport(){
    const data=this.ngForm.value.state_code;
    let stateCode='';
    if(data.length){
      stateCode=data[0].id;
    }


    this.service
      .getRequestCreatorNew(`get-spa-wise-indenter-report?stateCode=${stateCode}`)
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
          && apiResponse.EncryptedResponse.status_code == 200) {
            this.spaWiseReportList = apiResponse.EncryptedResponse.data;
        }
      });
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

 
  clear(){
    this.ngForm.reset();
    this.spaWiseReportList=[];
  }

  search(){
    if(!this.ngForm.value.state_code){
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
         confirmButtonColor: '#E97E15'
      })
      return;
    }else{
      this.getSpaWiseReport();

    }
  
  }

  //============================================  Download  Excel and Pdf ===============================================//
    exportexcel(): void {
      const element = document.getElementById('spa-report-table');
  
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
        [[`SPAs Report | Date: ${dateStr}`]],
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
      XLSX.utils.book_append_sheet(
        wb,
        ws,
        'SPAs Report'
      );
      XLSX.writeFile(
        wb,
        this.fileName
          ? `${this.fileName}.xlsx`
          : 'SPA_Report.xlsx'
      );
    }
    download() {
        const table = document.querySelector(
          '#spa-report-table'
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
          'SPAs Report',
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
    
        pdf.save(`${this.fileName || 'SPAs_Report'}.pdf`);
    }
}

