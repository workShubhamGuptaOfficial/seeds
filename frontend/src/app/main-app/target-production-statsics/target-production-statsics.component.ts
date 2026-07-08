import { Component, OnInit } from '@angular/core';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';

@Component({
  selector: 'app-target-production-statsics',
  templateUrl: './target-production-statsics.component.html',
  styleUrls: ['./target-production-statsics.component.css']
})
export class TargetProductionStatsicsComponent implements OnInit {
  totalIndentQuantity: number | null = null;
  totalTargetQuantity: number | null = null;
  totalProducedQuantity: number | null = null;
  totalLiftingQuantity: number | null = null;
  totalAllocatedQuantity: number | null = null;
  totalLiftingAllocation: number | null = null;
  finalAvailableQuantity: number | null = null;
  
  allocationLiftingData: any = null;
  showAllocationSection: boolean = false;
  summaryCards: any[] = [];
  statsData: any[] = [];

  selectedReport: 'crop' | 'bspc' | 'statsics' = 'crop';
  
  showCharts: boolean = false;
  selectedYear: string = '';
  selectedSeason: string = '';
  selectedCropType: string = '';
  cropTypeQTKG: any;

  constructor(private sharedDataService: ProductioncenterService) { }

  ngOnInit(): void {
    this.sharedDataService.selectedFilters$.subscribe(filters => {      
      this.cropTypeQTKG = filters.cropType
      if (filters && filters.year && filters.season && filters.cropType) {
        this.showCharts = true;
        this.selectedYear = filters.year;
        this.selectedSeason = filters.season;
        this.selectedCropType = filters.cropType;
    
      } else {
        this.showCharts = false;
        this.selectedYear = '';
        this.selectedSeason = '';
        this.selectedCropType = '';
     
      }
    });
    this.sharedDataService.totalIndentQuantity$.subscribe(value => {
      this.totalIndentQuantity = value;
  
    });

    this.sharedDataService.totalTargetQuantity$.subscribe(value => {
      this.totalTargetQuantity = value;
    });

    this.sharedDataService.totalProducedQuantity$.subscribe(value => {
      this.totalProducedQuantity = value;
   
    });

    this.sharedDataService.totalLiftingQuantity$.subscribe(value => {
      this.totalLiftingQuantity = value;
    
    });

    this.sharedDataService.totalAllocatedQuantity$.subscribe(value => {
      this.totalAllocatedQuantity = value;
    
    });

    this.sharedDataService.totalLiftingAllocation$.subscribe(value => {
      this.totalLiftingAllocation = value;
    
    });

    this.sharedDataService.finalAvailableQuantity$.subscribe(value => {
      this.finalAvailableQuantity = value;

    });

    this.sharedDataService.allocationLiftingData$.subscribe(data => {
   
      
      if (data && data.allocation_lifting_data && data.allocation_lifting_data.length > 0) {
        this.allocationLiftingData = data;
        this.showAllocationSection = true;
      } else {
        this.allocationLiftingData = null;
        this.showAllocationSection = false;
      }
    });
  }

  onReportSwitch(reportType: 'crop' | 'bspc' | 'statsics') {
    this.selectedReport = reportType;
 
  }

  formatNumber(value: number | null): string {
    if (value === null || value === undefined) return '—';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  

  getCurrentFilters() {
    return {
      year: this.selectedYear,
      season: this.selectedSeason,
      cropType: this.selectedCropType
    };
  }

     handleChildTableClick(childPayload: any) {
  
    }


}