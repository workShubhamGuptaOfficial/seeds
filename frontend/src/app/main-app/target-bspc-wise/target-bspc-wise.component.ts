import { Component, EventEmitter, OnInit, Output, Input, SimpleChanges } from '@angular/core';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import 'jspdf-autotable';
import { Router } from '@angular/router'; 
import jsPDF from 'jspdf';
import * as ExcelJS from 'exceljs';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
@Component({
  selector: 'app-target-bspc-wise',
  templateUrl: './target-bspc-wise.component.html',
  styleUrls: ['./target-bspc-wise.component.css']
})
export class TargetBspcWiseComponent implements OnInit {
  @Output() reportSwitched = new EventEmitter<string>();
  @Output() tableColumnClick = new EventEmitter<any>();
  @Input() selectedYear: string = '';
  @Input() selectedSeason: string = '';
  @Input() selectedCropType: string = '';
  @Input() clickedChart: string = '';

  cropData: any[] = [];
  filteredData: any[] = [];
  originalStateData: any[] = [];
  selectedCropDetails: any[] = [];
  userNames: string[] = [];
  stateDetails: any[] = [];
  
  currentLevel: 'state' | 'group' | 'crop' | 'variety' | 'final' | 'details' = 'state';
  showFilterSection = false;
  showCropDetails: boolean = false;
  searchKeyword: string = '';
  showExportOptions = false;
  showFilter = false;

  isLoading: boolean = false;
  state_code = null;
  group_code = null;
  crop_code = null;

  appliedFilters: any = {
    year: '',
    season: '',
    crop_type: ''
  };

  private navigationStack: { level: string, data?: any }[] = [];
  private currentNavigationIndex: number = -1;

  currentState: any = null;
  currentSPA: any = null;
  currentCrop: any = null;

  // Filter
  filter = {
    user_name: '',
    liftedPercent: ''
  };

  constructor(private productionService: ProductioncenterService, private router: Router) { }

  ngOnInit(): void {
    this.appliedFilters = {
      year: this.selectedYear || 'All',
      season: this.selectedSeason || 'All',
      crop_type: this.selectedCropType || 'All'
    };
    this.addToNavigationStack('state');
    window.addEventListener('triggerTargetIdenterLoad', (event: any) => {    
      this.loadRealData();
    });
    this.addToNavigationStack('state');
  }

  ngOnChanges(changes: SimpleChanges): void { 
    if (changes['selectedYear'] || changes['selectedSeason'] || changes['selectedCropType']) {
      this.appliedFilters = {
        year: this.selectedYear || 'All',
        season: this.selectedSeason || 'All',
        crop_type: this.selectedCropType || 'All'
      };
    }
    if (this.selectedYear && this.selectedSeason && this.selectedCropType) {
      this.loadRealData();
    }
  }

  loadRealData(): void {
    if (!this.selectedYear || !this.selectedSeason || !this.selectedCropType) {
      return;
    }
    this.clearNavigationStack();
    this.addToNavigationStack('state');
    this.isLoading = true;
    const filters = {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType
    };
    this.productionService.getIndentBreederData(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
             this.userNames = apiData.indenter_wise_report_complete_data.map(
              (item: any) => item.user_name
            );
            if (apiData.applied_filters) {
              this.appliedFilters = {
                year: apiData.applied_filters.year || this.selectedYear || 'All',
                season: apiData.applied_filters.season || this.selectedSeason || 'All',
                crop_type: apiData.applied_filters.cropType || this.selectedCropType || 'All'
              };
            }
            this.processApiDataForStateTable(apiData);
          } else {
            this.cropData = [];
            this.filteredData = [];
          }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('TargetBSPCWise - API ERROR:', error);
        this.cropData = [];
        this.filteredData = [];
      }
    });
  }

  goBack(): void {
    this.showFilterSection = false;
    if (this.navigationStack.length > 0 && this.currentNavigationIndex > 0) {
      this.currentNavigationIndex--;
      const previousState = this.navigationStack[this.currentNavigationIndex];
      this.currentLevel = previousState.level as any;
      switch (this.currentLevel) {
        case 'state':
          this.filteredData = [...this.cropData];
          this.state_code = null;
          this.group_code = null;
          this.crop_code = null;
          this.showCropDetails = false;
          break;
        case 'details':
          if (previousState.data) {
            this.stateDetails = previousState.data.stateDetails;
            this.filteredData = [...this.stateDetails];
          }
          break;
        case 'group':
          if (previousState.data) {
            this.selectedCropDetails = previousState.data.cropDetails;
            this.filteredData = [...this.selectedCropDetails];
            this.showCropDetails = true;
          }
          break;
      }
      if (this.currentNavigationIndex === 0) {
        this.clearNavigationStack();
      }
    } else {
      this.currentLevel = 'state';
      this.filteredData = [...this.cropData];
      this.state_code = null;
      this.group_code = null;
      this.crop_code = null;
      this.showCropDetails = false;
      this.clearNavigationStack();
    }
    this.searchKeyword = '';
    this.applySearch();
  }

  clearNavigationStack(): void {
    this.navigationStack = [];
    this.currentNavigationIndex = -1;
  }

  addToNavigationStack(level: string, data?: any): void {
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

  applyFilter() {
    this.filteredData = this.cropData.filter(item => {
      return (
        (this.filter.user_name ? item.user_name == this.filter.user_name : true) &&
        (this.filter.liftedPercent ? item.liftedPercentage >= +this.filter.liftedPercent : true)
      );
    });
  }

  applySearch() {
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (!keyword) {
      if (this.currentLevel === 'state') {
        this.filteredData = [...this.cropData];
      } else if (this.currentLevel === 'details') {
        this.filteredData = [...this.stateDetails];
      } else {
        this.filteredData = [...this.selectedCropDetails];
      }
      return;
    }
    let baseData;
    if (this.currentLevel === 'state') {
      baseData = this.cropData;
    } else if (this.currentLevel === 'details') {
      baseData = this.stateDetails;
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

  showCropDetailsTable(item: any) {
    this.currentState = item;
    this.currentSPA = null;
    this.currentCrop = null;
    if (this.currentLevel === 'state') {
      this.addToNavigationStack('state');
    } else if (this.currentLevel === 'details') {
      this.addToNavigationStack('details', {
        stateDetails: this.stateDetails
      });
    }
    
    this.showFilterSection = false;
    this.showCropDetails = true;
    this.currentLevel = 'group';
    this.isLoading = true;
    const filters = {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType,
      user_id: item.user_id,
      user_name: item.user_name
    };

    this.productionService.getCropWiseBreederData(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.processCropDetailsForState(item, apiData);
            this.addToNavigationStack('group', {
              cropDetails: this.selectedCropDetails
            });
          } else {
            this.navigationStack.pop();
            this.currentNavigationIndex--;
            this.selectedCropDetails = [];
            this.filteredData = [];
          }
      },
      error: (error) => {
        this.isLoading = false;
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        console.error('Crop-wise API ERROR:', error);
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
    });
  }

  processCropDetailsForState(stateItem: any, apiData: any): void {
    if (apiData && apiData.crop_wise_data && apiData.crop_wise_data.length > 0) {
      this.selectedCropDetails= apiData.crop_wise_data
      this.filteredData = [...this.selectedCropDetails];
    } else {
      this.selectedCropDetails = [];
      this.filteredData = [];
    }
  }

  showVarietyDetailsTable(item: any): void {
    this.currentCrop = item;
    if (this.currentLevel === 'group') {
      this.addToNavigationStack('group', {
        cropDetails: this.selectedCropDetails
      });
    }
      this.showFilterSection = false;
      this.currentLevel = 'variety';
      this.isLoading = true;
      const filters = {
        year: this.selectedYear,
        season: this.selectedSeason,
        cropType: this.selectedCropType,
        user_id: item.user_id,
        user_name: item.user_name,
        crop_code: item.crop_code
      };
      this.productionService.getVarietyWiseBreederData(filters).subscribe({
        next: (response) => {
          this.isLoading = false;
            if (response.EncryptedResponse.status_code === 200) {
              const apiData = response.EncryptedResponse.data;
              this.processCropSpecificVarietyDetails(item, apiData);
            } else {
              this.selectedCropDetails = [];
              this.filteredData = [];
            }
        },
        error: (error) => {
          this.isLoading = false;
          console.error(' Variety-wise API ERROR:', error);
          this.selectedCropDetails = [];
          this.filteredData = [];
        }
      });
  }

  processCropSpecificVarietyDetails(cropItem: any, apiData: any): void {
    if (apiData && apiData.variety_data && apiData.variety_data.length > 0) {
      this.selectedCropDetails= apiData.variety_data;
      this.filteredData = [...this.selectedCropDetails];
      } else {
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
  }

  processAllVarietiesForState(stateItem: any, apiData: any): void {
    if (apiData && apiData.variety_data && apiData.variety_data.length > 0) {
      this.selectedCropDetails= apiData.variety_data
      this.filteredData = [...this.selectedCropDetails];
    } else {
      this.selectedCropDetails = [];
      this.filteredData = [];
    }
  }

  processUserSpecificVarieties(userItem: any, apiData: any): void {
    if (apiData && apiData.variety_data && apiData.variety_data.length > 0) {
      this.selectedCropDetails = apiData.variety_data
      this.filteredData = [...this.selectedCropDetails];
    } else {
      this.selectedCropDetails = [];
      this.filteredData = [];
    }
  }

  formatPercentage(value: any): string {
    if (value === null || value === undefined || value === '') return '0.000';
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '0.000';
    return numValue.toFixed(3);
  }

  getSeasonDisplay(seasonCode: string): string {
    if (!seasonCode || seasonCode === 'All') return 'All';
    switch(seasonCode.trim()) {
      case 'K': return 'Kharif';
      case 'R': return 'Rabi';
      case 'S': return 'Summer';
      case 'O': return 'Others';
      default: return seasonCode;
    }
  }

  getCropTypeDisplay(cropType: string): string {
    if (!cropType || cropType === 'All') return 'All';
    switch(cropType.trim().toLowerCase()) {
      case 'a': return 'Agriculture';
      case 'h': return 'Horticulture';
      default: return cropType;
    }
  }

  async exportToExcel(): Promise<void> {
    try {
      this.showExportOptions = false;
      let fileName: string;
      let title: string;
      let excelColumns: any[] = [];
      let data: any[] = [];    
      if (this.currentLevel === 'state') {
        fileName = 'Target_Indenter_Wise_Statistics';
        title = 'Target Indenter Wise Statistics';
        excelColumns = [
          { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
          { name: 'States', width: 25, dbColumnName: 'user_name' },
          { name: 'No. of Crops', width: 15, dbColumnName: 'total_crops' },
          { name: 'No. of Varieties', width: 20, dbColumnName: 'total_varieties' },
          { name: 'Indent Qty', width: 18, dbColumnName: 'total_indent_quantity' },
          { name: 'Allocated Qty', width: 18, dbColumnName: 'total_allocated_quantity' },
          { name: 'Lifted Qty', width: 15, dbColumnName: 'total_lifting_quantity' },
          { name: 'Lifted %', width: 15, dbColumnName: 'lifted_percentage' }
        ];
      } else if (this.currentLevel === 'details') {
        fileName = 'Target_Indenter_Wise_SPA_Statistics';
        title = 'Target Indenter Wise SPA Statistics';
        excelColumns = [
          { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
          { name: 'SPA Name', width: 25, dbColumnName: 'spa_name' },
          { name: 'Crops Name', width: 25, dbColumnName: 'crop_names' },
          { name: 'No. of Varieties', width: 18, dbColumnName: 'no_of_varieties' },
          { name: 'Total Indent Qty', width: 18, dbColumnName: 'total_indent_quantity' },
          { name: 'Allocated Qty', width: 18, dbColumnName: 'total_allocated_quantity' },
          { name: 'Lifted Qty', width: 15, dbColumnName: 'total_lifting_quantity' },
          { name: 'Lifting %', width: 15, dbColumnName: 'lifted_percentage' }
        ];
      } else if (this.currentLevel === 'group') {
        fileName = 'Target_Indenter_Wise_Crop_Statistics';
        title = 'Target Indenter Wise Crop Statistics';
        excelColumns = [
          { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
          { name: 'Crop Name', width: 25, dbColumnName: 'crop_name' },
          { name: 'No. of Varieties', width: 18, dbColumnName: 'no_of_varieties' },
          { name: 'Indent Qty', width: 15, dbColumnName: 'indent_quantity' },
          { name: 'Allocated Qty', width: 15, dbColumnName: 'allocated_quantity' },
          { name: 'Lifted Qty', width: 15, dbColumnName: 'lifted_quantity' },
          { name: 'Lifting %', width: 15, dbColumnName: 'lifted_percentage' }
        ];
      } else if (this.currentLevel === 'variety') {
        fileName = 'Target_BSPC_Variety_Wise_Statistics';
        title = 'Target BSPC Variety Wise Statistics';
        excelColumns = [
          { name: 'S.No', width: 8, dbColumnName: 'index', isIndex: true },
          { name: 'SPA Name', width: 20, dbColumnName: 'user_name' },
          { name: 'Crop Name', width: 20, dbColumnName: 'crop_name' },
          { name: 'Variety Name', width: 25, dbColumnName: 'variety_name' },
          { name: 'Indent Qty', width: 15, dbColumnName: 'indent_quantity' },
          { name: 'Allocated Qty', width: 15, dbColumnName: 'allocated_quantity' },
          { name: 'Lifted Qty', width: 15, dbColumnName: 'lifted_quantity' },
          { name: 'Lifting %', width: 15, dbColumnName: 'lifted_percentage' }
        ];
      } else {
        fileName = 'Target_Indenter_Wise_Statistics';
        title = 'Target Indenter Wise Statistics';
      }
      data = this.filteredData;
      const formattedData = data.map((rowData, index) => {
        const row: any = {};
        excelColumns.forEach(column => {
          if (column.isIndex) {
            row[column.dbColumnName] = index + 1;
          } else {
            const value = rowData[column.dbColumnName];
            if (['indent_quantity', 'allocated_quantity', 'lifted_quantity','total_indent_quantity','total_allocated_quantity','total_lifting_quantity','lifted_percentage'].includes(column.dbColumnName)) {
              row[column.dbColumnName] = value ? this.formatNumber(value) : '0';
            } else {
              row[column.dbColumnName] = value || '';
            }
          }
        });
        return row;
      });
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(title);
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
          left: { style: 'thick' },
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
          
          // Alternating row colors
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
        });
      });
    
      if (data.length > 0) {
        worksheet.addRow([]);
        let totalRowValues: any[] = [];
        if (this.currentLevel === 'state') {
          const totals = this.getStateTotals();
          if (totals) {
            totalRowValues = [
              'Total',
              `${totals.total_states} States`,
              totals.total_crops.toString(),
              totals.total_varieties.toString(),
              this.formatNumber(totals.total_indent_quantity),
              this.formatNumber(totals.total_allocated_quantity),
              this.formatNumber(totals.total_lifting_quantity),
              ''
            ];
          }
        } else if (this.currentLevel === 'details') {
          const totals = this.getDetailsTotals();
          if (totals) {
            totalRowValues = [
              'Total',
              `${totals.total_spas} SPAs`,
              '',
              totals.no_of_varieties.toString(),
              this.formatNumber(totals.total_indent_quantity),
              this.formatNumber(totals.total_allocated_quantity),
              this.formatNumber(totals.total_lifting_quantity),
              ''
            ];
          }
        } else if (this.currentLevel === 'group') {
          const totals = this.getGroupTotals();
          if (totals) {
            totalRowValues = [
              'Total',
              `${totals.total_crops} Crops`,
              totals.no_of_varieties.toString(),
              this.formatNumber(totals.indent_quantity),
              this.formatNumber(totals.allocated_quantity),
              this.formatNumber(totals.lifted_quantity),
              ''
           ];
          }
        } else if (this.currentLevel === 'variety') {
          const totals = this.getVarietyTotals();
          if (totals) {
            totalRowValues = [
              'Total',
              '',
              '',
              `${totals.total_varieties} Varieties`,
              this.formatNumber(totals.indent_quantity),
              this.formatNumber(totals.allocated_quantity),
              this.formatNumber(totals.lifted_quantity),
              ''
            ];
          }
        }
        
        if (totalRowValues.length > 0) {
          const totalRow = worksheet.addRow(totalRowValues);
          totalRow.height = 25;
          totalRow.eachCell((cell) => {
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
      }
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const timestamp = new Date().getTime();
      const finalFileName = `${fileName}_${timestamp}.xlsx`;
      saveAs(blob, finalFileName);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting to Excel. Please try again.');
    }
  }

  formatNumber(value: any): string {
    if (value === null || value === undefined) return '0';
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '0';
    return numValue.toFixed(2);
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

    // Set title based on current level
    let title = '';
    let levelText = '';
    
    if (this.currentLevel === 'state') {
      title = 'Target Indenter Wise - Group Level';
      levelText = 'Indenter Wise Group';
    } else if (this.currentLevel === 'details') {
      title = 'Target Indenter Wise - SPA Level';
      levelText = 'Indenter Wise Crop';
    } else if (this.currentLevel === 'group') {
      title = 'Target Indenter Wise - Crop Level';
      levelText = 'Indenter Wise Crop';
    } else if (this.currentLevel === 'variety') {
      title = 'Target Indenter Wise - Variety Level';
      levelText = 'Indenter Wise Variety';
    }
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(220, 53, 69);
    doc.text(title, 14, 15);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(108, 117, 125);
    doc.text(`Generated on: ${timestamp}`, 14, 22);

    if (this.currentLevel !== 'state') {
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      // const selectionName = this.getCurrentSelectionName();
      // doc.text(`Showing: ${selectionName}`, 14, 30);
    }

    const seasonDisplay = this.getSeasonDisplay(this.appliedFilters.season);
    const cropTypeDisplay = this.getCropTypeDisplay(this.appliedFilters.crop_type);
    
    doc.setFillColor(108, 117, 125); 
    const filterBarY = this.currentLevel !== 'state' ? 37 : 30;
    doc.rect(14, filterBarY, doc.internal.pageSize.width - 28, 15, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    
    const filterTextY = filterBarY + 9;
    
    // Year
    doc.text('Year of Indent :', 20, filterTextY);
    doc.setFont('helvetica', 'normal');
    doc.text(`${this.appliedFilters.year || 'All'}`, 55, filterTextY);
    
    // Season
    doc.setFont('helvetica', 'bold');
    doc.text('Season :', 90, filterTextY);
    doc.setFont('helvetica', 'normal');
    doc.text(`${seasonDisplay}`, 115, filterTextY);
    
    // Crop Type
    doc.setFont('helvetica', 'bold');
    doc.text('Crop Type :', 150, filterTextY);
    doc.setFont('helvetica', 'normal');
    doc.text(`${cropTypeDisplay}`, 185, filterTextY);
    doc.setTextColor(0, 0, 0);
    const lineY = filterBarY + 20;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(14, lineY, doc.internal.pageSize.width - 14, lineY);
    
    let tableData: any[] = [];
    let tableHead: any[] = [];
    let columnStyles: any = {};
    let startY = lineY + 8;

    const pageWidth = doc.internal.pageSize.width;
    const availableWidth = pageWidth - 28; 
    const showSPAName = this.currentLevel === 'variety' && this.currentSPA !== null;

    // STATE LEVEL
    if (this.currentLevel === 'state') {
      tableHead = [
        'S.No', 
        'States', 
        'No. of Crops', 
        'No. of Varieties', 
        'Indent Qty', 
        'Allocated Qty', 
        'Lifted Qty', 
        'Lifted %'
      ];
      
      const totalColumns = 10;
      const fixedColumns = {
        0: 15,
        1: 40,
        2: 25, 
        3: 25,  
        9: 20 
      };
      
      let fixedWidthTotal = 0;
      Object.values(fixedColumns).forEach(width => {
        fixedWidthTotal += width;
      });
      
      const remainingWidth = availableWidth - fixedWidthTotal;
      const quantityColumns = [4, 5, 6, 7, 8];
      const quantityColumnWidth = Math.floor(remainingWidth / quantityColumns.length);
      
      for (let i = 0; i < totalColumns; i++) {
        if (fixedColumns[i] !== undefined) {
          columnStyles[i] = {
            cellWidth: fixedColumns[i],
            halign: i === 1 ? 'left' : 'center',
            valign: 'middle'
          };
        } else if (quantityColumns.includes(i)) {
          columnStyles[i] = {
            cellWidth: quantityColumnWidth,
            halign: 'center',
            valign: 'middle'
          };
        }
      }
      
      tableData = this.filteredData.map((item, i) => [
        (i + 1).toString(),
        item.user_name,
        item.total_crops?.toString() || '0',
        item.total_varieties?.toString() || '0',
        this.formatNumber(item.total_indent_quantity) || '0',
        this.formatNumber(item.total_allocated_quantity) || '0',
        this.formatNumber(item.total_lifting_quantity) || '0',
        this.formatNumber(item.lifted_percentage) || '0',
      ]);
    } 
    // DETAILS LEVEL
    else if (this.currentLevel === 'details') {
      tableHead = [
        'S.No', 
        'SPA Name', 
        'Crops Name', 
        'No. of Varieties', 
        'Indent Qty', 
        'Allocated Qty', 
        'Lifted Qty', 
        'Lifting %'
      ];
      
      const totalColumns = 8;
      const fixedColumns = {
        0: 15, 
        1: 45, 
        2: 45, 
        3: 25, 
        7: 20 
      };
      
      let fixedWidthTotal = 0;
      Object.values(fixedColumns).forEach(width => {
        fixedWidthTotal += width;
      });
      
      const remainingWidth = availableWidth - fixedWidthTotal;
      const quantityColumns = [4, 5, 6]; 
      const quantityColumnWidth = Math.floor(remainingWidth / quantityColumns.length);
      
      for (let i = 0; i < totalColumns; i++) {
        if (fixedColumns[i] !== undefined) {
          columnStyles[i] = {
            cellWidth: fixedColumns[i],
            halign: i === 1 || i === 2 ? 'left' : 'center',
            valign: 'middle'
          };
        } else if (quantityColumns.includes(i)) {
          columnStyles[i] = {
            cellWidth: quantityColumnWidth,
            halign: 'center',
            valign: 'middle'
          };
        }
      }
      
      tableData = this.filteredData.map((d, i) => [
        (i + 1).toString(),
        d.spa_name,
        d.crop_names,
        d.no_of_varieties?.toString() || '0',
        this.formatNumber(d.total_indent_quantity) || '0',
        this.formatNumber(d.total_allocated_quantity) || '0',
        this.formatNumber(d.total_lifting_quantity) || '0',
        this.formatPercentage(d.lifted_percentage) + '%'
      ]);
      
    } 
    // GROUP LEVEL
    else if (this.currentLevel === 'group') {
      tableHead = [
        'S.No', 
        'Crop Name', 
        'No. of Varieties', 
        'Indent Qty', 
        'Allocated Qty', 
        'Lifted Qty', 
        'Lifting %'
      ];
      
      const totalColumns = 9;
      const fixedColumns = {
        0: 15,
        1: 45,
        2: 25,
        8: 20
      };
      
      let fixedWidthTotal = 0;
      Object.values(fixedColumns).forEach(width => {
        fixedWidthTotal += width;
      });
      
      const remainingWidth = availableWidth - fixedWidthTotal;
      const quantityColumns = [3, 4, 5, 6, 7];
      const quantityColumnWidth = Math.floor(remainingWidth / quantityColumns.length);
      
      for (let i = 0; i < totalColumns; i++) {
        if (fixedColumns[i] !== undefined) {
          columnStyles[i] = {
            cellWidth: fixedColumns[i],
            halign: i === 1 ? 'left' : 'center',
            valign: 'middle'
          };
        } else if (quantityColumns.includes(i)) {
          columnStyles[i] = {
            cellWidth: quantityColumnWidth,
            halign: 'center',
            valign: 'middle'
          };
        }
      }
      
      tableData = this.filteredData.map((crop, i) => [
        (i + 1).toString(),
        crop.crop_name,
        crop.no_of_varieties?.toString() || '0',
        this.formatNumber(crop.indent_quantity) || '0',
        this.formatNumber(crop.allocated_quantity) || '0',
        this.formatNumber(crop.allocatedQty) || '0',
        this.formatNumber(crop.lifted_quantity) || '0',
        this.formatNumber(crop.lifted_percentage) || '0',
      ]);
      
    } else if (this.currentLevel === 'variety') {
        const showSPAName = this.currentSPA !== null;
      tableHead = [
        'S.No',
        'SPA Name',
        'Crop Name', 
        'Variety Name', 
        'Indent Qty', 
        'Lifted Qty', 
        'Allocated Qty', 
        'Lifting %'
      ];
  
      const totalColumns = 9+ (showSPAName ? 1 : 0);
      const fixedColumns = {
        0: 15, 
        // 1: 35,
        // 2: 40,  
        // 8: 20 
          ...(showSPAName ? { 1: 30 } : {}),
        ...(showSPAName ? { 2: 30 } : { 1: 35 }),
        ...(showSPAName ? { 3: 25 } : { 2: 40 }),
        [totalColumns - 1]: 20  
      };
      
      let fixedWidthTotal = 0;
      Object.values(fixedColumns).forEach(width => {
        fixedWidthTotal += width;
      });
      
      const remainingWidth = availableWidth - fixedWidthTotal;
      const quantityColumns = showSPAName ? [4, 5, 6, 7, 8] : [3, 4, 5, 6, 7];
      const quantityColumnWidth = Math.floor(remainingWidth / quantityColumns.length);
      
      for (let i = 0; i < totalColumns; i++) {
        if (fixedColumns[i] !== undefined) {
          columnStyles[i] = {
            cellWidth: fixedColumns[i],
            halign: i === 1 || i === 2 ? 'left' : 'center',
            valign: 'middle'
          };
        } else if (quantityColumns.includes(i)) {
          columnStyles[i] = {
            cellWidth: quantityColumnWidth,
            halign: 'center',
            valign: 'middle'
          };
        }
      }
      
      tableData = this.filteredData.map((variety, i) => {
        const row = [
          (i + 1).toString(),
          variety.user_name || variety.spa_name,
          variety.crop_name,
          variety.variety_name,
          this.formatNumber(variety.indent_quantity) || '0',
          this.formatNumber(variety.allocated_quantity) || '0',
          this.formatNumber(variety.lifted_quantity) || '0',
          this.formatNumber(variety.lifted_percentage) || '0',
        ];
        return row;
      });
    }

    if (!tableData.length) {
      doc.setFontSize(12);
      doc.text('No data available to export', 14, startY + 10);
      const fileName = `Target_Indenter_Wise_Report.pdf`;
      doc.save(fileName);
      return;
    }

    autoTable(doc, {
      head: [tableHead],
      body: tableData,
      startY: startY,
      theme: 'grid',
      tableWidth: 'auto',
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
      margin: { 
        top: 5, 
        right: 14, 
        bottom: 20, 
        left: 14 
      },
      didDrawCell: (data) => {
        if (data.section === 'body') {
          const cellValue = data.cell.raw;
          // Color code percentages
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
          doc.setTextColor(0, 0, 0);
        }
      },
      didDrawPage: (data) => {
        const pageCount = doc.getNumberOfPages();
        const currentPage = data.pageNumber;
        // Page numbers
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(
          `Page ${currentPage} of ${pageCount}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
        // Footer text
        doc.text(
          levelText,
          14,
          doc.internal.pageSize.height - 10
        );
      }
    });
  
    if (this.filteredData.length > 0) {
      const lastTablePosition = (doc as any).lastAutoTable.finalY;
      let totalRowData: any[] = [];
      if (this.currentLevel === 'state') {
        const totals = this.getStateTotals();
        if (totals) {
          totalRowData = [
            'Total',
            `${totals.total_states} States`,
            totals.total_crops.toString(),
            totals.total_varieties.toString(),
            this.formatNumber(totals.total_indent_quantity),
            this.formatNumber(totals.total_allocated_quantit),
            this.formatNumber(totals.total_lifting_quantity),
            ''
          ];
        }
      } else if (this.currentLevel === 'details') {
        const totals = this.getDetailsTotals();
        if (totals) {
          totalRowData = [
            'Total',
            `${totals.total_spas} SPAs`,
            '',
            totals.no_of_varieties.toString(),
            this.formatNumber(totals.total_indent_quantity),
            this.formatNumber(totals.total_allocated_quantity),
            this.formatNumber(totals.total_lifting_quantity),
            ''
          ];
        }
      } else if (this.currentLevel === 'group') {
        const totals = this.getGroupTotals();
        if (totals) {
          totalRowData = [
            'Total',
            `${totals.total_crops} Crops`,
            totals.no_of_varieties.toString(),
            this.formatNumber(totals.indent_quantity),
            this.formatNumber(totals.allocated_quantity),
            this.formatNumber(totals.lifted_quantity),
            ''
          ];
        }
      } else if (this.currentLevel === 'variety') {
        const totals = this.getVarietyTotals();
        if (totals) {
          totalRowData = [
            'Total',
            '',
            '',
            `${totals.total_varieties} Varieties`,
            this.formatNumber(totals.indent_quantity),
            this.formatNumber(totals.allocated_quantity),
            this.formatNumber(totals.lifted_quantity),
            ''
          ];
        }
      }
    
      // Add total row if we have data
      if (totalRowData.length > 0) {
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
            fillColor: [232, 244, 255] // Light blue color for totals
          },
          columnStyles: columnStyles,
          margin: { 
            top: 0, 
            right: 14, 
            bottom: 0, 
            left: 14 
          }
        });
      }
    }
    const fileName = `Target_Indenter_Wise_Report.pdf`;
    doc.save(fileName);
  }

  processApiDataForStateTable(apiData: any): void {
    if (apiData && apiData.indenter_wise_report_complete_data && apiData.indenter_wise_report_complete_data.length > 0) {
      this.cropData = apiData.indenter_wise_report_complete_data;
      this.filteredData = [...this.cropData];
    } else {
      this.cropData = [];
      this.filteredData = [];
    }
  }

  processStateDetailsData(stateItem: any, apiData: any): void {
    if (apiData && apiData.spa_wise_crop_data && apiData.spa_wise_crop_data.length > 0) {
        this.stateDetails = apiData.spa_wise_crop_data;
        this.filteredData = [...this.stateDetails];
    } else {
        this.stateDetails = [];
        this.filteredData = [];
    }
  }

  getStateDetails(item: any): void {
      this.currentState = item;
      this.currentSPA = null;
      this.currentCrop = null;
    if (item.user_id) {
        item.state_id = item.user_id;
    } else {
      alert('State ID not found! Please check state data.');
      return;
    }
    this.addToNavigationStack('state');
    this.showFilterSection = false;
    this.currentLevel = 'details';
    this.isLoading = true;
    const filters = {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType,
      user_id: item.user_id
    };

    this.productionService.getStateWiseBreederData(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.processStateDetailsData(item, apiData);
            this.addToNavigationStack('details', {
              stateDetails: this.stateDetails
            });
          } else {
            this.navigationStack.pop();
            this.currentNavigationIndex--;
            this.stateDetails = [];
            this.filteredData = [];
          }
      },
      error: (error) => {
        this.isLoading = false;
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        this.stateDetails = [];
        this.filteredData = [];
      }
    });
  }

  showVarietyDetailsFromStateDetails(item: any): void {
    this.currentSPA = item;
    this.currentCrop = null;
    this.addToNavigationStack('details', {stateDetails: this.stateDetails });
    this.showFilterSection = false;
    this.currentLevel = 'variety';
    this.isLoading = true;
     const filters = {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType,
      spa_code: item.spa_code,
      state_code: item.state_code
     }
    
    this.productionService.getVarietyWiseBreederData(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.processUserSpecificVarieties(item, apiData);
          } else {
            this.navigationStack.pop();
            this.currentNavigationIndex--;
            this.selectedCropDetails = [];
            this.filteredData = [];
          }
      },
      error: (error) => {
        this.isLoading = false;
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
    });
  }

  showVarietyDetailsFromState(stateItem: any): void {
    this.currentState = stateItem;
    this.currentSPA = null;
    this.currentCrop = null;
    this.addToNavigationStack('state');
    this.showFilterSection = false;
    this.currentLevel = 'variety';
    this.isLoading = true;
    const filters = {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType,
      user_id: stateItem.user_id,
      user_name: stateItem.user_name
    };

    this.productionService.getVarietyWiseBreederData(filters).subscribe({
      next: (response) => {
        this.isLoading = false;
          if (response.EncryptedResponse.status_code === 200) {
            const apiData = response.EncryptedResponse.data;
            this.processAllVarietiesForState(stateItem, apiData);
          } else {
            this.navigationStack.pop();
            this.currentNavigationIndex--;
            this.selectedCropDetails = [];
            this.filteredData = [];
          }
      },
      error: (error) => {
        this.isLoading = false;
        this.navigationStack.pop();
        this.currentNavigationIndex--;
        console.error('Varieties API ERROR:', error);
        this.selectedCropDetails = [];
        this.filteredData = [];
      }
    });
  }

  // getCurrentSelectionName(): string {
  //   switch (this.currentLevel) {
  //     case 'state':
  //       return 'All States';
  //     case 'details':
  //       return this.currentState ? this.currentState.cropGroup : 'State Details';
  //     case 'group':
  //       return this.currentState ? this.currentState.cropGroup : 'Crop Details';
  //     case 'variety':
  //       if (this.currentCrop) {
  //         return `${this.currentCrop.cropGroup} - ${this.currentCrop.cropName}`;
  //       } else if (this.currentSPA) {
  //         return `${this.currentState?.cropGroup} - ${this.currentSPA.spaName} - Variety Details`;
  //       } else if (this.currentState) {
  //         return this.currentState.cropGroup;
  //       }
  //       return 'Variety Details';
  //     default:
  //       return 'Report';
  //   }
  // }

  calculateColumnSum(data: any[], columnName: string): number {
    if (!data || !Array.isArray(data) || data.length === 0) return 0;
    return data.reduce((sum, item) => {
      const value = item[columnName];
      if (value === null || value === undefined || value === 'NA') return sum;
      return sum + (Number(value) || 0);
    }, 0);
  }

  getStateTotals(): any {
    if (this.currentLevel !== 'state' || this.filteredData.length === 0) {
      return null;
    }
    return {
      total_states: this.filteredData.length,
      total_crops: this.calculateColumnSum(this.filteredData, 'total_crops'),
      total_varieties: this.calculateColumnSum(this.filteredData, 'total_varieties'),
      total_indent_quantity: this.calculateColumnSum(this.filteredData, 'total_indent_quantity'),
      total_allocated_quantit: this.calculateColumnSum(this.filteredData, 'total_allocated_quantit'),
      total_lifting_quantity: this.calculateColumnSum(this.filteredData, 'total_lifting_quantity'),
    };
  }

  getDetailsTotals(): any {
    if (this.currentLevel !== 'details' || this.filteredData.length === 0) {
      return null;
    }
    return {
      total_spas: this.filteredData.length,
      no_of_varieties: this.calculateColumnSum(this.filteredData, 'no_of_varieties'),
      indent_quantity: this.calculateColumnSum(this.filteredData, 'indent_quantity'),
      allocated_quantity: this.calculateColumnSum(this.filteredData, 'allocated_quantity'),
      lifted_quantity: this.calculateColumnSum(this.filteredData, 'lifted_quantity')
    };
  }

  getGroupTotals(): any {
    if (this.currentLevel !== 'group' || this.filteredData.length === 0) {
      return null;
    }
    return {
      total_crops: this.filteredData.length,
      no_of_varieties: this.calculateColumnSum(this.filteredData, 'no_of_varieties'),
      indent_quantity: this.calculateColumnSum(this.filteredData, 'indent_quantity'),
      allocated_quantity: this.calculateColumnSum(this.filteredData, 'allocated_quantity'),
      lifted_quantity: this.calculateColumnSum(this.filteredData, 'lifted_quantity'),
    };
  }

  getVarietyTotals(): any {
    if (this.currentLevel !== 'variety' || this.filteredData.length === 0) {
      return null;
    }
    return {
      total_varieties: this.filteredData.length,
      indent_quantity: this.calculateColumnSum(this.filteredData, 'indent_quantity'),
      allocated_quantity: this.calculateColumnSum(this.filteredData, 'allocated_quantity'),
      lifted_quantity: this.calculateColumnSum(this.filteredData, 'lifted_quantity'),
    };
  }

  calculateTotalPercentage(totalLifted: number, totalAllocated: number): string {
    if (!totalAllocated || totalAllocated === 0) return '0.000%';
    const percentage = (totalLifted / totalAllocated) * 100;
    return this.formatPercentage(percentage) + '%';
  }
}