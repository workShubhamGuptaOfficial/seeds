import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ChartDataset, ChartOptions, ChartType } from 'chart.js';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ActivatedRoute } from '@angular/router';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';

interface ChartData {
  title: string;
  type: ChartType;
  labels: string[];
  datasets: ChartDataset[];
  options: ChartOptions;
}

@Component({
  selector: 'app-production-detail-report',
  templateUrl: './production-detail-report.component.html',
  styleUrls: ['./production-detail-report.component.css']
})
export class ProductionDetailReportComponent implements OnInit {
    rawSeasons: string[] = [];
    seasons: string[] = []; 
    selectedYear!: string;
    selectedSeason!: string;
    selectedCropType!: string;
    filterForm!: FormGroup;
    years: any = [];
    allocationData: any[] = [];
    totalAllocated: number = 0;
    totalLifting: number = 0;
    finalAvailable: number = 0;
    showAllocationTable: boolean = false;
    Crop: any = [];
    clickedChart: string = '';

    showCharts = false;
    chartData: ChartData[] = []; 
    totalIndentQuantity: number = 0;
    isLoading: boolean = false;

    activeReport: 'statistics' | 'identer-wise' | 'crop-wise' = 'crop-wise';
    
    // Form validation flags
    formSubmitted: boolean = false;
    
    // Error messages
    validationErrors = {
      year: 'Year is required',
      season: 'Season is required',
      cropType: 'Crop Type is required'
    };

    private seasonMapping: { [key: string]: string } = {
        'K': 'Kharif',
        'R': 'Rabi'
    };

    constructor(
        private fb: FormBuilder, 
        private router: Router,
        private route: ActivatedRoute,
        private productioncenter: ProductioncenterService
    ) {}

    ngOnInit(): void {
        this.initializeForm();
        this.loadInitialData();
        this.setupFormListeners();

        setTimeout(() => {
            this.testAPIs();
        }, 2000);
        
        this.route.queryParams.subscribe(params => {
            this.selectedYear = params['year'];
            this.selectedSeason = params['season'];
            this.selectedCropType = params['cropType'];
            this.clickedChart = params['clickedChart'];
            if (this.selectedYear) {
                this.filterForm.patchValue({
                    year: this.selectedYear,
                    season: this.selectedSeason,
                    cropType: this.selectedCropType
                });
                
                this.loadSeasons(this.selectedYear);
                
                if (this.selectedSeason) {
                    const originalSeason = this.getOriginalSeasonValue(this.selectedSeason);
                    this.loadCrops(this.selectedYear, originalSeason);
                }
            }
        });
    }

    // Helper methods for season mapping
    private mapSeasons(seasons: string[]): string[] {
        return seasons.map(season => this.seasonMapping[season] || season);
    }

    private getOriginalSeasonValue(displayValue: string): string {
        for (const [key, value] of Object.entries(this.seasonMapping)) {
            if (value === displayValue) {
                return key;
            }
        }
        return displayValue;
    }

    // Report type display methods
    showStatistics(): boolean {
        return this.activeReport === 'statistics' && this.showCharts;
    }
    
    showIdenterWise(): boolean {
        return this.activeReport === 'identer-wise' && this.showCharts;
    }
    
    showCropWise(): boolean {
        return this.activeReport === 'crop-wise' && this.showCharts;
    }

    initializeForm() {
        this.filterForm = this.fb.group({
            year: ['', Validators.required],
            season: ['', Validators.required],
            cropType: ['', Validators.required]
        });
    }

    testAPIs() {
        this.productioncenter.getReportYears().subscribe({
            error: (err) => console.error('Years API Error:', err)
        });
    }

    loadInitialData() {
        this.isLoading = true;
        
        this.productioncenter.getReportYears().subscribe({
            next: (res: any) => {
                this.isLoading = false;                
                if (res && res.EncryptedResponse) {
                    if (res.EncryptedResponse.status_code === 200) {
                        this.years = res.EncryptedResponse.data;
                    } else if (res.EncryptedResponse.status_code === 201) {
                        this.years = [];
                    } else {
                        this.years = [];
                    }
                } else {
                    this.years = [];
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.years = [];
            }
        });
    }

    setupFormListeners() {
        this.filterForm.controls['year'].valueChanges.subscribe(newValue => {
            if (newValue) {
                this.filterForm.controls['season'].setValue('');
                this.filterForm.controls['cropType'].setValue('');
                this.seasons = []; 
                this.Crop = []; 
                this.loadSeasons(newValue);
            } else {
                this.seasons = [];
                this.Crop = [];
            }
        });

        this.filterForm.controls['season'].valueChanges.subscribe(newValue => {
            if (newValue && this.filterForm.controls['year'].value) {
                this.filterForm.controls['cropType'].setValue('');
                this.Crop = [];
            
                const originalSeason = this.getOriginalSeasonValue(newValue);
                this.loadCrops(this.filterForm.controls['year'].value, originalSeason);
            } else {
                this.Crop = [];
            }
        });
    }

    loadSeasons(year: string) {
        this.isLoading = true;
        
        this.productioncenter.getReportSeasons(year).subscribe({
            next: (res: any) => {
                this.isLoading = false;                
                if (res && res.EncryptedResponse) {
                    if (res.EncryptedResponse.status_code === 200) {
                        this.rawSeasons = res.EncryptedResponse.data;
                        this.seasons = this.mapSeasons(this.rawSeasons);
                    } else if (res.EncryptedResponse.status_code === 201) {
                        this.rawSeasons = [];
                        this.seasons = [];
                    }
                } else {
                    this.rawSeasons = [];
                    this.seasons = [];
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.rawSeasons = [];
                this.seasons = [];
            }
        });
    }

    onSearch() {
        // Set form submitted flag
        this.formSubmitted = true;
        
        // Check if form is valid
        if (this.filterForm.invalid) {
            // Mark all fields as touched to trigger error messages
            this.markFormGroupTouched(this.filterForm);
            return;
        }
        
        const formValue = this.filterForm.value;
        const selectedSeasonDisplay = formValue.season;
        const selectedSeasonOriginal = this.getOriginalSeasonValue(selectedSeasonDisplay);
        
        const payload = {
            year: formValue.year,
            season: selectedSeasonOriginal,
            cropType: formValue.cropType
        };
        this.productioncenter.setSelectedFilters(payload);

        this.isLoading = true;
        this.showCharts = false;

        this.productioncenter.getProductionDetailReport(payload).subscribe({
            next: (apiResponse: any) => {
                this.isLoading = false;                
                if (apiResponse && apiResponse.EncryptedResponse) {
                    if (apiResponse.EncryptedResponse.status_code === 200) {
                        const responseData = apiResponse.EncryptedResponse.data;
                                            
                        this.totalIndentQuantity = responseData.total_indent_quantity || 0;
                        this.productioncenter.setAllProductionData(responseData);
                        this.createChartData(responseData);
                        this.showCharts = true;
                                                
                        this.triggerTargetIdenterWiseLoad();
                        
                    } else if (apiResponse.EncryptedResponse.status_code === 201) {
                        this.showCharts = false;
                        this.totalIndentQuantity = 0;
                        this.productioncenter.setAllProductionData(null);
                        this.showAlert('No Data', 'No data found for selected filters.');
                    }
                } else {
                    this.showAlert('Error', 'Error fetching data. Please try again.');
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.showAlert('Error', 'Error fetching data. Please try again.');
            }
        });

        this.loadAllocationLiftingData();
    }

    // Helper method to mark all form fields as touched
    private markFormGroupTouched(formGroup: FormGroup) {
        Object.values(formGroup.controls).forEach(control => {
            control.markAsTouched();
            if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            }
        });
    }

 
    get yearControl() {
        return this.filterForm.get('year');
    }
    
    get seasonControl() {
        return this.filterForm.get('season');
    }
    
    get cropTypeControl() {
        return this.filterForm.get('cropType');
    }

    selectYear(y: any) {
    this.filterForm.get('year')?.setValue(y);
    }
    selectSeason(y: any) 
    {
        this.filterForm.get('season')?.setValue(y);
    }
    selectcropType(y: any) 
    {
        this.filterForm.get('cropType')?.setValue(y);
    }

   
    shouldShowError(controlName: string): boolean {
        const control = this.filterForm.get(controlName);
        return (control?.invalid && (control?.dirty || control?.touched || this.formSubmitted)) || false;
    }

    // createChartData(chartData: any) {
    //     const barColors = ['#FBBF24', '#3B82F6', '#10B981'];
        
    //     this.chartData = [
    //         {
    //             title: 'Breeder Seeds',
    //             type: 'bar',
    //             labels: ['Seeds'],
    //             datasets: [
    //                 { data: [chartData.breederSeeds.target], backgroundColor: barColors[0], label: 'Target' },
    //                 { data: [chartData.breederSeeds.produced], backgroundColor: barColors[1], label: 'Produced' },
    //                 { data: [chartData.breederSeeds.lifted], backgroundColor: barColors[2], label: 'Lifted' }
    //             ],
    //             options: this.getChartOptions()
    //         },
    //         {
    //             title: 'Foundation Seeds (Comming Soon)',
    //             type: 'bar',
    //             labels: ['Seeds'],
    //             datasets: [
    //                 { data: [chartData.foundationSeeds.target], backgroundColor: barColors[0], label: 'Target' },
    //                 { data: [chartData.foundationSeeds.produced], backgroundColor: barColors[1], label: 'Produced' },
    //                 { data: [chartData.foundationSeeds.lifted], backgroundColor: barColors[2], label: 'Lifted' }
    //             ],
    //             options: this.getChartOptions()
    //         },
    //         {
    //             title: 'Certified Seeds (Comming Soon)',
    //             type: 'bar',
    //             labels: ['Seeds'],
    //             datasets: [
    //                 { data: [chartData.certifiedSeeds.target], backgroundColor: barColors[0], label: 'Target' },
    //                 { data: [chartData.certifiedSeeds.produced], backgroundColor: barColors[1], label: 'Produced' },
    //                 { data: [chartData.certifiedSeeds.lifted], backgroundColor: barColors[2], label: 'Lifted' }
    //             ],
    //             options: this.getChartOptions()
    //         }
    //     ];
    // }
  
  
    createChartDataWorking(chartData: any) {
  const barColors = ['#FBBF24', '#3B82F6', '#10B981'];

  this.chartData = [
    {
      title: 'Breeder Seeds',
      type: 'bar',
      labels: ['Seeds'],
      datasets: [
        {
          label: 'Target',
          data: [chartData?.total_target_quantity ?? 0],
          backgroundColor: barColors[0]
        },
        {
          label: 'Produced',
          data: [chartData?.total_produced_quantity ?? 0],
          backgroundColor: barColors[1]
        },
        {
          label: 'Lifted',
          data: [chartData?.total_lifting_quantity ?? 0],
          backgroundColor: barColors[2]
        }
      ],
      options: this.getChartOptions()
    },

    // {
    //   title: 'Foundation Seeds (Coming Soon)',
    //   type: 'bar',
    //   labels: ['Seeds'],
    //   datasets: [
    //     {
    //       label: 'Target',
    //       data: [chartData?.foundationSeeds?.target ?? 0],
    //       backgroundColor: barColors[0]
    //     },
    //     {
    //       label: 'Produced',
    //       data: [chartData?.foundationSeeds?.produced ?? 0],
    //       backgroundColor: barColors[1]
    //     },
    //     {
    //       label: 'Lifted',
    //       data: [chartData?.foundationSeeds?.lifted ?? 0],
    //       backgroundColor: barColors[2]
    //     }
    //   ],
    //   options: this.getChartOptions()
    // },

    // {
    //   title: 'Certified Seeds (Coming Soon)',
    //   type: 'bar',
    //   labels: ['Seeds'],
    //   datasets: [
    //     {
    //       label: 'Target',
    //       data: [chartData?.certifiedSeeds?.target ?? 0],
    //       backgroundColor: barColors[0]
    //     },
    //     {
    //       label: 'Produced',
    //       data: [chartData?.certifiedSeeds?.produced ?? 0],
    //       backgroundColor: barColors[1]
    //     },
    //     {
    //       label: 'Lifted',
    //       data: [chartData?.certifiedSeeds?.lifted ?? 0],
    //       backgroundColor: barColors[2]
    //     }
    //   ],
    //   options: this.getChartOptions()
    // }
  ];
    }
    createChartData(chartData: any) {
  const barColors = ['#FBBF24', '#3B82F6', '#10B981'];

  // Dynamic labels (can grow)
  const labels = ['Target', 'Produced', 'Lifted'];

  this.chartData = [
    {
      title: 'Breeder Seeds',
      type: 'bar',
      labels: labels,

      datasets: [
        {
          label: 'Quantity',
          data: [
            chartData?.total_target_quantity ?? 0,
            chartData?.total_produced_quantity ?? 0,
            chartData?.total_lifting_quantity ?? 0
          ],
          backgroundColor: barColors
        }
      ],

      options: {
        indexAxis: 'y' as const,   // ✅ REQUIRED FIX
        responsive: true,
        maintainAspectRatio: false,

        scales: {
          x: {
            ticks: {
              callback: (value: number) => this.formatNumber(value)
            }
          },
          y: {
            ticks: {
              autoSkip: false   // ✅ show all labels
            }
          }
        },

        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx: any) =>
                `${ctx.label}: ${this.formatNumber(ctx.raw)}`
            }
          }
        }
      }
    }
  ];
    }

formatNumber(value: number): string {
  if (value >= 1_000_000) return (value / 1_000_000).toFixed(2) + 'M';
  if (value >= 1_000) return (value / 1_000).toFixed(2) + 'K';
  return value.toString();
}


getChartOptions(): ChartOptions {
  return {
    responsive: true,

    plugins: {
      legend: { display: false },
      title: { display: false },

      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            return `${context.dataset.label}: ${this.formatChartValue(value)}`;
          }
        }
      },
    
      // Enable this ONLY if you use chartjs-plugin-datalabels
      datalabels: {
        anchor: 'end',
        align: 'top',
        formatter: (value: number) => this.formatChartValue(value),
        color: '#374151',
        font: { weight: 'bold' }
      }
    },

 
    scales: {
      x: {
        grid: { display: false }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: {
          stepSize: 500,
          padding: 12,
          callback: (value: number) => this.formatChartValue(value)
        }
      }
    }
  };
}

formatChartValue(value: any): string {
  const num = Number(value);
  if (!isFinite(num)) return '--';
  if (Number.isInteger(num)) {
    return num.toString();
  }
  return num.toFixed(3).replace(/\.?0+$/, '');
}


    goToDetail(type: string) {
        const selectedFilters = this.filterForm.value;
        this.clickedChart = type;

        this.router.navigate(['/target-production-detail'], {
            queryParams: {
                seedType: type,
                year: selectedFilters.year,
                season: selectedFilters.season,
                cropType: selectedFilters.cropType
            }
        });
    }

    handleChildTableClick(childPayload: any) {
    }

    resetForm() {
        this.formSubmitted = false;
        this.filterForm.reset();
        this.showCharts = false;
        this.chartData = [];
        this.totalIndentQuantity = 0;
        // this.cropWiseData = [];
        this.years = [];
        this.seasons = [];
        this.Crop = [];
        
        this.productioncenter.setAllProductionData(null);
        this.productioncenter.setAllocationLiftingData(null);
        this.resetAllocationData();
        
        this.loadInitialData();
    }

    resetAllocationData() {
        this.allocationData = [];
        this.totalAllocated = 0;
        this.totalLifting = 0;
        this.finalAvailable = 0;
        this.showAllocationTable = false;
    }

    loadAllocationLiftingData() {
        const formValue = this.filterForm.value;
        const selectedSeasonDisplay = formValue.season;
        const selectedSeasonOriginal = this.getOriginalSeasonValue(selectedSeasonDisplay);

        const payload = {
            year: formValue.year,
            season: selectedSeasonOriginal,
            cropType: formValue.cropType
        };
        this.isLoading = true;
        
        this.productioncenter.getAllocationLiftingData(payload).subscribe({
            next: (apiResponse: any) => {
                this.isLoading = false;                
                if (apiResponse && apiResponse.EncryptedResponse) {
                    if (apiResponse.EncryptedResponse.status_code === 200) {
                        const responseData = apiResponse.EncryptedResponse.data;      
                        this.productioncenter.setAllocationLiftingData(responseData);
                        this.allocationData = responseData.allocation_lifting_data || [];
                        this.calculateAllocationTotals();
                        this.showAllocationTable = true;
                        
                    } else if (apiResponse.EncryptedResponse.status_code === 201) {
                        this.productioncenter.setAllocationLiftingData(null);
                        this.resetAllocationData();
                    }
                } else {
                    this.productioncenter.setAllocationLiftingData(null);
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.productioncenter.setAllocationLiftingData(null);
            }
        });
    }

    calculateAllocationTotals() {
        if (this.allocationData && this.allocationData.length > 0) {
            this.totalAllocated = this.allocationData.reduce((sum: number, item: any) => 
                sum + (parseFloat(item.total_allocation) || 0), 0);
            this.totalLifting = this.allocationData.reduce((sum: number, item: any) => 
                sum + (parseFloat(item.total_lifting) || 0), 0);
            this.finalAvailable = this.totalAllocated - this.totalLifting;
        } else {
            this.totalAllocated = 0;
            this.totalLifting = 0;
            this.finalAvailable = 0;
        }
    }

    onReportSwitch(reportType: string): void {
        this.activeReport = reportType as any;
    }

    triggerTargetIdenterWiseLoad(): void {
        const currentFilters = this.filterForm.value;        
        setTimeout(() => {
            const event = new CustomEvent('triggerTargetIdenterLoad', {
                detail: currentFilters
            });
            window.dispatchEvent(event);
        }, 1500);
    }

    loadCrops(year: string, season: string) {
        this.isLoading = true;
        
        this.productioncenter.getReportCrops(year, season).subscribe({
            next: (res: any) => {
                this.isLoading = false;                
                if (res && res.EncryptedResponse) {
                    if (res.EncryptedResponse.status_code === 200) {
                        const rawCrops = res.EncryptedResponse.data;
                        this.Crop = this.capitalizeCropTypes(rawCrops);
                    } else if (res.EncryptedResponse.status_code === 201) {
                        this.Crop = [];
                    }
                } else {
                    this.Crop = [];
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.Crop = [];
            }
        });
    }

    private capitalizeCropTypes(crops: string[]): string[] {
        return crops.map(crop => {
            if (!crop) return crop;
            
            if (crop.toLowerCase() === 'agriculture') {
                return 'Agriculture';
            } else if (crop.toLowerCase() === 'horticulture') {
                return 'Horticulture';
            }
            
            return crop.charAt(0).toUpperCase() + crop.slice(1).toLowerCase();
        });
    }

    private validateForm(): boolean {
        const formValue = this.filterForm.value;
        
        if (!formValue.year) {
            this.showAlert('Error', 'Please select Year before searching.');
            return false;
        }
        
        if (!formValue.season) {
            this.showAlert('Error', 'Please select Season before searching.');
            return false;
        }
        
        if (!formValue.cropType) {
            this.showAlert('Error', 'Please select Crop Type before searching.');
            return false;
        }
        
        return true;
    }

    private showAlert(title: string, text: string) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: title,
                text: text,
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#3085d6'
            });
        } else {
            alert(`${title}: ${text}`);
        }
    }
}