import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
import * as XLSX from 'xlsx';
import * as html2PDF from 'html2pdf.js';
import Swal from 'sweetalert2';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { ConversionOfFoundationSeedCertifiedCropWiseComponent } from '../conversion-of-foundation-seed-certified-crop-wise/conversion-of-foundation-seed-certified-crop-wise.component';

@Component({
  selector: 'app-bstofsconversion',
  templateUrl: './bstofsconversion.component.html',
  styleUrls: ['./bstofsconversion.component.css']
})
export class BstofsconversionComponent implements OnInit {
  @ViewChild(PaginationUiComponent) paginationUiComponent: PaginationUiComponent | undefined = undefined;
  filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();
  // start dynamic code for crop wise report
  @ViewChild(ConversionOfFoundationSeedCertifiedCropWiseComponent)
  childComponent!: ConversionOfFoundationSeedCertifiedCropWiseComponent;
  // start dynamic code for crop wise report


  ngForm!: FormGroup;
  fileName = 'Conversion of Breeder Seed to Foundation Seed.xlsx';
  today = new Date();
  inventoryYearData: any = [];
  seasonList: any = [
  ];
  // showReport: boolean = false;
  // selectedCrop: any;
  isDownload: any = false;
  // start dynamic code for crop wise report
  showReport: boolean = false;
  selectedCrop: any;
  dateValue: any;
  filterInfo: any;
  unit: any = "Quintal";
  pageTitle: any;
  columns = [
    { key: 'BS_used', label: 'BS Used' },
    { key: 'FS_prod_from_BS', label: 'FS Produced From BS' },
    { key: 'smrAchived', label: 'SMR Achived' },
    { key: 'FS_to_FS_prod', label: 'FS To FS Produced' },
    { key: 'total', label: 'Total FS Produced' },
  ];
  selectedSeason: any;
  reportTitle: any = "Conversion of Breeder Seed to Foundation Seed"
  // end dynamic code for crop wise report
  isSearched :boolean = false;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private zsrmServiceService: ZsrmServiceService,
  ) {
    this.createForm();
  }


  createForm() {
    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required]
    });
    this.ngForm.controls['year_of_indent'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.ngForm.controls['season'].setValue('');
        this.isSearched = false;
      }
    });
    this.ngForm.controls['season'].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.isSearched = false;
      }
    });
  }


  ngOnInit(): void {
    this.getYear();
  }

  getYear() {
    const api = "get-year";
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.inventoryYearData = res.data;
        } else {
          this.inventoryYearData = [];
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  getSeason() {
    const year = this.ngForm.value.year_of_indent;
    const api = `get-season?year=${year}`;
    this.seasonList = [];
    this.ngForm.patchValue({
      season: ''
    })
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.seasonList = res.data;
        } else {
          this.seasonList = [];
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }
  rows: any = [];
  grandTotalRows: any = {};
  getList() {
    const year = this.ngForm.value.year_of_indent;
    const season = this.ngForm.value.season;
    const api = `get-data?year=${year}&season=${season}`;
    this.zsrmServiceService.getRequestCreator(api).subscribe({
      next: (res: any) => {
        this.rows = res?.data;
        this.grandTotalRows = res.grandTotal
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }



  onSearch() {
   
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
      this.isSearched = true;
      this.getList();
    }
  }
  
  clear() {
     this.isSearched = false;
    this.ngForm.patchValue({
      year_of_indent: '',
      season: ''
    })
    this.isDownload = false;
    this.seasonList = [];
    this.getList();
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  exportexcel(): void {
    this.isDownload = true;
    setTimeout(() => {
      let element = document.getElementById('excel-tables-bs-to-fs');
      const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);

      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, this.fileName);
      this.isDownload = false;
    }, 100);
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
        letterRendering: true,
        useCORS: true
      },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
    };
    html2PDF().set(options).from(element).toPdf().save();
  }
  // nBack() {
  // start dynamic code for crop wise report
  openReport(crop: any, cropName: any) {
    this.showReport = true;
    setTimeout(() => {
      this.childComponent?.getParam({
        "year": this.ngForm.value.year_of_indent,
        "season": this.ngForm.value.season,
        "cropCode": crop || '',
        "cropName": cropName,
        "endpoint": "getStateCropWiseConvOfBrToFdnSeed",
        "reportType": "fs"
      });
      this.childComponent?.getList();
    });
  }

  onBack() {
    this.showReport = false;
    this.selectedCrop = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // end dynamic code for crop wise report
}
