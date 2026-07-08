import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service';
import * as XLSX from 'xlsx-js-style';
import * as html2PDF from 'html2pdf.js';
@Component({
  selector: 'app-srp-varietywise-progress-report',
  templateUrl: './srp-varietywise-progress-report.component.html',
  styleUrls: ['./srp-varietywise-progress-report.component.css']
})
export class SrpVarietywiseProgressReportComponent implements OnInit {
  @Output() backToCropReport = new EventEmitter<boolean>();

  row: any;
  ngForm!: FormGroup;
  filteredTableData: any[];
  constructor(
    private srpServiceService: SeedRollingPlanningService,
    private fb: FormBuilder,
  ) {
    this.ngForm = this.fb.group({
      year: ['', Validators.required],
      season: ['', Validators.required],
      crop_name: [''],
      searchKeyword: ['']
    });
  }

  goBack() {
    this.backToCropReport.emit(true);
  }
  ngOnInit(): void {
  }
  private hasValue(value: any): boolean {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  }
  get isClearDisabled(): boolean {
    const { season, year, crop_name } = this.ngForm.value;
    return !(
      this.hasValue(season) ||
      this.hasValue(year) ||
      this.hasValue(crop_name)
    );
  }
  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }
  clear() {
    this.ngForm.reset();
    const season = this.ngForm.get('season')?.value;
    const year = this.ngForm.get('year_of_indent')?.value;
    const crop = this.ngForm.get('crop_name')?.value;
    this.getDataByYearSeasonAndCrop(null);
  }
  exportexcel(): void {
    const element = document.getElementById('srp-download-excel-varitey-tables') as HTMLElement;
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element, { raw: true });
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-GB');
    XLSX.utils.sheet_add_aoa(ws, [[]], { origin: "A1" });
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Seed Rolling Planing Variety Wise   |   Date: ${dateStr}`]],
      { origin: "A1" }
    );

    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({
      s: { r: 0, c: 0 },
      e: { r: 0, c: 8 }
    });

    const range = XLSX.utils.decode_range(ws['!ref']!);
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 1, c: col });
      if (ws[cellAddress]) {
        ws[cellAddress].s = {
          font: { bold: true }
        };
      }
    }

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SRP Report');
    XLSX.writeFile(wb, "srp variety wise progress report.xls");
  }

  getDataByYearSeasonAndCrop(param) {
    const financialYear =
      `${param.year}-${String(param.year + 1).slice(-2)}`;
    this.ngForm.controls['year'].patchValue(financialYear)
    this.ngForm.controls['season'].patchValue(param.season)
    this.ngForm.controls['crop_name'].patchValue(param.crop_name)
    const payload = {
      "year": param.year,
      "season": param.season,
      "crop_code": param.crop_code,
      "indentor_id": param.indetor_id
    }

    this.srpServiceService.postRequestCreator('get-srp-variety-progress-report', null, payload).subscribe({
      next: (res => {
        this.row = res.EncryptedResponse.data.data;
        this.filteredTableData = [...this.row];
      }),
      error: (err => {
        console.log(err)
      })
    })

  }


  getStatusClass(status: string): string {

    switch (status) {

      case 'Completed':
        return 'status-completed';

      case 'Working':
        return 'status-working';

      case 'Pending':
        return 'status-pending';

      default:
        return '';
    }
  }

  //  KeyWord function
  filterData() {
    console.log('console hai bhai ')
    // Agar input field khali hai, toh poora data wapas dikha do
    if (!this.ngForm.controls['searchKeyword'].value || !this.ngForm.controls['searchKeyword'].value.trim()) {
      this.filteredTableData = [...this.row];
      return;
    }

    const keyword = this.ngForm.controls['searchKeyword'].value.toLowerCase().trim();

    // Original master array se filter karke filtered array me daal rahe hain
    this.filteredTableData = this.row.filter(item => {
      return item.crop_name && item.crop_name.toLowerCase().includes(keyword);
    });
  }

  // Clear button 
  onClear() {
    this.ngForm.controls['searchKeyword'].setValue('');
    this.filteredTableData = [...this.row]; // Table firse reset ho jayegi
  }
}
