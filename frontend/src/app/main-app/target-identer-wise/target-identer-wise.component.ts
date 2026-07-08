
import { Component, EventEmitter, OnInit, Output, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import 'jspdf-autotable';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import * as ExcelJS from 'exceljs';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-target-identer-wise',
  templateUrl: './target-identer-wise.component.html',
  styleUrls: ['./target-identer-wise.component.css']
})
export class TargetIdenterWiseComponent implements OnInit, OnChanges {
  @Output() reportSwitched = new EventEmitter<string>();
  
  @Input() selectedYear: string = '';
  @Input() selectedSeason: string = '';
  @Input() selectedCropType: string = '';
  @Input() searchData: any = null;

  // Data
    cropCodesData: any[] = [];
  summaryData: any = {};
  private navigationHistory: string[] = ['state'];
  
 varietyData: any[] = [];
  barChartData: any;
  cropData: any[] = [];
  filteredData: any[] = [];
  originalStateData: any[] = [];
  selectedCropDetails: any[] = [];
  cropGroups: string[] = [];
  
 
  currentLevel: 'state' | 'group' | 'crop' | 'variety' | 'final' | 'details' = 'state';
  showFilterSection = false;
  showCropDetails: boolean = false;
  searchKeyword: string = '';
  showExportOptions = false;
  showFilter = false;
  

  isLoading: boolean = false;
  apiStatus: string = 'Waiting for filters...';


  state_code = null;
  group_code = null;
  crop_code = null;


  appliedFilters: any = {
    year: '',
    season: '',
    crop_type: '',
    search_filter: '',
    year_from: '',
    year_to: ''
  };

  private navigationStack: { level: string, data?: any }[] = [];
  private currentNavigationIndex: number = -1;

  filter = {
    cropGroup: '',
    liftedPercent: '',
    surplusDeficit: '' 
  };

  constructor(private productionService: ProductioncenterService, private router: Router) { }

  ngOnInit(): void {

    // this.loadCropCodesWithVarieties();

    this.initializeAppliedFilters();
    this.addToNavigationStack('state');
    

    window.addEventListener('triggerTargetIdenterLoad', (event: any) => {

      this.manualLoadWithFilters(event.detail);
    });

    this.addToNavigationStack('state');
  }

  ngOnChanges(changes: SimpleChanges): void {
    
    if (changes['selectedYear'] || changes['selectedSeason'] || changes['selectedCropType'] || changes['searchData']) {
      this.initializeAppliedFilters();
    }
    
    if (this.hasMinimumFilters()) {
      this.loadRealData();
    } else {
      this.apiStatus = 'Waiting for Year, Season and Crop Type filters...';
    }
  }

  showVarietyDetailsTable(item: any) {
  this.navigationHistory.push('variety');
  this.showFilterSection = false;
  this.currentLevel = 'variety';
  this.loadRealVarietyDetails(item);
}


  manualLoadWithFilters(filters: any): void {
  
    
    if (filters && filters.search) {
      this.appliedFilters = {
        ...this.appliedFilters,
        ...filters.search
      };
    }
    
    this.loadRealData();
  }

  loadRealData(): void {
   
    if (!this.hasMinimumFilters()) {
   
      this.apiStatus = `Missing required filters: Year, Season or Crop Type`;
      return;
    }

    this.clearNavigationStack();
    this.addToNavigationStack('state');
    
    this.isLoading = true;
    this.apiStatus = 'Loading data from API...';
    
   
    const apiFilters = {
      year: this.appliedFilters.year,
      season: this.appliedFilters.season,
      cropType: this.appliedFilters.crop_type,
      search_filter: this.appliedFilters.search_filter || '',
      year_from: this.appliedFilters.year_from || '',
      year_to: this.appliedFilters.year_to || ''
    };
    
    this.productionService.getFilteredUsers(apiFilters).subscribe({
      next: (response) => {
        this.isLoading = false;
        
        if (response && response.EncryptedResponse) {
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.apiStatus = `API Success! Users: ${apiData?.total_users || 0}`;
            
            
            if (apiData.applied_filters) {
              this.appliedFilters = {
                ...this.appliedFilters,
                ...apiData.applied_filters
              };
            }
            
            this.processApiDataForStateTable(apiData);
            
          } else {
            this.apiStatus = 'No data from API';
            this.cropData = [];
            this.filteredData = [];
          }
        } else {
          this.apiStatus = 'Invalid response structure';
          this.cropData = [];
          this.filteredData = [];
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.apiStatus = `API Error: ${error.message}`;
        this.cropData = [];
        this.filteredData = [];
      }
    });
  }

private processApiDataForStateTable(apiData: any): void {

  
  if (apiData && apiData.users && apiData.users.length > 0) {
    this.cropData = apiData.users.map((user: any, index: number) => {
      
      const liftedPercentage = user.total_allocated_quantity > 0 ? 
        (user.total_lifting_quantity / user.total_allocated_quantity) * 100 : 0;
      
     
      const surplusDeficit = (user.total_processed_quantity || 0) - (user.total_target_quantity || 0);
    
      return {
        user_id: user.user_id,
        cropGroup: user.user_name,
        noOfCrops: user.bsp_total_crops || 0,
        noOfVarieties: user.bsp_total_varieties || 0,
        indentQty: user.total_indent_quantity || 0,
        targetQty: user.total_target_quantity || 0,
        producedQty: user.total_processed_quantity || 0,
        liftedQty: user.total_lifting_quantity || 0,
        total_allocated_quantity: user.total_allocated_quantity || 0,
        liftedPercentage: liftedPercentage,
        // Surplus/Deficit fields
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        unit: 'quintal',
        state_id: user.state_id,
        institution_name: user.institution_name,
        originalData: user
      };
    });
    
    this.cropGroups = [...new Set(this.cropData.map(c => c.cropGroup))];
    this.originalStateData = JSON.parse(JSON.stringify(this.cropData));
    this.filteredData = [...this.cropData];
    
    this.apiStatus = `Loaded ${this.cropData.length} indenters`;
    
  } else {
    this.apiStatus = 'No data available in response';
    this.cropData = [];
    this.filteredData = [];
  }
}
private getSurplusDeficitStatus(value: number): string {  
  if (value > 0) {
 
    return `+${this.formatNumber(Math.abs(value))}`;
  } else if (value < 0) {

    return `-${this.formatNumber(Math.abs(value))}`;
  } else {
    return '00';
  }
}

private getSurplusDeficitColor(value: number): string {

  
  if (value > 0) {
 
    return 'text-success';
  } else if (value < 0) {
  
    return 'text-danger';
  } else {
  
    return 'text-warning';
  }
}
calculateSurplusColumnSum1(formatdata: any[], column_type: string): number {
  if (!Array.isArray(formatdata) || formatdata.length === 0) {
    return 0.00;
  }

  const sum = formatdata.reduce((acc, item, index) => {
    let value = item[column_type];

    // 🛡️ handle null / undefined / NA
    if (value === null || value === undefined || value === 'NA') {
      return acc;
    }

    // 🛡️ convert safely to number
    value = Number(value);

    if (isNaN(value)) {
      console.warn(`⚠️ Skipped NaN at row ${index}`, item[column_type]);
      return acc;
    }

    return acc + value;
  }, 0);

  // ✅ FIX floating precision & keep 2 decimals
  return Math.round((sum + Number.EPSILON) * 100) / 100;
}
calculateSurplusColumnSum(formatdata: any[], column_type: string): number {
  if (!Array.isArray(formatdata) || formatdata.length === 0) {
    return 0;
  }

  const sum = formatdata.reduce((acc, item, index) => {
    let value = item[column_type];

    if (value === null || value === undefined || value === 'NA') {
      return acc;
    }

    // 🧹 handle "+7,403.58" or "-390.88"
    if (typeof value === 'string') {
      value = value.replace(/,/g, '').replace('+', '');
    }

    value = Number(value);

    if (isNaN(value)) {
      console.warn(`⚠️ Skipped NaN at row ${index}`, item[column_type]);
      return acc;
    }

    return acc + value;
  }, 0);

  return Number(sum.toFixed(2));
}


 
  getActiveFiltersCount(): number {
    let count = 0;
    
    if (this.hasFilterValue(this.appliedFilters.year)) count++;
    if (this.hasFilterValue(this.appliedFilters.season)) count++;
    if (this.hasFilterValue(this.appliedFilters.crop_type)) count++;
    if (this.hasFilterValue(this.appliedFilters.search_filter)) count++;
    if (this.hasFilterValue(this.appliedFilters.year_from)) count++;
    if (this.hasFilterValue(this.appliedFilters.year_to)) count++;
    
    return count;
  }

  hasFilterValue(value: any): boolean {
    return value && value !== '' && value !== 'All' && value !== 'all';
  }

  formatFilterDisplay(value: any): string {
    if (!value || value === '' || value === 'All' || value === 'all') {
      return 'All';
    }
    return value;
  }

  goBack(): void {
  this.showFilterSection = false;
  
  this.navigationHistory.pop();
  
  const previousLevel = this.navigationHistory[this.navigationHistory.length - 1] || 'state';
  this.currentLevel = previousLevel as any;
  
  switch (this.currentLevel) {
    case 'state':
      this.filteredData = [...this.cropData];
      this.showCropDetails = false;
      break;
      
    case 'group':
   
      this.filteredData = [...this.selectedCropDetails];
      this.showCropDetails = true;
      break;
      
    case 'variety':
   
      this.filteredData = [...this.selectedCropDetails];
      break;
  }
  
  this.searchKeyword = '';
  this.applySearch();
}

  private clearNavigationStack(): void {
    this.navigationStack = [];
    this.currentNavigationIndex = -1;
  }

  private addToNavigationStack(level: string, data?: any): void {
    if (this.currentNavigationIndex < this.navigationStack.length - 1) {
      this.navigationStack = this.navigationStack.slice(0, this.currentNavigationIndex + 1);
    }
    
    this.navigationStack.push({ level, data });
    this.currentNavigationIndex = this.navigationStack.length - 1;
  }

  getCropGroupWiseList(state_code: any) {
    this.showFilterSection = false;
    this.currentLevel = 'group';
    this.state_code = state_code;
  }

  resetFilter() {
  this.filter = {
    cropGroup: '',
    liftedPercent: '',
    surplusDeficit: ''
  };
  // Optional: reload original data
  this.applyFilter(); // or call your loadData()
}

  applyFilter() {
    this.filteredData = this.cropData.filter(item => {
      // Existing filters
      const cropGroupFilter = this.filter.cropGroup ? item.cropGroup === this.filter.cropGroup : true;
      const liftedPercentFilter = this.filter.liftedPercent ? item.liftedPercentage >= +this.filter.liftedPercent : true;  
      let surplusDeficitFilter = true;
      if (this.filter.surplusDeficit) {
        switch (this.filter.surplusDeficit) {
          case 'surplus':
            surplusDeficitFilter = item.surplusDeficit > 0;
            break;
          case 'deficit':
            surplusDeficitFilter = item.surplusDeficit < 0;
            break;
          case 'balanced':
            surplusDeficitFilter = item.surplusDeficit === 0;
            break;
        }
      }
      
      return cropGroupFilter && liftedPercentFilter && surplusDeficitFilter;
    });
  }

  applySearch() {
    const keyword = this.searchKeyword.trim().toLowerCase();

    if (!keyword) {
      if (this.currentLevel === 'state') {
        this.filteredData = [...this.cropData];
      } else {
        this.filteredData = [...this.selectedCropDetails];
      }
      return;
    }

    let baseData;
    if (this.currentLevel === 'state') {
      baseData = this.cropData;
    } else {
      baseData = this.selectedCropDetails;
    }

    this.filteredData = baseData.filter((item) =>
      Object.values(item).some((value) =>
        value?.toString().toLowerCase().includes(keyword)
      )
    );
  }

  toggleFilter() {
    this.showFilterSection = !this.showFilterSection;
  }






  private loadDummyVarietyDetails(item: any): void {
    const varietyCount = item.noOfVarieties || 2;
    
    this.selectedCropDetails = Array.from({ length: varietyCount }, (_, i) => ({
      cropGroup: item.cropGroup,
      cropName: item.cropName || 'CROP',
      varietyName: `Variety-${i + 1}`,
      indentQty: (item.indentQty || 1000) / varietyCount,
      targetQty: (item.targetQty || 1000) / varietyCount,
      producedQty: (item.producedQty || 950) / varietyCount,
      liftedQty: (item.liftedQty || 900) / varietyCount,
      allocatedQuantity: (item.total_allocated_quantity || 800) / varietyCount,
      liftingVsProducedPercentage: item.liftedPercentage || 95,
      surplusDeficit: ((item.producedQty || 950) / varietyCount) - ((item.liftedQty || 900) / varietyCount),

      surplusDeficitStatus: this.getSurplusDeficitStatus(
        ((item.producedQty || 950) / varietyCount) - ((item.liftedQty || 900) / varietyCount)
      )
    }));

    this.filteredData = [...this.selectedCropDetails];
    this.apiStatus = `Variety details loaded: ${this.selectedCropDetails.length} varieties with Surplus/Deficit`;
  }

  formatPercentage(value: any): string {
    if (value === null || value === undefined || value === '') return '0.000';
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) return '0.000';
    
    return numValue.toFixed(3);
  }

  getLiftedPercentageInfo(liftedQty: any, allocatedQty: any) {
  const lifted = Number(liftedQty);
  const allocated = Number(allocatedQty);

  let percentage = 0;

  // ✅ Safe calculation
  if (!isNaN(lifted) && !isNaN(allocated) && allocated > 0) {
    percentage = (lifted / allocated) * 100;
  }

  // ✅ Cap range 0–100
  if (percentage > 100) percentage = 100;
  if (percentage < 0) percentage = 0;

  // ✅ Round to 2 decimals
  percentage = Number(percentage.toFixed(2));

  // ✅ Decide color
  let cssClass = 'text-danger';
  if (percentage >= 80) {
    cssClass = 'text-success';
  } else if (percentage >= 50) {
    cssClass = 'text-warning';
  }

  return {
    value: percentage,
    class: cssClass
  };
}



  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined || value === 0) return '0';
    
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    
    return value < 0 ? `-${formatted}` : formatted;
  }


  getSeasonDisplay(seasonCode: string): string {
    if (!seasonCode || seasonCode === 'All' || seasonCode === 'all') return 'All';
    
    const trimmedCode = seasonCode.trim();
    switch(trimmedCode) {
      case 'K': return 'Kharif';
      case 'R': return 'Rabi';
      case 'S': return 'Summer';
      case 'O': return 'Others';
      default: return trimmedCode;
    }
  }


  getCropTypeDisplay(cropType: string): string {
    if (!cropType || cropType === 'All' || cropType === 'all') return 'All';
    
    const trimmedType = cropType.trim().toLowerCase();
    switch(trimmedType) {
      case 'a': 
      case 'agriculture': 
        return 'Agriculture';
      case 'h': 
      case 'horticulture': 
        return 'Horticulture';
      default: 
        return cropType;
    }
  }


async exportToExcel(): Promise<void> {

  try {
    this.showExportOptions = false;
    
    let fileName: string;
    let title: string;
    let excelColumns: any[] = [];
    let data: any[] = [];
    let totals: any = {};

    const crop_type = this.filteredData[0]?.group_code?.charAt(0) || '';
    const unitLabel = crop_type === 'H' ? 'Kg.' : 'Qt.';

    
    if (this.currentLevel === 'state') {
      fileName = 'Target_BSPC_Wise_Statistics';
      title = 'Target BSPC Wise Statistics';
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'BSPC Name', width: 25, dbColumnName: 'cropGroup' },
        { name: 'No. of Crops', width: 15, dbColumnName: 'noOfCrops' },
        { name: 'No. of Varieties', width: 15, dbColumnName: 'noOfVarieties' },
        { name: `Target Quantity (${unitLabel})`, width: 18, dbColumnName: 'targetQty' },
        { name: `Produced Quantity (${unitLabel})`, width: 18, dbColumnName: 'producedQty' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 18, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_allocated_quantity' },        
        { name: `Lifted Quantity (${unitLabel})`, width: 18, dbColumnName: 'liftedQty' },
        // { name: `Lifted Percentage (${unitLabel})`, width: 15, dbColumnName: 'liftedPercentage' }
      ];
      data = this.filteredData;

      totals = {
        totalRecords: data.length,
        totalBSPCs: data.length,
        totalCrops: this.calculateColumnSum(data, 'noOfCrops'),
        totalVarieties: this.calculateColumnSum(data, 'noOfVarieties'),
        totalTargetQty: this.calculateColumnSum(data, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(data, 'producedQty'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity'),
        totalLiftedQty: this.calculateColumnSum(data, 'liftedQty'),
      };
      
      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
        
    } 
    else if (this.currentLevel === 'group') {
      fileName = 'Target_BSPC_Crop_Wise_Statistics';
      title = 'Target BSPC Crop Wise Statistics';
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'Crop Name', width: 25, dbColumnName: 'cropName' },
        { name: 'No. of Varieties', width: 15, dbColumnName: 'noOfVarieties' },
        { name: `Target Qty (${unitLabel})`, width: 18, dbColumnName: 'targetQty' },
        { name: `Produced Qty (${unitLabel})`, width: 18, dbColumnName: 'producedQty' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 18, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_allocated_quantity' },        
        { name: `Lifted Qty (${unitLabel})`, width: 18, dbColumnName: 'liftedQty' },
        // { name: 'Lifted %', width: 15, dbColumnName: 'liftedPercentage' }
      ];
      data = this.filteredData;
      
      // Calculate totals for group level
      totals = {
        totalRecords: data.length,
        totalCrops: data.length,
        totalVarieties: this.calculateColumnSum(data, 'noOfVarieties'),
        totalTargetQty: this.calculateColumnSum(data, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(data, 'producedQty'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity'),
        totalLiftedQty: this.calculateColumnSum(data, 'liftedQty'),

      };
      
      // Calculate total lifted percentage
      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
    } 
    else if (this.currentLevel === 'variety') {
      fileName = 'Target_BSPC_Variety_Wise_Statistics';
      title = 'Target BSPC Variety Wise Statistics';
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'Crop Name', width: 20, dbColumnName: 'cropName' },
        { name: 'Variety Name', width: 25, dbColumnName: 'varietyName' },
        { name: `Target Qty (${unitLabel})`, width: 18, dbColumnName: 'targetQty' },
        { name: `Produced (${unitLabel})`, width: 18, dbColumnName: 'producedQty' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 18, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_allocated_quantity' },        
        { name: `Lifted Qty (${unitLabel})`, width: 18, dbColumnName: 'liftedQty' },
        // { name: 'Lifted %', width: 15, dbColumnName: 'liftedPercentage' }
      ];
      data = this.filteredData;
      
      totals = {
        totalRecords: data.length,
        totalVarieties: data.length,
        totalTargetQty: this.calculateColumnSum(data, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(data, 'producedQty'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity'),
        totalLiftedQty: this.calculateColumnSum(data, 'liftedQty'),
      };
      
      // Calculate total lifted percentage
      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
        
    } else {
      fileName = 'Target_BSPC_Statistics';
      title = 'Target BSPC Statistics';
      data = this.filteredData;
      totals = {};
    }

    // Format data for Excel
    const formattedData = data.map((rowData, index) => {
      const row: any = {};
      excelColumns.forEach(column => {
        if (column.isIndex) {
          row[column.dbColumnName] = index + 1;
        } 
        else if (column.dbColumnName === 'liftedPercentage') {
          let percentageValue;
          if (this.currentLevel === 'state') {
            percentageValue = rowData.total_allocated_quantity > 0 ? 
              (rowData.liftedQty / rowData.total_allocated_quantity) * 100 : 0;
          } else if (this.currentLevel === 'group' || this.currentLevel === 'variety') {
            percentageValue = rowData.allocatedQuantity > 0 ? 
              (rowData.liftedQty / rowData.allocatedQuantity) * 100 : 0;
          } else {
            percentageValue = rowData[column.dbColumnName] || 0;
          }
          
          row[column.dbColumnName] = this.formatPercentage(percentageValue) + '%';
        }
        else if (column.dbColumnName === 'surplusDeficitStatus') {
          row[column.dbColumnName] = rowData.surplusDeficitStatus || '00';
        }
        else {
          const value = rowData[column.dbColumnName];
          // Format numeric columns
          if (['targetQty', 'producedQty', 'liftedQty', 'total_allocated_quantity', 
               'allocatedQuantity'].includes(column.dbColumnName)) {
            row[column.dbColumnName] = value ? this.formatNumber(value) : '0';
          } else {
            row[column.dbColumnName] = value || '';
          }
        }
      });
      return row;
    });

    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(title);

    // Merge title cells
    const mergeRange = `A1:${String.fromCharCode(64 + excelColumns.length)}1`;
    worksheet.mergeCells(mergeRange);
    
    const titleCell = worksheet.getCell('A1');
    titleCell.value = title;
    titleCell.font = { 
      name: 'Poppins', 
      size: 14, 
      bold: true 
    };
    titleCell.alignment = { 
      horizontal: 'center', 
      vertical: 'middle' 
    };
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2EFDA' } 
    };
    titleCell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };

    // Add filter headers
    const seasonDisplay = this.getSeasonDisplay(this.appliedFilters.season);
    const cropTypeDisplay = this.getCropTypeDisplay(this.appliedFilters.crop_type);
    
    const filterHeaders = ['', 'Year of Indent', 'Season', 'Crop Type'];
    for (let i = 4; i < excelColumns.length; i++) {
      filterHeaders.push('');
    }
    
    const filterHeaderRow = worksheet.addRow(filterHeaders);
    filterHeaderRow.font = { 
      name: 'Poppins', 
      size: 11, 
      bold: true,
      color: { argb: 'FFFFFFFF' } 
    };
    filterHeaderRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF6F6A6A' } 
    };
    filterHeaderRow.height = 25;
    
    filterHeaderRow.eachCell((cell, cellNumber) => {
      cell.alignment = { 
        horizontal: 'center', 
        vertical: 'middle' 
      };
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Add filter values
    const filterValues = ['', 
      this.appliedFilters.year || 'All',
      seasonDisplay,
      cropTypeDisplay
    ];
    for (let i = 4; i < excelColumns.length; i++) {
      filterValues.push('');
    }
    
    const filterValueRow = worksheet.addRow(filterValues);
    filterValueRow.font = { 
      name: 'Poppins', 
      size: 11, 
      bold: true 
    };
    filterValueRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF2F2F2' } 
    };
    filterValueRow.height = 25;
    
    filterValueRow.eachCell((cell, cellNumber) => {
      cell.alignment = { 
        horizontal: 'center', 
        vertical: 'middle' 
      };
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Add additional filters if any
    const additionalFilters = [];
    if (this.hasFilterValue(this.appliedFilters.search_filter)) {
      additionalFilters.push(`Search: ${this.appliedFilters.search_filter}`);
    }
    if (this.hasFilterValue(this.appliedFilters.year_from)) {
      additionalFilters.push(`From: ${this.appliedFilters.year_from}`);
    }
    if (this.hasFilterValue(this.appliedFilters.year_to)) {
      additionalFilters.push(`To: ${this.appliedFilters.year_to}`);
    }
    
    if (additionalFilters.length > 0) {
      const additionalFilterRowValues = ['', additionalFilters.join(' | ')];
      for (let i = 2; i < excelColumns.length; i++) {
        additionalFilterRowValues.push('');
      }
      
      const additionalFilterRow = worksheet.addRow(additionalFilterRowValues);
      additionalFilterRow.font = { 
        name: 'Poppins', 
        size: 10 
      };
      additionalFilterRow.height = 20;
    }

    // Add empty row
    worksheet.addRow([]);

    // Add column headers
    const headerRow = worksheet.addRow(excelColumns.map(col => col.name));
    headerRow.font = { 
      name: 'Poppins', 
      size: 11, 
      bold: true 
    };
    headerRow.height = 30;

    headerRow.eachCell((cell, cellNumber) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF6F6A6A' }
      };
      cell.font = { 
        name: 'Poppins', 
        color: { argb: 'FFFFFFFF' },
        size: 11, 
        bold: true 
      };
      cell.border = {
        top: { style: 'thick' },
        left: { style: cellNumber === 1 ? 'thick' : 'thin' },
        bottom: { style: 'thin' },
        right: { style: cellNumber === excelColumns.length ? 'thick' : 'thin' }
      };
      cell.alignment = { 
        horizontal: 'center', 
        vertical: 'middle' 
      };
    });

    // Set column widths
    excelColumns.forEach((column, index) => {
      if (column.width) {
        worksheet.getColumn(index + 1).width = column.width;
      }
    });

    // Add data rows
    formattedData.forEach((rowData: any, dataIndex: number) => {
      const rowValues = excelColumns.map(col => rowData[col.dbColumnName] || '');
      const row = worksheet.addRow(rowValues);
      row.height = 25;
      
      row.eachCell((cell, cellNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: cellNumber === 1 ? 'thick' : 'thin' },
          bottom: { style: dataIndex === formattedData.length - 1 ? 'thick' : 'thin' },
          right: { style: cellNumber === excelColumns.length ? 'thick' : 'thin' }
        };
        cell.alignment = { 
          horizontal: 'center', 
          vertical: 'middle' 
        };
        cell.font = { 
          name: 'Poppins', 
          size: 10 
        };
        
   
        if (dataIndex % 2 === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFFFFF' } 
          };
        } else {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF8F8F8' } 
          };
        }
        
  
        if (cell.value && typeof cell.value === 'string' && cell.value.includes('%')) {
          const percentage = parseFloat(cell.value.replace('%', ''));
          if (percentage >= 80) {
            cell.font = { ...cell.font, color: { argb: 'FF28A745' } };
          } else if (percentage >= 50) {
            cell.font = { ...cell.font, color: { argb: 'FFFFC107' } }; 
          } else {
            cell.font = { ...cell.font, color: { argb: 'FFDC3545' } }; 
          }
        }
        
        // Color coding for surplus/deficit
        if (cell.value && typeof cell.value === 'string') {
          if (cell.value.startsWith('(-') && cell.value.endsWith(')')) {
            cell.font = { ...cell.font, color: { argb: 'FFDC3545' } };
          } else if (cell.value.startsWith('(+') && cell.value.endsWith(')')) {
            cell.font = { ...cell.font, color: { argb: 'FF28A745' } };
          }
        }
      });
    });


    if (data.length > 0) {
   
      worksheet.addRow([]);
      
     
      let totalRowValues: any[] = [];
      
      if (this.currentLevel === 'state') {
        totalRowValues = [
          'Total',
          `${totals.totalBSPCs} BSPCs`,
          totals.totalCrops,
          totals.totalVarieties,
          this.formatNumber(totals.totalTargetQty),
          this.formatNumber(totals.totalProducedQty),
          // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
          this.formatNumber(totals.totalSurplusDeficit),
          this.formatNumber(totals.totalAllocatedQty),
          this.formatNumber(totals.totalLiftedQty),
          // this.formatPercentage(totals.totalLiftedPercentage) + '%'
        ];
      } 
      else if (this.currentLevel === 'group') {
        totalRowValues = [
          'Total',
          `${totals.totalCrops} Crops`,
          totals.totalVarieties,
          this.formatNumber(totals.totalTargetQty),
          this.formatNumber(totals.totalProducedQty),
          // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
          this.formatNumber(totals.totalSurplusDeficit),
          this.formatNumber(totals.totalAllocatedQty),
          this.formatNumber(totals.totalLiftedQty),
          // this.formatPercentage(totals.totalLiftedPercentage) + '%'
        ];
      } 
      else if (this.currentLevel === 'variety') {
        totalRowValues = [
          'Total',
          '',
          `${totals.totalVarieties} Varieties`, // Empty for Crop Name column
          this.formatNumber(totals.totalTargetQty),
          this.formatNumber(totals.totalProducedQty),
          // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
          this.formatNumber(totals.totalSurplusDeficit),
          this.formatNumber(totals.totalAllocatedQty),
          this.formatNumber(totals.totalLiftedQty),
          // this.formatPercentage(totals.totalLiftedPercentage) + '%'
        ];
      }
      
      const totalRow = worksheet.addRow(totalRowValues);
      totalRow.height = 25;
      
      totalRow.eachCell((cell, cellNumber) => {
        cell.font = { name: 'Poppins', size: 11, bold: true };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE2EFDA' } 
        };
        cell.border = {
          top: { style: 'thick' },
          bottom: { style: 'thick' },
          left: { style: 'thick' },
          right: { style: 'thick' }
        };
        cell.alignment = { 
          horizontal: 'center', 
          vertical: 'middle' 
        };
      });
    }

  
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    
    const timestamp = new Date().getTime();
    const finalFileName = `${fileName}_${timestamp}.xlsx`;
    
    saveAs(blob, finalFileName);

  } catch (error) {
  }
}


exportToPDF(): void {
  const doc = new jsPDF('landscape');
  
  const now = new Date();
  const timestamp = now.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let title = '';
  let subtitle = '';
  let fileName = '';
  let totals: any = {};
  
  switch (this.currentLevel) {
    case 'state':
      title = 'Target BSPC Wise Report - BSPC Wise Group';
      subtitle = 'BSPC Wise Group';
      fileName = 'Target_BSPC_Wise_Statistics';
      
      totals = {
        totalRecords: this.filteredData.length,
        totalBSPCs: this.filteredData.length,
        totalCrops: this.calculateColumnSum(this.filteredData, 'noOfCrops'),
        totalVarieties: this.calculateColumnSum(this.filteredData, 'noOfVarieties'),
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'producedQty'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'liftedQty'),
        totalAllocatedQty: this.calculateColumnSum(this.filteredData, 'total_allocated_quantity')
      };
      totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
        (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
      break;
      
    case 'group':
      title = `Target BSPC Wise Report - ${this.filteredData[0]?.cropGroup || 'Selected Indenter'} - Crop Details`;
      subtitle = 'BSPC Wise Crop Details';
      fileName = 'Target_BSPC_Crop_Wise_Statistics';
      
      // Calculate totals for group level
      totals = {
        totalRecords: this.filteredData.length,
        totalCrops: this.filteredData.length,
        totalVarieties: this.calculateColumnSum(this.filteredData, 'noOfVarieties'),
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'producedQty'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'liftedQty'),
        totalAllocatedQty: this.calculateColumnSum(this.filteredData, 'total_allocated_quantity')
      };
      totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
        (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
      break;
      
    case 'variety':
      title = `Target BSPC Wise Report - ${this.filteredData[0]?.cropGroup || 'Selected BSPC'} - Variety Details`;
      subtitle = 'BSPC Wise Variety Details';
      fileName = 'Target_BSPC_Variety_Wise_Statistics';
      
      // Calculate totals for variety level
      totals = {
        totalRecords: this.filteredData.length,
        totalVarieties: this.filteredData.length,
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'targetQty'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'producedQty'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'liftedQty'),
        totalAllocatedQty: this.calculateColumnSum(this.filteredData, 'total_allocated_quantity')
      };
      totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
        (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
      break;
  }

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 53, 69);
  doc.text(title, 14, 15);
  
  // Subtitle
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text(subtitle, 14, 23);
  
  // Timestamp
  doc.setFontSize(9);
  doc.setTextColor(108, 117, 125);
  doc.text(`Generated on: ${timestamp}`, 14, 30);
  
  // Season and Crop Type display
  const seasonDisplay = this.getSeasonDisplay(this.appliedFilters.season);
  const cropTypeDisplay = this.getCropTypeDisplay(this.appliedFilters.crop_type);
  
  // Filter header box
  doc.setFillColor(108, 117, 125);
  doc.rect(14, 35, doc.internal.pageSize.width - 28, 15, 'F');
  
  // Filter text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  
  doc.text('Year of Indent :', 20, 44);
  doc.setFont('helvetica', 'normal');
  doc.text(`${this.formatFilterDisplay(this.appliedFilters.year)}`, 55, 44);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Season :', 90, 44);
  doc.setFont('helvetica', 'normal');
  doc.text(`${seasonDisplay}`, 115, 44);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Crop Type :', 150, 44);
  doc.setFont('helvetica', 'normal');
  doc.text(`${cropTypeDisplay}`, 185, 44);
  
  doc.setTextColor(0, 0, 0);
  
  // Additional filters
  let additionalFiltersY = 57;
  const additionalFilters = [];
  
  if (this.hasFilterValue(this.appliedFilters.search_filter)) {
    additionalFilters.push(`Search: "${this.appliedFilters.search_filter}"`);
  }
  if (this.hasFilterValue(this.appliedFilters.year_from)) {
    additionalFilters.push(`From: ${this.appliedFilters.year_from}`);
  }
  if (this.hasFilterValue(this.appliedFilters.year_to)) {
    additionalFilters.push(`To: ${this.appliedFilters.year_to}`);
  }
  
  if (additionalFilters.length > 0) {
    doc.setFontSize(9);
    doc.text(additionalFilters.join(' | '), 14, additionalFiltersY);
    additionalFiltersY += 5;
  }
  
  // Divider line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(14, additionalFiltersY + 2, doc.internal.pageSize.width - 14, additionalFiltersY + 2);
  
  // Table configuration
  let tableData: any[] = [];
  let tableHead: any[] = [];
  let columnStyles: any = {};
  let startY = additionalFiltersY + 8;

  const pageWidth = doc.internal.pageSize.width;
  const availableWidth = pageWidth - 28;

  if (this.currentLevel === 'state') {
    tableHead = [
      'S.No', 
      'BSPC Name', 
      'No. of Crops', 
      'No. of Varieties', 
      'Target Qty (Qtl)', 
      'Produced Qty (Qtl)', 
      // 'Surplus/Deficit (Qtl)', 
      'Allocated Quantity',
      'Lifted Qty (Qtl)', 
      // 'Lifted %'
    ];
    
    const totalColumns = 9;
    const fixedColumns = {
      0: 15,
      1: 40,
      2: 22,
      3: 22,
      8: 20
    };
    
    let fixedWidthTotal = 0;
    Object.values(fixedColumns).forEach(width => {
      fixedWidthTotal += width;
    });
    
    const remainingWidth = availableWidth - fixedWidthTotal;
    const numericColumns = [4, 5, 6, 7];
    const numericColumnWidth = Math.floor(remainingWidth / numericColumns.length);
    
    for (let i = 0; i < totalColumns; i++) {
      if (fixedColumns[i] !== undefined) {
        columnStyles[i] = {
          cellWidth: fixedColumns[i],
          halign: i === 1 ? 'left' : 'center',
          valign: 'middle'
        };
      } else if (numericColumns.includes(i)) {
        columnStyles[i] = {
          cellWidth: numericColumnWidth,
          halign: 'center',
          valign: 'middle'
        };
      }
    }
    
    tableData = this.filteredData.map((item, i) => [
      (i + 1).toString(),
      item.cropGroup,
      item.noOfCrops?.toString() || '0',
      item.noOfVarieties?.toString() || '0',
      this.formatNumber(item.targetQty) || '0',
      this.formatNumber(item.producedQty) || '0',
      // item.surplusDeficitStatus || '00',
      this.formatNumber(item.total_allocated_quantity) || '0',
      this.formatNumber(item.liftedQty) || '0',
      // this.formatPercentage((item.liftedQty/item.total_allocated_quantity)*100) + '%'
    ]);
    
  } else if (this.currentLevel === 'group') {
    tableHead = [
      'S.No', 
      'Crop Name', 
      'No. of Varieties', 
      'Target Qty (Qtl)', 
      'Produced Qty (Qtl)', 
      'Allocated Quantity',
      // 'Surplus/Deficit', 
      'Lifted Qty (Qtl)', 
      // 'Lifted %'
    ];
    
    const totalColumns = 8;
    const fixedColumns = {
      0: 15,
      1: 40,
      2: 25,
      7: 25
    };
    
    let fixedWidthTotal = 0;
    Object.values(fixedColumns).forEach(width => {
      fixedWidthTotal += width;
    });
    
    const remainingWidth = availableWidth - fixedWidthTotal;
    const numericColumns = [3, 4, 5, 6];
    const numericColumnWidth = Math.floor(remainingWidth / numericColumns.length);
    
    for (let i = 0; i < totalColumns; i++) {
      if (fixedColumns[i] !== undefined) {
        columnStyles[i] = {
          cellWidth: fixedColumns[i],
          halign: i === 1 ? 'left' : 'center',
          valign: 'middle'
        };
      } else if (numericColumns.includes(i)) {
        columnStyles[i] = {
          cellWidth: numericColumnWidth,
          halign: 'center',
          valign: 'middle'
        };
      }
    }
    
    tableData = this.filteredData.map((crop, i) => {
      const liftedPercentage = crop.allocatedQuantity > 0 ? 
        (crop.liftedQty / crop.allocatedQuantity) * 100 : 0;
      
      return [
        (i + 1).toString(),
        crop.cropName,
        crop.noOfVarieties?.toString() || '0',
        this.formatNumber(crop.targetQty) || '0',
        this.formatNumber(crop.producedQty) || '0',
        // crop.surplusDeficitStatus || '00',
        this.formatNumber(crop.total_allocated_quantity) || '0',
        this.formatNumber(crop.liftedQty) || '0',
        // this.formatPercentage(liftedPercentage) + '%'
      ];
    });
    
  } else if (this.currentLevel === 'variety') {
    tableHead = [
      'S.No', 
      'Crop Name', 
      'Variety Name', 
      'Target Qty (Qtl)', 
      'Produced Qty (Qtl)', 
      'Allocated Quantity',
      // 'Surplus/Deficit (Qtl)', 
      'Lifted Qty (Qtl)', 
      // 'Lifted %'
    ];
    
    const totalColumns = 8;
    const fixedColumns = {
      0: 15,
      1: 30,
      2: 35,
      7: 20
    };
    
    let fixedWidthTotal = 0;
    Object.values(fixedColumns).forEach(width => {
      fixedWidthTotal += width;
    });
    
    const remainingWidth = availableWidth - fixedWidthTotal;
    const numericColumns = [3, 4, 5, 6];
    const numericColumnWidth = Math.floor(remainingWidth / numericColumns.length);
    
    for (let i = 0; i < totalColumns; i++) {
      if (fixedColumns[i] !== undefined) {
        columnStyles[i] = {
          cellWidth: fixedColumns[i],
          halign: i === 1 || i === 2 ? 'left' : 'center',
          valign: 'middle'
        };
      } else if (numericColumns.includes(i)) {
        columnStyles[i] = {
          cellWidth: numericColumnWidth,
          halign: 'center',
          valign: 'middle'
        };
      }
    }
    
    tableData = this.filteredData.map((variety, i) => {
      const liftedPercentage = variety.allocatedQuantity > 0 ? 
        (variety.liftedQty / variety.allocatedQuantity) * 100 : 0;
      
      return [
        (i + 1).toString(),
        variety.cropName,
        variety.varietyName,
        this.formatNumber(variety.targetQty) || '0',
        this.formatNumber(variety.producedQty) || '0',
        this.formatNumber(variety.total_allocated_quantity) || '0',
        // variety.surplusDeficitStatus || '00',
        this.formatNumber(variety.liftedQty) || '0',
        // this.formatPercentage(liftedPercentage) + '%'
      ];
    });
  }

  if (!tableData.length) {
    doc.setFontSize(12);
    doc.text('No data available to export', 14, startY + 10);
    doc.save(`${fileName}_${now.getTime()}.pdf`);
    return;
  }


  autoTable(doc, {
    head: [tableHead],
    body: tableData,
    startY: startY,
    theme: 'grid',
    tableWidth: 'auto',
    margin: { 
      top: 5, 
      right: 14, 
      bottom: 20, 
      left: 14 
    },
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak',
      halign: 'center',
      valign: 'middle',
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      cellWidth: 'wrap'
    },
    headStyles: {
      fillColor: [248, 249, 250],
      textColor: [0, 0, 0],
      fontSize: 9,
      fontStyle: 'bold',
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      halign: 'center',
      valign: 'middle'
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255]
    },
    columnStyles: columnStyles,
    didDrawCell: (data) => {
      if (data.section === 'body') {
        const cellValue = data.cell.raw;

        // Color coding for percentages
        if (typeof cellValue === 'string' && cellValue.includes('%')) {
          const percentage = parseFloat(cellValue.replace('%', ''));
          if (percentage >= 80) {
            doc.setTextColor(40, 167, 69);
          } else if (percentage >= 50) {
            doc.setTextColor(255, 193, 7);
          } else {
            doc.setTextColor(220, 53, 69);
          }
        }
        
     
        if (typeof cellValue === 'string' && (cellValue.startsWith('(-') || cellValue.startsWith('(+'))) {
          if (cellValue.startsWith('(-')) {
            doc.setTextColor(220, 53, 69);
          } else if (cellValue.startsWith('(+')) {
            doc.setTextColor(40, 167, 69);
          }
        }
        
        doc.setTextColor(0, 0, 0);
      }
    },
    didDrawPage: (data) => {
      const pageCount = doc.getNumberOfPages();
      const currentPage = data.pageNumber;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Page ${currentPage} of ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
      
      doc.text(
        subtitle,
        14,
        doc.internal.pageSize.height - 10
      );
    }
  });

 
  const lastTablePosition = (doc as any).lastAutoTable.finalY;
  let totalRowData: any[] = [];
  
  if (this.currentLevel === 'state') {
    totalRowData = [
      'Total',
      `${totals.totalBSPCs} BSPCs`,
      totals.totalCrops.toString(),
      totals.totalVarieties.toString(),
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      this.formatNumber(totals.totalAllocatedQty),
      // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
      this.formatNumber(totals.totalLiftedQty),
      // this.formatPercentage(totals.totalLiftedPercentage) + '%'
    ];
  } 
  else if (this.currentLevel === 'group') {
    totalRowData = [
      'Total',
      `${totals.totalCrops} Crops`,
      totals.totalVarieties.toString(),
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      this.formatNumber(totals.totalAllocatedQty),
      // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
      this.formatNumber(totals.totalLiftedQty),
      // this.formatPercentage(totals.totalLiftedPercentage) + '%'
    ];
  } 
  else if (this.currentLevel === 'variety') {
    totalRowData = [
      'Total',
      `${totals.totalVarieties} Varieties`,
      '', 
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      this.formatNumber(totals.totalAllocatedQty),
      // this.formatSurplusDeficitSum(totals.totalTargetQty, totals.totalLiftedQty),
      this.formatNumber(totals.totalLiftedQty),
      // this.formatPercentage(totals.totalLiftedPercentage) + '%'
    ];
  }
  
  autoTable(doc, {
    body: [totalRowData],
    startY: lastTablePosition + 5,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 3,
      overflow: 'linebreak',
      halign: 'center',
      valign: 'middle',
      fontStyle: 'bold',
      lineColor: [0, 0, 0],
      lineWidth: 0.1
    },
    bodyStyles: {
      fillColor: [226, 239, 218]
    },
    columnStyles: columnStyles,
    margin: { 
      top: 0, 
      right: 14, 
      bottom: 0, 
      left: 14 
    }
  });


  const finalFileName = `${fileName}_${now.getTime()}.pdf`;
  doc.save(finalFileName);
}


  switchReport(type: string) {
    this.reportSwitched.emit(type);
  }

  checkIfActive(url: string) {
    if (!url) {
      return false;
    }
    
    try {
      const currentUrl = url.toLowerCase();
      const activeUrl = this.router.url.toLowerCase();
      
      return currentUrl.includes(activeUrl) || activeUrl.includes(currentUrl);
    } catch (error) {
      return false;
    }
  }




  calculateSurplusDeficitPercentage(targetQty: number, liftedQty: number): number {
    if (targetQty === 0) return 0;
    return ((liftedQty - targetQty) / targetQty) * 100;
  }
  


loadCropCodesWithVarieties() {
  
  this.isLoading = true;
  this.apiStatus = 'Loading crop codes and varieties...';

  const filters = {
    year: this.selectedYear,
    season: this.selectedSeason,
    cropType: this.selectedCropType
  };

  this.productionService.getCropCodesWithVarieties(filters).subscribe({
    next: (response) => {
      this.isLoading = false;

      if (response && response.EncryptedResponse) {
        if (response.EncryptedResponse.status_code === 200) {
          const apiData = response.EncryptedResponse.data;
          
          this.processCropCodesData(apiData);
          
          this.cropCodesData = apiData.crops_data.crops;
          this.summaryData = apiData.summary;
          this.appliedFilters = apiData.applied_filters;
          
        } else {
          this.apiStatus = 'No data from API';
          this.cropCodesData = [];
        }
      } else {
        this.apiStatus = 'Invalid response structure';
        this.cropCodesData = [];
      }
    },
    error: (error) => {
      this.isLoading = false;
      this.apiStatus = `API Error: ${error.message}`;
      this.cropCodesData = [];
    }
  });
  
}




prepareCharts(cropsData: any[]) {
  this.barChartData = {
    labels: cropsData.map(crop => crop.crop_name),
    datasets: [
      {
        label: 'Total Entries',
        data: cropsData.map(crop => crop.total_entries),
        backgroundColor: '#42A5F5'
      },
      {
        label: 'Total Varieties',
        data: cropsData.map(crop => crop.total_varieties),
        backgroundColor: '#FFA726'
      }
    ]
  };
}

loadCropCodesWithQuantities() {
  this.isLoading = true;
  this.apiStatus = 'Loading crop codes with quantities...';

  const filters = {
    year: this.selectedYear,
    season: this.selectedSeason,
    cropType: this.selectedCropType

  };

  this.productionService.getCropCodesWithVarieties(filters).subscribe({
    next: (response) => {
      this.isLoading = false;


      if (response && response.EncryptedResponse) {
        if (response.EncryptedResponse.status_code === 200) {
          const apiData = response.EncryptedResponse.data;
          
      
          this.processCropCodesData(apiData);
          
        } else {
          this.apiStatus = 'No data from API';
        }
      } else {
        this.apiStatus = 'Invalid response structure';
      }
    },
    error: (error) => {
      this.isLoading = false;
      this.apiStatus = `API Error: ${error.message}`;
    }
  });
}



processCropCodesData(apiData: any) {
  

  this.cropCodesData = apiData.crops_data.crops.map((crop: any) => ({
    crop_code: crop.crop_code,
    crop_name: crop.crop_name,
    hindi_name: crop.hindi_name,
    total_target_quantity: crop.total_target_quantity,
    total_processed_quantity: crop.total_processed_quantity,
    total_lifting_quantity: crop.total_lifting_quantity,
    balance_quantity: crop.balance_quantity,
    available_quantity: crop.available_quantity,
    // Varieties count
    total_varieties: crop.total_varieties,
    // STL Statistics
    stl_success_percentage: crop.stl_statistics?.success_stl_percentage || '0%',
    // Lifting Statistics
    total_lifting_records: crop.lifting_statistics?.total_lifting_records || 0,

    processed_percentage: crop.quantity_analysis?.processed_percentage || '0%',
    lifting_percentage: crop.quantity_analysis?.lifting_percentage || '0%',
    available_percentage: crop.quantity_analysis?.available_percentage || '0%',

    overall_status: crop.quantity_analysis?.overall_status || 'Unknown'
  }));
  
  this.summaryData = apiData.summary;
  

}

private processIndenterCropDetails(stateItem: any, apiData: any): void {
  
  if (apiData && apiData.crops_data && apiData.crops_data.length > 0) {

    this.selectedCropDetails = apiData.crops_data.map((crop: any) => {

      const targetQty = crop.total_target_quantity || 0;
      const processedQty = crop.total_processed_quantity || 0;
      const liftedQty = crop.total_lifting_quantity || 0;
      
    
      const surplusDeficit = processedQty - targetQty ;
      
    
      const liftedPercentage = targetQty > 0 ? 
        (liftedQty / targetQty) * 100 : 0;
      
     
      const availableQty = processedQty - liftedQty;
      
      return {
        cropGroup: stateItem.cropGroup,
        cropName: crop.crop_name || crop.crop_code,
        noOfVarieties: crop.total_varieties || 0,
        indentQty: crop.total_allocated_quantity || 0,
        targetQty: targetQty,
        producedQty: processedQty,
        liftedQty: liftedQty,
        total_allocated_quantity: crop.total_allocated_quantity || 0,
        liftedPercentage: liftedPercentage,
        availableQuantity: availableQty,
        balanceQuantity: crop.balance_quantity || 0,
        // Surplus/Deficit fields
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        unit: 'quintal',
        crop_code: crop.crop_code,
        user_id: stateItem.user_id,
      
        stlSuccessPercentage: crop.stl_success_percentage || '0%',
        totalLots: crop.total_lots || 0
      };
    });
    
    this.filteredData = [...this.selectedCropDetails];
    
    
  } else if (apiData && apiData.crop_codes_with_quantities && apiData.crop_codes_with_quantities.length > 0) {
  
    this.selectedCropDetails = apiData.crop_codes_with_quantities.map((crop: any) => {
      const targetQty = crop.target_quantity || 0;
      const liftedQty = crop.lifting_quantity || 0;
      const processedQty = crop.processed_quantity || 0;
      const surplusDeficit = processedQty - targetQty;
      const liftedPercentage = targetQty > 0 ? (liftedQty / targetQty) * 100 : 0;
      
      return {
        cropGroup: stateItem.cropGroup,
        cropName: crop.crop_name || crop.crop_code,
        noOfVarieties: crop.total_varieties || 0,
        targetQty: targetQty,
        producedQty: crop.processed_quantity || 0,
        liftedQty: liftedQty,
        liftedPercentage: liftedPercentage,
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        unit: 'quintal',
        crop_code: crop.crop_code
      };
    });
    
    this.filteredData = [...this.selectedCropDetails];
    
  } else {

    this.selectedCropDetails = [];
    this.filteredData = [];
    this.apiStatus = 'No crop data available for this indenter';
  }
}



showCropDetailsTable(item: any) {
  

  if (this.currentLevel === 'state') {
    this.addToNavigationStack('state');
  }
  
  this.showFilterSection = false;
  this.showCropDetails = true;
  this.currentLevel = 'group';
  
 
  this.loadRealCropDetails(item);
}

loadRealCropDetails(item: any): void {
  this.isLoading = true;
  this.apiStatus = 'Loading crop details from API...';

  const filters = {
    year: this.selectedYear,
    season: this.selectedSeason,
    cropType: this.selectedCropType,
    user_id: item.user_id, 
    user_name: item.cropGroup
  };



  this.productionService.getCropWiseIndenterData(filters).subscribe({
    next: (response) => {
      this.isLoading = false;
 

      if (response && response.EncryptedResponse) {
        if (response.EncryptedResponse.status_code === 200) {
          const apiData = response.EncryptedResponse.data;
          this.processRealCropDetails(item, apiData);
          
          
          this.addToNavigationStack('group', {
            cropDetails: this.selectedCropDetails
          });
          
        } else {
     
          this.navigationStack.pop();
          this.currentNavigationIndex--;
          this.apiStatus = 'No crop-wise data from API';
          this.selectedCropDetails = [];
          this.filteredData = [];
        }
      } else {
    
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        this.apiStatus = 'Invalid crop-wise response structure';
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
    },
    error: (error) => {
      this.isLoading = false;
  
      this.navigationStack.pop();
      this.currentNavigationIndex--;
      this.apiStatus = `Crop-wise API Error: ${error.message}`;
      this.selectedCropDetails = [];
      this.filteredData = [];
    }
  });
}


getCropSurplusDeficitDisplay(value: number): string {
 
  if (value > 0) {
   
    return `(-${this.formatNumber(Math.abs(value))})`;
  } else if (value < 0) {

    return `(+${this.formatNumber(Math.abs(value))})`;
  } else {
    return '00';
  }
}

private processRealCropDetails(item: any, apiData: any): void {
  if (apiData && apiData.crops_data && apiData.crops_data.length > 0) {
    this.selectedCropDetails = apiData.crops_data.map((crop: any) => {
      const targetQty = crop.total_target_quantity || 0;
      const processedQty = crop.total_processed_quantity || 0;
      const liftedQty = crop.total_lifting_quantity || 0;
      const allocatedQty = crop.total_allocated_quantity || 0;
      
      const liftedPercentage = targetQty > 0 ? 
        (liftedQty / targetQty) * 100 : 0;
      
      const surplusDeficitValue = processedQty - targetQty ;
      const surplusDeficitStatus = this.getSurplusDeficitStatus(surplusDeficitValue);
      const surplusDeficitColor = this.getSurplusDeficitColor(surplusDeficitValue);
      
      return {
        cropGroup: item.cropGroup,
        cropName: crop.crop_name || 'N/A',
        cropCode: crop.crop_code || 'N/A',
        noOfVarieties: crop.total_varieties || 0,
        indentQty: crop.total_indent_quantity || 0,
        targetQty: targetQty,
        producedQty: processedQty,
        liftedQty: liftedQty,
        allocatedQuantity: allocatedQty, 
        total_allocated_quantity: allocatedQty,
        liftedPercentage: liftedPercentage,
        surplusDeficit: surplusDeficitValue, 
        surplusDeficitStatus: surplusDeficitStatus,
        surplusDeficitColor: surplusDeficitColor,
        unit: crop.unit || 'quintal',
        user_id: item.user_id,
        originalData: crop
      };
    });

    this.filteredData = [...this.selectedCropDetails];
    this.apiStatus = `Crop details loaded: ${this.selectedCropDetails.length} crops`;
    
  } else {
    this.apiStatus = 'No crops data available for this indenter';
    this.selectedCropDetails = [];
    this.filteredData = [];
  }
}

  loadVarietyWiseReport(): void {
    if (!this.hasMinimumFilters()) {
      this.apiStatus = `Missing required filters: Year, Season or Crop Type`;
      return;
    }

    this.isLoading = true;
    this.apiStatus = 'Loading variety-wise report...';
    const apiFilters = {
      year: this.appliedFilters.year,
      season: this.appliedFilters.season,
      cropType: this.appliedFilters.crop_type,
      user_id: this.appliedFilters.user_id || '',
      user_name: this.appliedFilters.user_name || '',
      search_filter: this.appliedFilters.search_filter || '',
      year_from: this.appliedFilters.year_from || '',
      year_to: this.appliedFilters.year_to || ''
    };


    this.productionService.getCropCodesWithVarieties2(apiFilters).subscribe({
      next: (response) => {
        this.isLoading = false;


        if (response && response.EncryptedResponse) {
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.apiStatus = `API Success! Loaded ${apiData?.varieties_data?.length || 0} varieties`;
            

            this.processVarietyData(apiData);
            
            if (apiData.applied_filters) {
              this.appliedFilters = {
                ...this.appliedFilters,
                ...apiData.applied_filters
              };
            }
            
          } else {
            this.apiStatus = 'No data from API';
            this.varietyData = [];
            this.filteredData = [];
            this.summaryData = {};
          }
        } else {
          this.apiStatus = 'Invalid response structure';
          this.varietyData = [];
          this.filteredData = [];
          this.summaryData = {};
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.apiStatus = `API Error: ${error.message}`;
        this.varietyData = [];
        this.filteredData = [];
        this.summaryData = {};
      }
    });
  }

    private processVarietyData(apiData: any): void {
  
    
    if (apiData && apiData.varieties_data && apiData.varieties_data.length > 0) {
      this.varietyData = apiData.varieties_data.map((variety: any) => ({

        variety_code: variety.variety_code,
        variety_name: variety.variety_name,
        variety_hindi_name: variety.variety_hindi_name,
        variety_class: variety.variety_class,
        variety_release_year: variety.variety_release_year,
        
    
        crop_code: variety.crop_code,
        crop_name: variety.crop_name,
        crop_hindi_name: variety.crop_hindi_name,
        crop_group: variety.crop_group,

        total_entries: variety.total_entries,
        total_users: variety.total_users,
        total_bsp_ids: variety.total_bsp_ids,
        
  
        total_target_quantity: variety.total_target_quantity || 0,
        total_processed_quantity: variety.total_processed_quantity || 0,
        total_lifting_quantity: variety.total_lifting_quantity || 0,
        balance_quantity: variety.balance_quantity || 0,
        available_quantity: variety.available_quantity || 0,
        

        total_lots: variety.total_lots || 0,
        lot_details_summary: variety.lot_details_summary || [],
        

        total_lifting_records: variety.total_lifting_records || 0,
        lifting_details_summary: variety.lifting_details_summary || [],
        
   
        processed_percentage: variety.quantity_analysis?.processed_percentage || '0%',
        lifting_percentage: variety.quantity_analysis?.lifting_percentage || '0%',
        available_percentage: variety.quantity_analysis?.available_percentage || '0%',
        remaining_percentage: variety.quantity_analysis?.remaining_percentage || '0%',
        processing_status: variety.quantity_analysis?.processing_status || 'N/A',
        lifting_status: variety.quantity_analysis?.lifting_status || 'N/A',
        overall_status: variety.quantity_analysis?.overall_status || 'N/A',
        
        lifted_percentage: variety.total_target_quantity > 0 ? 
          ((variety.total_lifting_quantity / variety.total_target_quantity) * 100).toFixed(2) : 0,
        
        surplus_deficit: (variety.total_target_quantity || 0) - (variety.total_lifting_quantity || 0),
        surplus_deficit_status: this.getSurplusDeficitStatus(
          (variety.total_target_quantity || 0) - (variety.total_lifting_quantity || 0)
        ),
        surplus_deficit_color: this.getSurplusDeficitColor(
          (variety.total_target_quantity || 0) - (variety.total_lifting_quantity || 0)
        ),
        
        originalData: variety
      }));
      

      this.summaryData = apiData.summary || {};
      
      this.filteredData = [...this.varietyData];
      
 
      
    } else {
      this.apiStatus = 'No variety data available';
      this.varietyData = [];
      this.filteredData = [];
      this.summaryData = {};
    }
  }

    private initializeAppliedFilters(): void {
    if (this.searchData && this.searchData.search) {
      const searchObj = this.searchData.search;
      this.appliedFilters = {
        year: searchObj.year || this.selectedYear || '',
        season: searchObj.season || this.selectedSeason || '',
        crop_type: searchObj.cropType || this.selectedCropType || '',
        user_id: searchObj.user_id || '',
        user_name: searchObj.user_name || '',
        search_filter: searchObj.search_filter || '',
        year_from: searchObj.year_from || '',
        year_to: searchObj.year_to || ''
      };
    } else {
      this.appliedFilters = {
        year: this.selectedYear || '',
        season: this.selectedSeason || '',
        crop_type: this.selectedCropType || '',
        user_id: '',
        user_name: '',
        search_filter: '',
        year_from: '',
        year_to: ''
      };
    }
    

  }

  private hasMinimumFilters(): boolean {
    return !!(this.appliedFilters.year && this.appliedFilters.season && this.appliedFilters.crop_type);
  }

loadRealVarietyDetails(item: any): void {

  this.isLoading = true;
  this.apiStatus = 'Loading variety details from API...';

  // Get crop codes from all possible keys
  const cropCodesRaw = item.originalData
    ? (item.originalData.crop_codes ?? item.originalData.crop_code ?? item.originalData.cropCode ?? [])
    : (item.cropCode ?? []);

  // Normalize to array of strings, remove null/undefined/empty, remove duplicates
  let normalizedCropCodes: string[] = [];

  if (Array.isArray(cropCodesRaw)) {
    normalizedCropCodes = [...new Set(cropCodesRaw.filter(c => c != null && c !== '').map(String))];
  } else if (cropCodesRaw != null && cropCodesRaw !== '') {
    normalizedCropCodes = [String(cropCodesRaw)];
  }

  const filters = {
    year: this.selectedYear,
    season: this.selectedSeason,
    cropType: this.selectedCropType,
    crop_code:  normalizedCropCodes,
    user_id: item.user_id, 
    user_name: item.cropGroup
  };

  this.productionService.getCropCodesWithVarieties2(filters).subscribe({
    next: (response) => {
      this.isLoading = false;

      if (response && response.EncryptedResponse) {
        if (response.EncryptedResponse.status_code === 200) {
          const apiData = response.EncryptedResponse.data;
          this.processRealVarietyDetails(item, apiData);
          
          this.addToNavigationStack('variety', {
            varietyDetails: this.selectedCropDetails
          });
          
        } else {
          this.navigationStack.pop();
          this.currentNavigationIndex--;
          this.apiStatus = 'No variety-wise data from API';
          this.selectedCropDetails = [];
          this.filteredData = [];
        }
      } else {
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        this.apiStatus = 'Invalid variety-wise response structure';
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
    },
    error: (error) => {
      this.isLoading = false;
      this.navigationStack.pop();
      this.currentNavigationIndex--;
      this.apiStatus = `Variety-wise API Error: ${error.message}`;
      this.selectedCropDetails = [];
      this.filteredData = [];
    }
  });
}


private processRealVarietyDetails(item: any, apiData: any): void {
  if (apiData && apiData.varieties_data && apiData.varieties_data.length > 0) {
    this.selectedCropDetails = apiData.varieties_data.map((variety: any) => {
      const targetQty = variety.total_target_quantity || 0;
      const processedQty = variety.total_processed_quantity || 0;
      const liftedQty = variety.total_lifting_quantity || 0;
      const allocatedQty = variety.total_allocated_quantity || 0;
      
      const liftedPercentage = targetQty > 0 ? 
        (liftedQty / targetQty) * 100 : 0;
      

      const liftedVsAllocatedPercentage = allocatedQty > 0 ?
        (liftedQty / allocatedQty) * 100 : 0;
      
      const surplusDeficitValue = processedQty - targetQty ;

      const surplusDeficitStatus = this.getSurplusDeficitStatus(surplusDeficitValue);
      const surplusDeficitColor = this.getSurplusDeficitColor(surplusDeficitValue);
      
  
      const allocationStatus = this.getAllocationStatus(allocatedQty, variety.quantity_analysis?.allocation_status);
      
      return {
        cropGroup: item.cropGroup,
        cropName: variety.crop_name || 'N/A',
        varietyName: variety.variety_name || variety.variety_code || 'N/A',
        varietyCode: variety.variety_code || 'N/A',
        noOfVarieties: 1,
        indentQty: variety.total_indent_quantity || 0,
        targetQty: targetQty,
        producedQty: processedQty,
        liftedQty: liftedQty,
        allocatedQuantity: allocatedQty,
        total_allocated_quantity: allocatedQty,
        liftedPercentage: liftedPercentage,
        liftedVsAllocatedPercentage: liftedVsAllocatedPercentage,
        

        surplusDeficit: surplusDeficitValue,
        surplusDeficitStatus: surplusDeficitStatus,
        surplusDeficitColor: surplusDeficitColor,
        
        allocationStatus: allocationStatus,
        allocationStatusColor: this.getAllocationStatusColor(allocationStatus),
        
    
        unit: 'quintal',
        user_id: item.user_id,
        

        originalData: variety,
        

        allocationDetails: {
          allocation_ids: variety.allocation_ids || [],
          allocation_count: variety.allocation_count || 0,
          allocation_counter_records: variety.allocation_counter_records || 0,
          bsp_ids: variety.bsp_ids_sample || []
        }
      };
    });

    this.filteredData = [...this.selectedCropDetails];
    this.apiStatus = `Variety details loaded: ${this.selectedCropDetails.length} varieties`;
    
  } else {
    this.apiStatus = 'No variety data available for this BSPC';
    this.selectedCropDetails = [];
    this.filteredData = [];
  }
}
private getAllocationStatus(allocatedQty: number, apiStatus?: string): string {
  if (apiStatus) return apiStatus;
  
  if (allocatedQty > 0) {
    return 'Allocated';
  } else if (allocatedQty === 0) {
    return 'Not Allocated';
  } else {
    return 'Unknown';
  }
}

private getAllocationStatusColor(status: string): string {
  switch(status.toLowerCase()) {
    case 'allocated':
      return 'text-success fw-bold';
    case 'not allocated':
      return 'text-danger fw-bold';
    case 'partially allocated':
      return 'text-warning fw-bold';
    default:
      return 'text-muted';
  }
}

private getAllocationPercentage(target: number, allocated: number): string {
  if (target === 0) return '0%';
  return ((allocated / target) * 100).toFixed(2) + '%';
}


// calculateColumnSum(data: any[], columnName: string): number {
//   if (!data || !Array.isArray(data) || data.length === 0) return 0;
  
//   return data.reduce((sum, item) => {
//     const value = item[columnName];
//     if (value === null || value === undefined || value === 'NA') return sum;
//     return sum + (Number(value) || 0);
//   }, 0);
// }
calculateColumnSum(data: any[], columnName: string): number {
  if (!data || !Array.isArray(data) || data.length === 0) return 0;

  const sum = data.reduce((acc, item) => {
    const value = item[columnName];
    if (value === null || value === undefined || value === 'NA') return acc;
    return acc + (Number(value) || 0);
  }, 0);

  // ✅ FORCE 2 DECIMAL PRECISION
  return Math.round((sum + Number.EPSILON) * 100) / 100;
}

calculateSurplusDeficitSum(targetQty: number, liftedQty: number): number {
  return targetQty - liftedQty;
}
formatSurplusDeficitSum(targetQty: number, liftedQty: number): string {
  const surplusDeficit = targetQty - liftedQty;
  return this.getSurplusDeficitStatus(surplusDeficit);
}


}
