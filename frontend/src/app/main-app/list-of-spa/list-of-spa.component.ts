import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import {IndenterService} from 'src/app/services/indenter/indenter.service';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import * as XLSX from 'xlsx-js-style';
//pdfMake.vfs = pdfFonts.pdfMake.vfs;
import { MasterService } from 'src/app/services/master/master.service';
import jsPDF from 'jspdf'; 
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-list-of-spa',
  templateUrl: './list-of-spa.component.html',
  styleUrls: ['./list-of-spa.component.css']
})
export class ListOfSpaComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

  cropGroupData;
  ngForm!: FormGroup;
  seasonList: any = [];
  response_crop_group: any = [];
  data: any;
  data1: any;
  showFilter: boolean = false;
  totalIndenters: number = 0;
  custom_array: any[];
  finalData: any[];
  fileName = 'SPA List';
  yearOfIndent: any = [

  ];
  year: any;
  season: any;
  crop: any;
  isSearch: boolean = false;
  todayData = new Date();
  tableId: any[];
  searchText: string = '';
  allData: any[] = [];
  exportdata: any[] = [];

  state_data: any;
  breeder_data: any;
  breeder_data_district: any;
  breeder_data_name: any;
  selected_state: any;
  selected_district: any;
  selected_agency: any;
  state_data_second: any;
  breeder_data_district_second;
  disabledfieldDist = true
  breeder_data_name_second: any;
  disabledfieldAgency = true;
  submited = false;
  masterData: any[];
  completeData: any[];
  routeSeason: any;
  routeYear: any;

  dropdownSettingsState: IDropdownSettings = {};

  constructor(private indenterService: IndenterService, private route: ActivatedRoute, private fb: FormBuilder, 
    private service: SeedServiceService, private router: Router, private masterService: MasterService)
  {
     this.createEnrollForm();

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
  }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      state: [null]
    });
    this.ngForm.controls['state'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.selected_district = ''
        this.selected_agency = '';
        this.disabledfieldDist = false;
        this.disabledfieldAgency = true;
      }
    })
  }



  ngOnInit(): void {
    this.routeSeason = this.route.snapshot.queryParamMap.get('season') || this.routeSeason;
    this.routeYear = Number(this.route.snapshot.queryParamMap.get('year')) || Number(this.routeYear);
    // this.getState();
    this.getPageData();

  }

  getState() {
    this.state_data = [];
    this.indenterService
      .postRequestCreator("get-state-list-by-year-season", null, {
        year: this.routeYear,
        season: this.routeSeason
      })
      .subscribe((apiResponse: any) => {
        if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.data) {
          this.state_data = apiResponse.EncryptedResponse.data
        }
      });
  }

    toggleFilter() {
    this.showFilter = !this.showFilter;
  }

  onSearch(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      this.completeData = [...this.masterData];
    } else {
      const lower = this.searchText.toLowerCase();

      this.completeData = this.masterData.filter(item => {


        return (
          (item.spa_name && item.spa_name.toLowerCase().includes(lower)) ||
          (item.spa_code && item.spa_code.toLowerCase().includes(lower)) ||
          (item.state && item.state.toLowerCase().includes(lower)) ||
          (item.district && item.district.toLowerCase().includes(lower)) ||
          (item.block_name && item.block_name.toLowerCase().includes(lower)) ||
          (item.digination_of_contact_person && item.digination_of_contact_person.toLowerCase().includes(lower)) ||
          (item.mobile && item.mobile.toLowerCase().includes(lower)) ||
          (item.email && item.email.toLowerCase().includes(lower)) 
          //||
          // (item.status && item.status.toLowerCase().includes(lower))
          // ||
          // (item.code && item.code.toLowerCase().includes(lower))
        );
      });
    }
  }

  applyFilter(data: any[]): void {
    this.filterPaginateSearch.Init(
      data,
      this,
      "getPageData",
      undefined,
      data.length,
      true
    );
    this.initSearchAndPagination();
  }

  initSearchAndPagination() {
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => {
        this.initSearchAndPagination();
      }, 300);
      return;
    }

    this.paginationUiComponent.Init(this.filterPaginateSearch);
    if (this.paginationUiComponent === undefined) {
      setTimeout(() => this.initSearchAndPagination(), 300);
      return;
    }
    this.paginationUiComponent.Init(this.filterPaginateSearch);
  }


  getPageData(loadPageNumberData: number = 1) {
    this.allData = this.exportdata;
    this.applyFilter(this.allData);
    this.indenterService
      .postRequestCreator("get-spa-list", null, {
        page: loadPageNumberData,
        pageSize: this.filterPaginateSearch.itemListPageSize || 50,
        year: this.routeYear,
        season: this.routeSeason
      })
      .subscribe((apiResponse: any) => {
        if (apiResponse !== undefined
          && apiResponse.EncryptedResponse !== undefined
          && apiResponse.EncryptedResponse.status_code == 200) {
          this.filterPaginateSearch.itemListPageSize = 50;
          this.allData = apiResponse.EncryptedResponse.data;



          this.masterData = [...this.allData];
          this.completeData = [...apiResponse.EncryptedResponse.data];
          if (this.allData === undefined) {
            this.allData = [];
          }

          this.totalIndenters = this.completeData.length
          this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, apiResponse.EncryptedResponse.data.count, true);
          this.initSearchAndPagination();
        }
      });
  }


  clear() {
    this.ngForm.controls['state'].patchValue("");
    this.ngForm.controls['district'].patchValue("");
    this.ngForm.controls['production_name'].patchValue("");
    this.selected_district = ''
    this.selected_agency = ''
    this.selected_state = '';
    this.disabledfieldDist = true;
    this.disabledfieldAgency = true;

    this.getPageData();
    this.filterPaginateSearch.itemListCurrentPage = 1;
    this.initSearchAndPagination();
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

  
  cnClick() {
    document.getElementById('state').click();
  }

   state_select(data: any) {
    if (!data) { // All selected
      this.selected_state = 'All';
      this.ngForm.controls['state'].setValue('All');

      this.searchText = ''

      this.selected_district = ''
      this.selected_agency = '';
      this.ngForm.controls['district'].setValue('')
      this.ngForm.controls['production_name'].setValue('')
      this.disabledfieldAgency = true;
      this.disabledfieldDist = false;



      this.getPageData();
    } else {
      this.selected_state = data.state_name;
      this.ngForm.controls['state'].setValue(data.state_code);
      this.searchText = ''
    }
  }



//========================================================= Download Pdf And Excel Start!! =================================================================//
  exportexcel(): void {
    const element = document.getElementById('list-of-spa-table');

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
      [[`List of Seed Production Agency | Date: ${dateStr}`]],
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
      'SPA List'
    );
    XLSX.writeFile(
      wb,
      this.fileName
        ? `${this.fileName}.xlsx`
        : 'SPA_list.xlsx'
    );
  }
  download() {
      const table = document.querySelector(
        '#list-of-spa-table table'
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
        'List of Seed Production Agency',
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
  
      pdf.save(`${this.fileName || 'SPA_list'}.pdf`);
  } 
//========================================================= Download Pdf And Excel End!! ==================================================================//

}

