import { Component, EventEmitter, OnInit, OnDestroy, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder } from '@angular/forms'; 
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { Subscription } from 'rxjs';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import 'jspdf-autotable';
import jsPDF from 'jspdf';
import * as ExcelJS from 'exceljs';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-target-crop-wise',
  templateUrl: './target-crop-wise.component.html',
  styleUrls: ['./target-crop-wise.component.css']
})
export class TargetCropWiseComponent implements OnInit {
  @Input() selectedYear!: string;
  @Input() selectedSeason!: string;
  @Input() selectedCropType!: string;
  @Input() clickedChart!: string;
  
  cropGroupStatistics: any[] = [];
  selectedCropDetails: any[] = [];
  filteredData: any[] = [];
  
  totalCropGroups: number = 0;
  totalTargetQuantity: number = 0;
  totalTargetCropCount: number = 0;
  totalCrops: any;
  totalVarieties: number = 0;
  
  currentLevel: 'state' | 'group' | 'variety' = 'state';
  
  searchKeyword: string = '';
  showFilterSection: boolean = false;
  showExportOptions: boolean = false;
  cropGroups: string[] = [];
  
  selectedGroup: any = null;
  selectedCrop: any = null;
  
  isLoading: boolean = false;
  apiStatus: string = 'Waiting for filters...';
  showCropDetails: boolean = false;

  appliedFilters: any = {
    year: '',
    season: '',
    crop_type: ''
  };

  filter = {
    cropGroup: '',
    liftedPercent: ''
  };

  @Output() reportSwitched = new EventEmitter<string>();
  @Output() tableColumnClick = new EventEmitter<any>();

  private dataSubscription: Subscription = new Subscription();
  private filtersSubscription: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private productionService: ProductioncenterService,
    private seedService: SeedServiceService 
  ) { }

  ngOnInit(): void {
    this.loadCropGroupStatisticsWithFilters();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedYear'] || changes['selectedSeason'] || changes['selectedCropType']) {
      this.loadCropGroupStatisticsWithFilters();
    }
  }

  calculateLiftedPercentage(lifted: any, allocated: any): number {
  const liftedQty = Number(lifted) || 0;
  const allocatedQty = Number(allocated) || 0;

  if (allocatedQty === 0) return 0;

  const percentage = (liftedQty / allocatedQty) * 100;

  // ✅ CAP AT 100%
  return Math.min(
    Math.round((percentage + Number.EPSILON) * 100) / 100,
    100
  );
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

 
  private calculateSurplusDeficit(produceQty: number , targetQty: number): number {
    return (produceQty || 0) - (targetQty || 0);
  }


  getSurplusDeficitStatus(value: number): string {
    if (value > 0) {
      return `+${this.formatNumber(value)}`;
    } else if (value < 0) {
      return `-${this.formatNumber(Math.abs(value))}`;
    } else {
      return '0';
    }
  }


  getSurplusDeficitColor(value: number): string {
    if (value > 0) {
      return 'text-success';
    } else if (value < 0) {
      return 'text-danger';
    } else {
      return 'text-warning';
    }
  }

  private loadCropGroupStatisticsWithFilters(): void {
    const filters = {
      year: this.selectedYear,
      season: this.selectedSeason, 
      crop_type: this.selectedCropType 
    };

    this.appliedFilters = {
      year: this.selectedYear || 'All',
      season: this.selectedSeason || 'All',
      crop_type: this.selectedCropType || 'All'
    };

    if (!filters.year || !filters.season || !filters.crop_type) {
    
      return;
    }

    this.isLoading = true;

    this.productionService.getCropGroupStatistics1(filters).subscribe({
      next: (response: any) => {

        this.isLoading = false;
  
        if (response && response.EncryptedResponse) {
          if (response.EncryptedResponse.status_code === 200) {
            const responseData = response.EncryptedResponse.data;
            this.processCropGroupData(responseData.data || []);
             

            this.filteredData = [...this.cropGroupStatistics];
            // this.totalCropGroups = this.cropGroupStatistics.length;
            // this.totalCrops = responseData.total_crop_count || 0;
            // this.totalVarieties = responseData.total_variety_count || 0;

            this.totalCropGroups = responseData.data[0].complete_crop_group;
            this.totalCrops = responseData.data[0].complete_crop;
            this.totalVarieties =  responseData.data[0].complete_variety;;            
            if (responseData.applied_filters) {
              this.appliedFilters = {
                year: responseData.applied_filters.year || this.selectedYear || 'All',
                season: responseData.applied_filters.season || this.selectedSeason || 'All',
                crop_type: responseData.applied_filters.crop_type || this.selectedCropType || 'All'
              };
            }
            
          } else if (response.EncryptedResponse.status_code === 201) {
      
          } else {
       
          }
        } else {
   
        }
      },
      error: (error) => {
        this.isLoading = false;
  
      }
    });
  }

  private processCropGroupData(apiData: any[]): void {
    this.cropGroupStatistics = apiData.map((item: any) => {
      const surplusDeficit = this.calculateSurplusDeficit(
        item.total_produced_quantity || 0,
        item.total_target_quantity || 0
      );     
      return {
        ...item,
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        total_indent_quantity: (item.total_indent_quantity) || 0,
        calculated_allocation: item.calculated_allocation || surplusDeficit,
        total_allocated_quantity: item.total_allocated_quantity || 0,
        total_lifting_quantity: item.total_lifting_quantity || 0,
      };
    });
  }



  showCropDetailsTable(item: any): void {
  
    this.selectedGroup = item;
    this.currentLevel = 'group';
    this.showFilterSection = false;
    this.showCropDetails = true;   
    // item.group_code
    // item.crop_codes
    this.loadCropDetailsForGroup(item.group_code);
  }
  private loadCropDetailsForGroup(group_code: any): void {
    const payload = {
      search: {
        group_code: group_code,
        // crop_code : crop_codes,
        // search_filter: '',
        // year_from: '',
        // year_to: ''
         year: this.selectedYear || 'All',
        season: this.selectedSeason || 'All',
        crop_type: this.selectedCropType || 'All'
        
      }
    }; 

    
    this.seedService.postRequestCreator('get-crop-wise-report-by-crop-code-data', null, payload)
      .subscribe({
        next: (response: any) => {
          if (response?.EncryptedResponse?.status_code === 200) {
            const cropData = response.EncryptedResponse.data?.data || [];
            this.selectedCropDetails = this.processCropData(cropData);
            this.filteredData = [...this.selectedCropDetails];
          } else {
  
          }
        },

      });
  }

  private processCropData(cropData: any[]): any[] {
    return cropData.map((crop: any) => {
      const surplusDeficit = this.calculateSurplusDeficit(
        crop.total_produced_quantity || 0,
        crop.total_target_quantity || 0
      );
      
      return {
        ...crop,
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        calculated_allocation: crop.calculated_allocation || surplusDeficit,
        total_indent_quantity: (crop.total_indent_quantity) || 0,
        total_allocated_quantity: crop.total_allocated_quantity || 0,
        total_lifting_quantity: crop.total_lifting_quantity || 0,
      };
    });
  }



showVarietyDetailsTable(item: any): void {
  if (this.currentLevel === 'state') {

    this.showVarietyDetailsFromState(item);
  } else if (this.currentLevel === 'group') {

    this.selectedCrop = item;
    this.currentLevel = 'variety';
    this.searchKeyword = '';
    this.showVarietyDetailsForCrop(item);
  }
}

showVarietyDetailsFromState(item: any): void {
  this.selectedGroup = item;
  this.currentLevel = 'variety'; 
  this.showFilterSection = false;
  this.searchKeyword = '';
  
  this.loadVarietyDetailsForGroup(item.group_code, item.crop_codes);
}

  private loadVarietyDetailsForGroup(groupCode: string, crop_codes:any): void {
    const payload = {
      search: {
        group_code: groupCode,
        crop_code: crop_codes,
        // search_filter: '',
        // year_from: '',
        // year_to: ''
        year: this.selectedYear,
        season: this.selectedSeason,
        crop_type: this.selectedCropType,

      }
    };
    
    this.seedService.postRequestCreator('get-crop-wise-report-by-variety-data', null, payload)
      .subscribe({
        next: (response: any) => {
          if (response?.EncryptedResponse?.status_code === 200) {
            const responseData = response.EncryptedResponse.data;
            const varietyData = responseData?.data || [];
            this.selectedCropDetails = this.processVarietyData(varietyData);
            this.filteredData = [...this.selectedCropDetails];
          } else {
   
          }
        },

      });
  }

  private showVarietyDetailsForCrop(cropItem: any): void {
    const payload = {
      search: {
        group_code: this.selectedGroup?.group_code,
        crop_code: cropItem.crop_code,
        // search_filter: '',
        // year_from: '',
        // year_to: ''
        year: this.selectedYear,
        season: this.selectedSeason,
        crop_type: this.selectedCropType,
      }
    };
    
    this.seedService.postRequestCreator('get-crop-wise-report-by-variety-data', null, payload)
      .subscribe({
        next: (response: any) => {
          if (response?.EncryptedResponse?.status_code === 200) {
            const responseData = response.EncryptedResponse.data;
            const varietyData = responseData?.data || [];
            this.selectedCropDetails = this.processVarietyData(varietyData);
            this.filteredData = [...this.selectedCropDetails];
          } else {
            this.loadSampleVarietyDetails(cropItem);
          }
        },
        error: (error) => {
          this.loadSampleVarietyDetails(cropItem);
        }
      });
  }

  private processVarietyData(varietyData: any[]): any[] {
    return varietyData.map((variety: any) => {
      const surplusDeficit = this.calculateSurplusDeficit(
        variety.total_produced_quantity || 0,
        variety.total_target_quantity || 0
      );
      
      return {
        ...variety,
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        calculated_allocation: variety.calculated_allocation || surplusDeficit,
        total_indent_quantity: (variety.total_indent_quantity) || 0,
        total_allocated_quantity: variety.total_allocated_quantity || 0
      };
    });
  }



  private loadSampleVarietyDetails(cropItem: any): void {
    const varietyCount = cropItem.total_variety_count || 3;

    this.selectedCropDetails = Array.from({ length: varietyCount }, (_, i) => {
      const targetQty = Math.round((cropItem.total_target_quantity || 100) / varietyCount);
      const liftedQty = Math.round((cropItem.total_lifting_quantity || 80) / varietyCount);
      const surplusDeficit = targetQty - liftedQty;
      
      return {
        group_name: this.selectedGroup.group_name,
        crop_name: cropItem.crop_name,
        variety_name: `${cropItem.crop_name} Variety-${i + 1}`,
        total_target_quantity: targetQty,
        total_indent_quantity: Math.round(cropItem.total_indent_quantity),
        total_produced_quantity: Math.round((cropItem.total_produced_quantity || 90) / varietyCount),
        surplusDeficit: surplusDeficit,
        surplusDeficitStatus: this.getSurplusDeficitStatus(surplusDeficit),
        surplusDeficitColor: this.getSurplusDeficitColor(surplusDeficit),
        calculated_allocation: Math.round((cropItem.calculated_allocation || 10) / varietyCount),
        total_lifting_quantity: liftedQty,
        total_allocated_quantity: Math.round((cropItem.total_allocated_quantity || 85) / varietyCount)
      };
    });
    
    this.filteredData = [...this.selectedCropDetails];
  }

  applySearch(): void {
    if (!this.searchKeyword.trim()) {
      if (this.currentLevel === 'state') {
        this.filteredData = [...this.cropGroupStatistics];
      } else {
        this.filteredData = [...this.selectedCropDetails];
      }
      return;
    }
    
    const keyword = this.searchKeyword.toLowerCase().trim();
    
    let baseData: any[];
    if (this.currentLevel === 'state') {
      baseData = this.cropGroupStatistics;
    } else {
      baseData = this.selectedCropDetails;
    }

    this.filteredData = baseData.filter(item =>
      Object.values(item).some(value => 
        value?.toString().toLowerCase().includes(keyword)
      )
    );
  }

  applyFilter(): void {
    let baseData = this.currentLevel === 'state' ? this.cropGroupStatistics : this.selectedCropDetails;
    let filtered = [...baseData];
    
    if (this.filter.cropGroup) {
      filtered = filtered.filter(item => item.group_name === this.filter.cropGroup);
    }
    
    if (this.filter.liftedPercent) {
      filtered = filtered.filter(item => 
        this.calculateLiftedPercentage(item?.total_lifting_quantity, item?.total_allocated_quantity) >= +this.filter.liftedPercent
      );
    }
    
    this.filteredData = filtered;
  }

  toggleFilter(): void {
    this.showFilterSection = !this.showFilterSection;
  }

  toggleExportOptions(): void {
    this.showExportOptions = !this.showExportOptions;
  }

  switchReport(type: string): void {
    this.reportSwitched.emit(type);
  }

  onTableColumnClick(row: any, column: string): void {
    const payload = {
      selectedYear: this.selectedYear,
      selectedSeason: this.selectedSeason,
      selectedCropType: this.selectedCropType,
      clickedChart: this.clickedChart,
      clickedColumn: column,
      rowData: row
    };

    this.tableColumnClick.emit(payload);
  }

async exportToExcel(): Promise<void> {
  try {
    this.showExportOptions = false;
    
    let fileName: string;
    let title: string;
    let excelColumns: any[] = [];
    let data: any[] = this.filteredData;
    // console.log("this.filteredData",this.filteredData); 
    let totals: any = {};
    const crop_type = this.filteredData[0]?.group_code?.charAt(0) || '';
    const unitLabel = crop_type === 'H' ? 'Kg.' : 'Qt.';

    if (this.currentLevel === 'state') {
      fileName = 'Target_Crop_Group_Wise_Statistics';
      title = 'Target Crop Group Wise Statistics';
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'Crop Groups', width: 25, dbColumnName: 'group_name' },
        { name: 'No. of crops', width: 18, dbColumnName: 'total_crop_count' },
        { name: 'No of varieties (Nos)', width: 18, dbColumnName: 'total_variety_count' },
        { name: `Indent Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_indent_quantity' },
        { name: `Target Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_target_quantity' },
        { name: `Produced Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_produced_quantity' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 20, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_allocated_quantity' },
        { name: `Lifted Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_lifting_quantity' },
         
      ];
      //{ name: 'Lifted Percentage', width: 18, dbColumnName: 'lifted_percentage' }
      totals = {
        totalRecords: data.length,
        totalGroups: data.length,
        totalCrops: this.calculateColumnSum(data, 'total_crop_count'),
        totalVarieties: this.calculateColumnSum(data, 'total_variety_count'),
        totalIndentQty: this.calculateColumnSum(data, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(data, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(data, 'total_produced_quantity'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity'),
        totalLiftedQty: this.calculateColumnSum(data, 'total_lifting_quantity') 
      };
      // console.log("totals",totals);
      

      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
        
    } 
    else if (this.currentLevel === 'group') {
      fileName = `${this.selectedGroup?.group_name || 'Crop'}_Wise_Statistics`;
      title = `${this.selectedGroup?.group_name || 'Crop'} Wise Statistics`;
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'Crop Groups', width: 20, dbColumnName: 'group_name' },
        { name: 'Crop Name', width: 25, dbColumnName: 'crop_name' },
        { name: 'No of varieties', width: 18, dbColumnName: 'total_variety_count' },
        { name: `Indent Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_indent_quantity' },
        { name: `Target Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_target_quantity' },
        { name: `Produced Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_produced_quantity' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 20, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_allocated_quantity' },
        { name: `Lifted Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_lifting_quantity' },
        // { name: `Lifted Percentage`, width: 18, dbColumnName: 'lifted_percentage' }
      ];
      
      totals = {
        totalRecords: data.length,
        totalCrops: data.length,
        totalVarieties: this.calculateColumnSum(data, 'total_variety_count'),
        totalIndentQty: this.calculateColumnSum(data, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(data, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(data, 'total_produced_quantity'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalLiftedQty: this.calculateColumnSum(data, 'total_lifting_quantity'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity')
      };
      // console.log("totals",totals);
      
      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
        
    } 
    else if (this.currentLevel === 'variety') {
      fileName = `${this.selectedCrop?.crop_name || 'Variety'}_Wise_Statistics`;
      title = `${this.selectedCrop?.crop_name || 'Variety'} Wise Statistics`;
      excelColumns = [
        { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
        { name: 'Crop Groups', width: 20, dbColumnName: 'group_name' },
        { name: 'Crop Name', width: 20, dbColumnName: 'crop_name' },
        { name: 'Variety Name', width: 25, dbColumnName: 'variety_name' },
        { name: `Indent Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_indent_quantity' },
        { name: `Target Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_target_quantity' },
        { name: `Produced Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_produced_quantity' },
        { name: `Surplus/Deficit (${unitLabel})`, width: 20, dbColumnName: 'surplusDeficitStatus' },
        { name: `Allocated Quantity (${unitLabel})`, width: 20, dbColumnName: 'total_allocated_quantity' },
        { name: `Lifted Quantity (${unitLabel})`, width: 18, dbColumnName: 'total_lifting_quantity' },
        // { name: 'Lifted Percentage', width: 18, dbColumnName: 'lifted_percentage' }
      ];
      
      totals = {
        totalRecords: data.length,
        totalVarieties: data.length,
        totalIndentQty: this.calculateColumnSum(data, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(data, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(data, 'total_produced_quantity'),
        totalSurplusDeficit: this.calculateSurplusColumnSum(data, 'surplusDeficitStatus'),
        totalAllocatedQty: this.calculateColumnSum(data, 'total_allocated_quantity'),
        totalLiftedQty: this.calculateColumnSum(data, 'total_lifting_quantity'),

      };
      // console.log("totals",totals);
      
      // totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
      //   (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
        
    } else {
      fileName = 'Target_Crop_Wise_Statistics';
      title = 'Target Crop Wise Statistics';
      totals = {};
    }

    // Format data for Excel with integer counts
    const formattedData = data.map((rowData, index) => {
      const row: any = {};
      excelColumns.forEach(column => {
        if (column.isIndex) {
          row[column.dbColumnName] = index + 1;
        } 
        else if (column.dbColumnName === 'lifted_percentage') {
          const liftedQty = rowData.total_lifting_quantity || 0;
          const allocatedQty = rowData.total_allocated_quantity || 0;
          const percentage = allocatedQty > 0 ? (liftedQty / allocatedQty) * 100 : 0;
          row[column.dbColumnName] = this.formatPercentage(percentage) + '%';
        }
        else if (column.dbColumnName === 'surplusDeficitStatus') {
          row[column.dbColumnName] = rowData.surplusDeficitStatus || '0';
        }
        else if (column.dbColumnName === 'total_crop_count' || column.dbColumnName === 'total_variety_count') {
          // Format as integer without decimals
          const value = rowData[column.dbColumnName] || 0;
          row[column.dbColumnName] = Math.round(value).toString();
        }
        else {
          const value = rowData[column.dbColumnName];
          // Format numeric columns
          if (['total_target_quantity', 'total_produced_quantity', 
               'total_lifting_quantity', 'total_allocated_quantity'].includes(column.dbColumnName)) {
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
    const cropTypeDisplay = this.appliedFilters.crop_type || 'All';
    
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


    worksheet.addRow([]);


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

    excelColumns.forEach((column, index) => {
      if (column.width) {
        worksheet.getColumn(index + 1).width = column.width;
      }
    });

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
          `${totals.totalGroups} Groups`,
          Math.round(totals.totalCrops).toString(),
          Math.round(totals.totalVarieties).toString(),
          this.formatNumber(totals.totalIndentQty),
          this.formatNumber(totals.totalTargetQty),
          this.formatNumber(totals.totalProducedQty),
          // '',
          this.formatNumber(totals.totalSurplusDeficit),
          // this.formatSurplusDeficitSum(
          //   this.calculateSurplusDeficitSumFromStatus(data)
          // ),
          this.formatNumber(totals.totalAllocatedQty), 
          this.formatNumber(totals.totalLiftedQty)    
          ];

      } 
      else if (this.currentLevel === 'group') {
  totalRowValues = [
    'Total',
    '',
    `${totals.totalCrops} Crop`,
    Math.round(totals.totalVarieties).toString(),
    this.formatNumber(totals.totalIndentQty),
    this.formatNumber(totals.totalTargetQty),
    this.formatNumber(totals.totalProducedQty),
    // this.formatSurplusDeficitSum(
    //   this.calculateSurplusDeficitSumFromStatus(data)
    // ),
    this.formatNumber(totals.totalSurplusDeficit),
    this.formatNumber(totals.totalAllocatedQty), 
    this.formatNumber(totals.totalLiftedQty)      
  ];
}

      else if (this.currentLevel === 'variety') {
  totalRowValues = [
    'Total',
    '',
    '',
     `${totals.totalVarieties} Variety`,
    this.formatNumber(totals.totalIndentQty),
    this.formatNumber(totals.totalTargetQty),
    this.formatNumber(totals.totalProducedQty),
    // this.formatSurplusDeficitSum(
    //   this.calculateSurplusDeficitSumFromStatus(data)
    // ),
    this.formatNumber(totals.totalSurplusDeficit),
    this.formatNumber(totals.totalAllocatedQty), 
    this.formatNumber(totals.totalLiftedQty)      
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

    // Save Excel file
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
      title = 'Target Crop Wise - Crop Group Statistics';
      subtitle = 'Crop Group Statistics';
      fileName = 'Target_Crop_Group_Wise_Statistics';
      
      // Calculate totals for state level
      totals = {
        totalRecords: this.filteredData.length,
        totalGroups: this.filteredData.length,
        totalCrops: this.calculateColumnSum(this.filteredData, 'total_crop_count'),
        totalVarieties: this.calculateColumnSum(this.filteredData, 'total_variety_count'),
        totalIndentQty: this.calculateColumnSum(this.filteredData, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'total_produced_quantity'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'total_lifting_quantity'),
        totalAllocatedQty: this.calculateColumnSum(this.filteredData, 'total_allocated_quantity')
      };
      totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
        (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
      break;
      
    case 'group':
      title = `Target Crop Wise - ${this.selectedGroup?.group_name || 'Crop'} Details`;
      subtitle = 'Crop Statistics';
      fileName = `${this.selectedGroup?.group_name || 'Crop'}_Wise_Statistics`;
      
 
      totals = {
        totalRecords: this.filteredData.length,
        totalCrops: this.filteredData.length,
        totalVarieties: this.calculateColumnSum(this.filteredData, 'total_variety_count'),
        totalIndentQty: this.calculateColumnSum(this.filteredData, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'total_produced_quantity'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'total_lifting_quantity'),
        totalAllocatedQty: this.calculateColumnSum(this.filteredData, 'total_allocated_quantity')
      };
      totals.totalLiftedPercentage = totals.totalAllocatedQty > 0 ? 
        (totals.totalLiftedQty / totals.totalAllocatedQty) * 100 : 0;
      break;
      
    case 'variety':
      if (this.selectedCrop) {
        title = `Target Crop Wise - ${this.selectedCrop?.crop_name || 'Variety'} Details`;
      } else if (this.selectedGroup) {
        title = `Target Crop Wise - ${this.selectedGroup?.group_name || 'Group'} Variety Details`;
      } else {
        title = 'Target Crop Wise - Variety Details';
      }
      subtitle = 'Crop Variety';
      fileName = `${this.selectedCrop?.crop_name || 'Variety'}_Wise_Statistics`;
      

      totals = {
        totalRecords: this.filteredData.length,
        totalVarieties: this.filteredData.length,
        totalIndentQty: this.calculateColumnSum(this.filteredData, 'total_indent_quantity'),
        totalTargetQty: this.calculateColumnSum(this.filteredData, 'total_target_quantity'),
        totalProducedQty: this.calculateColumnSum(this.filteredData, 'total_produced_quantity'),
        totalLiftedQty: this.calculateColumnSum(this.filteredData, 'total_lifting_quantity'),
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
  

  doc.setFontSize(9);
  doc.setTextColor(108, 117, 125);
  doc.text(`Generated on: ${timestamp}`, 14, 30);
  

  const seasonDisplay = this.getSeasonDisplay(this.appliedFilters.season);
  const cropTypeDisplay = this.appliedFilters.crop_type || 'All';
  

  doc.setFillColor(108, 117, 125);
  const filterBarY = 35;
  doc.rect(14, filterBarY, doc.internal.pageSize.width - 28, 15, 'F');
  

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  
  const filterTextY = filterBarY + 9;
  
  doc.text('Year of Indent :', 20, filterTextY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${this.appliedFilters.year || 'All'}`, 55, filterTextY);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Season :', 90, filterTextY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${seasonDisplay}`, 115, filterTextY);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Crop Type :', 150, filterTextY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${cropTypeDisplay}`, 185, filterTextY);
  
  doc.setTextColor(0, 0, 0);
  

  let additionalInfoY = filterBarY + 20;
  if (this.currentLevel !== 'state') {
    const selectionName = this.selectedGroup?.group_name || this.selectedCrop?.crop_name || '';
    if (selectionName) {
      doc.setFontSize(10);
      doc.text(`Showing: ${selectionName}`, 14, additionalInfoY);
      additionalInfoY += 5;
    }
  }
  

  let startY = additionalInfoY + 3;
  if (this.currentLevel === 'state') {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Crop Groups: ${this.totalCropGroups}`, 14, startY);
    doc.text(`Total Crops: ${this.totalCrops}`, 80, startY);
    doc.text(`Total Varieties: ${this.totalVarieties}`, 140, startY);
    startY += 8;
  }

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(14, startY, doc.internal.pageSize.width - 14, startY);
  startY += 5;

  let tableData: any[] = [];
  let tableHead: any[] = [];
  let columnStyles: any = {};

  const pageWidth = doc.internal.pageSize.width;
  const availableWidth = pageWidth - 28;

  if (this.currentLevel === 'state') {
    tableHead = [
      'S.No', 
      'Crop Groups', 
      'No. of crops(Nos)', 
      'No of varieties (Nos)', 
      'Indent Quantity(Qtl)',
      'Target Quantity(Qtl)', 
      'Produced Quantity(Qtl)', 
      // 'Surplus/Deficit(Qtl)', 
      'Allocated Quantity',
      'Lifted Quantity'
    ];

    const totalColumns = 9;
    const fixedColumns = {
      0: 15,
      1: 45,
      2: 25,
      3: 25,
      8: 25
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
      item.group_name || 'NA',
      // Format as integer without decimals
      Math.round(item.total_crop_count || 0).toString(),
      Math.round(item.total_variety_count || 0).toString(),
      this.formatNumber(item.total_indent_quantity) || '0',
      this.formatNumber(item.total_target_quantity) || '0',
      this.formatNumber(item.total_produced_quantity) || '0',
      // item.surplusDeficitStatus || '0',
      this.formatNumber(item.total_allocated_quantity) || '0',
      this.formatNumber(item.total_lifting_quantity) || '0',
    ]);
    
  } else if (this.currentLevel === 'group') {
    tableHead = [
      'S.No', 
      'Crop Groups', 
      'Crop Name', 
      'No of varieties (Nos)', 
      'Indent Quantity(Qtl)', 
      'Target Quantity(Qtl)', 
      'Produced Quantity(Qtl)', 
      // 'Surplus/Deficit(Qtl)', 
      'Allocated Quantity',
      'Lifted Quantity', 
      // 'Lifted Percentage'
    ];
    
    const totalColumns = 9;
    const fixedColumns = {
      0: 15,
      1: 35,
      2: 35,
      3: 25,
      8: 25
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
    
    tableData = this.filteredData.map((crop, i) => [
      (i + 1).toString(),
      crop.group_name || 'NA',
      crop.crop_name || 'NA',
      // Format as integer without decimals
      Math.round(crop.total_variety_count || 0).toString(),
      this.formatNumber(crop.total_indent_quantity) || '0',
      this.formatNumber(crop.total_target_quantity) || '0',
      this.formatNumber(crop.total_produced_quantity) || '0',
      // crop.surplusDeficitStatus || '0',
      this.formatNumber(crop.total_allocated_quantity) || '0',
      this.formatNumber(crop.total_lifting_quantity) || '0',
      // this.formatPercentage(this.calculateLiftedPercentage(crop?.total_lifting_quantity, crop?.total_allocated_quantity)) + '%'
    ]);
    
  } else if (this.currentLevel === 'variety') {
    tableHead = [
      'S.No', 
      'Crop Groups', 
      'Crop Name', 
      'Variety Name', 
      'Indent Quantity(Qtl)', 
      'Target Quantity(Qtl)', 
      'Produced Quantity(Qtl)', 
      // 'Surplus/Deficit', 
      'Allocated Quantity',
      'Lifted Quantity', 
    ];
    
    const totalColumns = 9;
    const fixedColumns = {
      0: 15,
      1: 30,
      2: 30,
      3: 35,
      8: 25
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
          halign: i === 1 || i === 2 || i === 3 ? 'left' : 'center',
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
    
    tableData = this.filteredData.map((variety, i) => [
      (i + 1).toString(),
      variety.group_name || 'NA',
      variety.crop_name || 'NA',
      variety.variety_name || 'NA',
      this.formatNumber(variety.total_indent_quantity) || '0',
      this.formatNumber(variety.total_target_quantity) || '0',
      this.formatNumber(variety.total_produced_quantity) || '0',
      // variety.surplusDeficitStatus || '0',
      this.formatNumber(variety.total_allocated_quantity) || '0',
      this.formatNumber(variety.total_lifting_quantity) || '0',
    ]);
  }

  // Check if there's data to export
  if (!tableData.length) {
    doc.setFontSize(12);
    doc.text('No data available to export', 14, startY + 10);
    doc.save(`${fileName}_${now.getTime()}.pdf`);
    return;
  }

  // Generate main table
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
      `${totals.totalGroups} Groups`,
      Math.round(totals.totalCrops).toString(),
      Math.round(totals.totalVarieties).toString(),
      this.formatNumber(totals.totalIndentQty),
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      // this.formatSurplusDeficitSumFromStatus(this.filteredData),
      this.formatNumber(totals.totalAllocatedQty),
      this.formatNumber(totals.totalLiftedQty),
    ];
  } 
  else if (this.currentLevel === 'group') {
    totalRowData = [
      'Total',
      `${totals.totalCrops} Crops`,
      '', 
      Math.round(totals.totalVarieties).toString(),
      this.formatNumber(totals.totalIndentQty),
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      // this.formatSurplusDeficitSum(this.calculateSurplusDeficitSumFromStatus(this.filteredData)),
      this.formatNumber(totals.totalAllocatedQty),
      this.formatNumber(totals.totalLiftedQty),
    ];
  } 
  else if (this.currentLevel === 'variety') {
    totalRowData = [
      'Total',
      '',
      '', 
      `${totals.totalVarieties} Varieties`,
      this.formatNumber(totals.totalIndentQty),
      this.formatNumber(totals.totalTargetQty),
      this.formatNumber(totals.totalProducedQty),
      // this.formatSurplusDeficitSumFromStatus(this.filteredData),
      this.formatNumber(totals.totalAllocatedQty),
      this.formatNumber(totals.totalLiftedQty),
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

  // Save PDF
  const finalFileName = `${fileName}_${now.getTime()}.pdf`;
  doc.save(finalFileName);
}



  private getCurrentLevelName(): string {
    switch (this.currentLevel) {
      case 'state': return 'Crop_Groups';
      case 'group': return this.selectedGroup?.group_name ? `${this.selectedGroup.group_name}_Crops` : 'Crops';
      case 'variety': return this.selectedCrop?.crop_name ? `${this.selectedCrop.crop_name}_Varieties` : 'Varieties';
      default: return 'Report';
    }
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

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    if (this.filtersSubscription) {
      this.filtersSubscription.unsubscribe();
    }
  }

    formatPercentage(value: any): string {
    if (value === null || value === undefined || value === '') return '0.000';
    
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) return '0.000';
    
    return numValue.toFixed(3);
  }


//   calculateColumnSum(data: any[], columnName: string): number {
//   if (!data || !Array.isArray(data) || data.length === 0) return 0;
  
//   return data.reduce((sum, item) => {
//     const value = Number(item[columnName]) || 0;
//     return sum + value;
//   }, 0);
// }

calculateColumnSum111(data: any[], columnName: string): number {
  if (!data || !Array.isArray(data) || data.length === 0) return 0;

  const sum = data.reduce((total, item) => {
    const value = Number(item[columnName]) || 0;
    return total + value;
  }, 0);

  // if integer, return as-is; else round to 3 decimals
  return Number.isInteger(sum)
    ? sum
    : Number(sum.toFixed(3));
}
calculateColumnSum(data: any[], columnName: string): number {
  if (!Array.isArray(data) || data.length === 0) return 0;

  const sum = data.reduce((total, item) => {
    let value = item[columnName];

    if (value === null || value === undefined) return total;

    // Remove commas if present (e.g., "1,000.00")
    if (typeof value === 'string') {
      value = value.replace(/,/g, '').trim();
    }

    const numericValue = parseFloat(value);

    return total + (isNaN(numericValue) ? 0 : numericValue);
  }, 0);

  return Number.isInteger(sum)
    ? sum
    : Number(sum.toFixed(2));   // 2 decimals is better for Qt/Kg
}


calculateSurplusDeficitSum(data: any[]): number {
  if (!data || !Array.isArray(data) || data.length === 0) return 0;
  
  return data.reduce((sum, item) => {
    const produced = Number(item['total_produced_quantity']) || 0;
    const target = Number(item['total_target_quantity']) || 0;
    return sum + (produced - target);
  }, 0);
}

formatSurplusDeficitSum(sum: number): string {
  if (sum === 0) return '0';
  
  if (sum > 0) {
    return `+${this.formatNumber(sum)}`;
  } else {
    return `-${this.formatNumber(Math.abs(sum))}`;
  }
}

calculateSurplusColumnSum1(formatdata: any[], column_type: string): number {
  console.log('-----formatdata For Surplus', formatdata);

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


calculateSurplusDeficitSumFromStatus(data: any[]): number {
  if (!data || !Array.isArray(data) || data.length === 0) return 0;
  
  return data.reduce((sum, item) => {
    const status = item['surplusDeficitStatus'];
    if (!status || status === 'NA' || status === '0') return sum;
    

    const match = status.match(/[+-]?\d+(\.\d+)?/);
    if (match) {
      const value = parseFloat(match[0]);

      if (status.includes('(-')) {
        return sum - Math.abs(value);
      } else {
        return sum + Math.abs(value);
      }
    }
    return sum;
  }, 0);
}

goBack(): void {

  const navigationStack = ['state', 'group', 'variety'];
  const currentIndex = navigationStack.indexOf(this.currentLevel);
  
  if (currentIndex > 0) {

    const previousLevel = navigationStack[currentIndex - 1];
    this.currentLevel = previousLevel as any;
    
    switch (previousLevel) {
      case 'state':

        this.selectedGroup = null;
        this.selectedCrop = null;
        this.filteredData = [...this.cropGroupStatistics];
        this.selectedCropDetails = [];
        break;
        
      case 'group':
   
        this.selectedCrop = null;
    
        if (this.selectedGroup) {

          this.loadCropDetailsForGroup(this.selectedGroup.group_code);
        }
        break;
    }
  }
  
  this.searchKeyword = '';
  this.showFilterSection = false;
}
}
