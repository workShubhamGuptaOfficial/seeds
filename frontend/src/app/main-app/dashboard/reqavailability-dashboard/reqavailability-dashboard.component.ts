import { Component, OnInit } from '@angular/core';
import { ChartConfiguration,ChartData} from 'chart.js';
import { SeedDivisionService } from 'src/app/services/seed-division/seed-division.service';
import { IDropdownSettings, } from 'ng-multiselect-dropdown';
import { ZsrmServiceService } from 'src/app/services/zsrm-service.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-reqavailability-dashboard',
  templateUrl: './reqavailability-dashboard.component.html',
  styleUrls: ['./reqavailability-dashboard.component.css']
})
export class ReqavailabilityDashboardComponent implements OnInit {
    private color:any=['#7cb5ec','#434348','#90ed7d','#f7a35c'];
    public yearWiseFullScreen:Boolean=false;
    public quaterlyWiseFullScreen:Boolean=false;
    public availabilityYearWiseFullScreen:Boolean=false;
    public availabilityStateWiseFullScreen:Boolean=false;
    public availabilityCropWiseFullScreen:Boolean=false;

    public isDropdownOpenyearWise:Boolean=false;
    public isDropdownOpenQuarterlyWise:Boolean=false;
    public isDropdownOpenAvailabilityYearWise:Boolean=false;
    public isDropdownOpenAvailabilityStateWise:Boolean=false;
    public isDropdownOpenAvailabilityCropWise:Boolean=false;

    public showAvailabilityYearWiseDownloadMenu:Boolean=false;
    public showAvailabilityStateWiseDownloadMenu:Boolean=false;
    public showAvailabilityCropWiseDownloadMenu:Boolean=false;


    dropdownSettingsYear: IDropdownSettings = {};
    dropdownSettingsSeason: IDropdownSettings = {};
    stateSeasonData:any=[];
    cropSeasonData:any=[];
    inventoryYearStateData:any=[];
    inventoryYearCropData:any=[];
    yearWiseForm: FormGroup;
    cropWiseForm: FormGroup;
    stateWiseForm: FormGroup;

    private config = {
      'year-wise': {
        dropdown: 'isDropdownOpenyearWise',
        menu: null,
        fileName: 'Year-wise-chart'
      },
      'quarterly': {
        dropdown: 'isDropdownOpenQuarterlyWise',
        menu: null,
        fileName: 'Quarterly-wise-chart'
      },
      'availabilityYearWise': {
        dropdown: 'isDropdownOpenAvailabilityYearWise',
        menu: 'showAvailabilityYearWiseDownloadMenu',
        fileName: 'Availability-Year-wise-chart'
      },
      'availabilityStateWise': {
        dropdown: 'isDropdownOpenAvailabilityStateWise',
        menu: 'showAvailabilityStateWiseDownloadMenu',
        fileName: 'Availability-State-wise-chart'
      },
      'availabilityCropWise': {
        dropdown: 'isDropdownOpenAvailabilityCropWise',
        menu: 'showAvailabilityCropWiseDownloadMenu',
        fileName: 'Availability-Crop-wise-chart'
      }
    };



  constructor(
    private fb: FormBuilder,
    private seeddivisionService:SeedDivisionService,
    private zsrmService:ZsrmServiceService
  ) { 
      this.dropdownSettingsYear = {
        idField: 'year',
        textField: 'year_name',
        enableCheckAll: true,
        allowSearchFilter: true,
        limitSelection: -1,
        selectAllText: 'Select All',
        unSelectAllText: 'UnSelect All',
        itemsShowLimit: 1,
      };
      this.dropdownSettingsSeason = {
        idField: 'season_code',
        textField: 'season',
        enableCheckAll: true,
        allowSearchFilter: true,
        limitSelection: -1,
        selectAllText: 'Select All',
        unSelectAllText: 'UnSelect All',
        itemsShowLimit: 1,
      };

      this.yearWiseForm=this.fb.group({
        season:['']
      });
      this.cropWiseForm=this.fb.group({
        season:[''],
        year:['']
      });
      this.stateWiseForm=this.fb.group({
        season:[''],
        year:['']
      })
  }
  ngOnInit(): void {
    document.addEventListener('fullscreenchange', () => {
      this.yearWiseFullScreen = !!document.fullscreenElement;
      this.quaterlyWiseFullScreen=!!document.fullscreenElement;
      this.availabilityYearWiseFullScreen=!!document.fullscreenElement;
      this.availabilityStateWiseFullScreen=!!document.fullscreenElement;
      this.availabilityCropWiseFullScreen=!!document.fullscreenElement;
    });
    this.getBenificiariesCount();
    this.getKpiCropVarietyCount();
    this.getYearWiseSeason();
    this.getCropWiseSeason();
    this.getYearWiseData();
    this.getQuarterlyReleasedData();

    this.getSeedRequirementAvailabilityYearWiseData([]);
    this.getSeedRequirementAvailabilityStateWiseData([], []);
    this.getSeedRequirementAvailabilityCropWiseData([], []);

    this.yearWiseForm.get('season')?.valueChanges.subscribe(season => {
      this.getSeedRequirementAvailabilityYearWiseData(season || []);
    });

    

    this.stateWiseForm.get('season')?.valueChanges.subscribe(season => {
      this.stateWiseForm.patchValue(
        { year: '' },
        { emitEvent: false }
      );
        if (season) {
        this.getSeedRequirementAvailabilityStateWiseData(
          season,
          [],
        );
      }
      this.getStateWiseYear(season || []);
    });

    this.stateWiseForm.get('year')?.valueChanges.subscribe(year => {
       if (year) {
        this.getSeedRequirementAvailabilityStateWiseData(
          this.stateWiseForm.value.season || [],
          year
        );
      }
     
    });




    this.cropWiseForm.get('season')?.valueChanges.subscribe(season => {
      this.cropWiseForm.patchValue(
        { year: '' },
        { emitEvent: false }
      );
       if (season) {
        this.getSeedRequirementAvailabilityCropWiseData(
          season,
            []
          );
      }
      this.getCropWiseYear(season || []);


    });

    this.cropWiseForm.get('year')?.valueChanges.subscribe(year => {
      if (year) {
        this.getSeedRequirementAvailabilityCropWiseData(
          this.cropWiseForm.value.season || [],
          year
        );
      }
    });
  }


//============================================== KPI Performance Indicators ============================================//
kpiPerFormanceCount:any={
  total_beneficiaries:0,
  total_crops:0,
  total_varieties:0
}
getBenificiariesCount(){
  this.zsrmService.getRequestCreator('get-total-beneficiaries').subscribe(res=>{
    this.kpiPerFormanceCount['total_beneficiaries']=res?.Response?.data?.benefiniciaries_count || 0;

  })
}

getKpiCropVarietyCount(){
   this.seeddivisionService.getRequestCreatorNew('seed-dashboard/get-kpi-performance-indicator').subscribe((res:any)=>{
      this.kpiPerFormanceCount['total_crops']=res?.EncryptedResponse.data.crop_count || 0;
      this.kpiPerFormanceCount['total_varieties']=res?.EncryptedResponse?.data?.variety_count || 0;
    })
}

getYearWiseSeason(){
   this.seeddivisionService.getRequestCreatorNew('seed-dashboard/get-year-wise-season').subscribe((res:any)=>{
      this.stateSeasonData=res.EncryptedResponse.data;
    })
}

getCropWiseSeason(){
   this.seeddivisionService.getRequestCreatorNew('seed-dashboard/get-year-wise-season').subscribe((res:any)=>{
      this.cropSeasonData=res.EncryptedResponse.data;
    })
}


getStateWiseYear(season:any){
  const payload={
    season:season.map((item)=>item.season_code)
  }
   this.seeddivisionService.postRequestCreator(`seed-dashboard/get-state-wise-year`,payload).subscribe((res:any)=>{
      this.inventoryYearStateData=res.EncryptedResponse.data;
    })
}

getCropWiseYear(season:any){
  const payload={
    season:season.map((item)=>item.season_code)
  }
   this.seeddivisionService.postRequestCreator(`seed-dashboard/get-crop-wise-year`,payload).subscribe((res:any)=>{
      this.inventoryYearCropData=res.EncryptedResponse.data;
    })
}

//==============================================  Section I Start =======================================================//
  public yearWiseChartOption:ChartConfiguration<'bar'>['options']={
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 30 
      }
    },
    plugins: {
     datalabels: {
        display: true,
        anchor: 'end',  
        align: 'top',   
        color: '#000',   
        font: {
          weight: 'bold'
        }
      },
      legend: {
        display:false,
        position: 'top',
        align: 'start',
        labels: {
          boxWidth: 14,
          boxHeight: 14,
          font: {
            size: 12
          },
          color: '#000'
        }
      },
      tooltip: {
          mode: 'index',
          intersect: false,
          displayColors: false,
          backgroundColor: '#fff',
          titleColor: '#000',
          bodyColor: '#000',
          borderColor: '#ccc',
          borderWidth: 2,
          callbacks: {
            label: (context) => {
              return `Series: ${context.parsed.y}`;
            },
            labelTextColor: (context) => {
              return context.dataset.backgroundColor as string;
            }
          },

          padding: 15,
          bodyFont: {
            size: 15
          },
          titleFont: {
              size: 15,
              weight: 'bold'
            }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
         grid: {
          drawOnChartArea: false
        }
      },
      y: {
        title: {
          display: true,
          text: 'Rs. in crore',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: { top: 10, bottom: 10 }
        },
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
            grid: {
            drawBorder: false
          }
       
      }
    },
    datasets: { bar: { barThickness: 20 } }
  };
  public YearWisechartData: any = {};
  public YearWiseData:any=[];
  getYearWiseData(){
    this.seeddivisionService.getRequestCreatorNew('seed-dashboard/get-year-wise-chart-data').subscribe((res:any)=>{
       this.YearWiseData =res?.EncryptedResponse?.data;
      this.YearWisechartData ={
          labels:this.YearWiseData?.map((item)=>item.year_name),
          datasets: [
            {
                data:this.YearWiseData.map((item)=>item.total),
                backgroundColor: '#7cb5ec'
            }
          ]
        };

    })
  }

  public quarterlyChartOption:ChartConfiguration<'bar'>['options']={
    responsive: true,
    maintainAspectRatio: false,
     layout: {
      padding: {
        top: 30 
      }
    },
    plugins: {
     datalabels: {
        display: true,
        anchor: 'end',  
        align: 'top',   
        color: '#000',   
        font: {
          weight: 'bold'
        },
        rotation: -90,
        padding: 5
      },
    legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true, 
          pointStyle: 'circle', 
          boxWidth: 14, 
          boxHeight: 14,
          padding: 25,
          font: {
            size: 12
          },
          color: '#000'
        }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      displayColors: false,
      backgroundColor: '#fff',
      titleColor: '#000',
      bodyColor: '#000',
      borderColor: '#ccc',
      borderWidth: 2,
      callbacks: {
        label: (context) => {
          const quarterNames: any = {
            Q1: 'Quarter 1',
            Q2: 'Quarter 2',
            Q3: 'Quarter 3',
            Q4: 'Quarter 4'
          };

          return `${quarterNames[context.dataset.label] || context.dataset.label}: ${context.parsed.y}`;
        },
        labelTextColor: (context) => {
          return context.dataset.backgroundColor as string;
        }
      },
      padding: 15,
      bodyFont: {
        size: 15
      },
      titleFont: {
          size: 15,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
         grid: {
          drawOnChartArea: false
        },
          ticks: {
            font: { size: 12 },
            color: '#000'
          }
        } as any,
      y: {
        title: {
          display: true,
          text: 'Rs. in crore',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: { top: 10, bottom: 10 }
        },
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
         grid: {
            drawBorder: false
          }
      }
    },
  };
   
  public QuarterlyWisechartData:any = {}
  public QuarterlyWiseData:any=[];
  getQuarterlyReleasedData(){
    this.seeddivisionService.getRequestCreatorNew('seed-dashboard/get-quarterly-wise-chart-data').subscribe((res:any)=>{
        this.QuarterlyWiseData=res?.EncryptedResponse?.data;
        this.QuarterlyWisechartData ={
          labels: this.QuarterlyWiseData.map((item)=>item.year_name),
          datasets: [
            {
               label: 'Q1', 
               data: this.QuarterlyWiseData.map((item)=>item.quater_1), 
               backgroundColor: '#7cb5ec',
               maxBarThickness: 12 
              },
            { 
              label: 'Q2', 
              data: this.QuarterlyWiseData.map((item)=>item.quater_2), 
              backgroundColor: '#434348',
              maxBarThickness: 12 
            },
            { 
              label: 'Q3', 
              data: this.QuarterlyWiseData.map((item)=>item.quater_3), 
              backgroundColor: '#90ed7d',
              maxBarThickness: 12 
            },
            { 
              label: 'Q4', 
              data: this.QuarterlyWiseData.map((item)=>item.quater_4), 
              backgroundColor: '#f7a35c' ,
              maxBarThickness: 12
            }
          ]
        };
    });
  }

//==============================================  Section I End =======================================================//


//============================================== Section II Start =====================================================//
 public SeedRequirementAvailabilityYearWiseOption:ChartConfiguration<'bar'>['options']={
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 30 
      }
    },
    plugins: {
     datalabels: {
        display: true,
        anchor: 'end',  
        align: 'top',   
        color: '#000',   
        font: {
          weight: 'bold'
        },
        rotation: -90,
        padding: 5
      },
    legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true, 
          pointStyle: 'circle', 
          boxWidth: 14, 
          boxHeight: 14,
          padding: 25,
          font: {
            size: 12
          },
          color: '#000'
        }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      displayColors: false,
      backgroundColor: '#fff',
      titleColor: '#000',
      bodyColor: '#000',
      borderColor: '#ccc',
      borderWidth: 2,
      callbacks: {
        label: (context) => {
          const quarterNames: any = {
            Q1: 'Quarter 1',
            Q2: 'Quarter 2',
            Q3: 'Quarter 3',
            Q4: 'Quarter 4'
          };

          return `${context.dataset.label|| context.dataset.label}: ${context.parsed.y}`;
        },
        labelTextColor: (context) => {
          return context.dataset.backgroundColor as string;
        }
      },
      padding: 15,
      bodyFont: {
        size: 15
      },
      titleFont: {
          size: 15,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
         grid: {
          drawOnChartArea: false
        },
          ticks: {
            font: { size: 12 },
            color: '#000'
          }
        } as any,
      y: {
        title: {
          display: true,
          text: 'Qty. in Lakh Qtls.',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: { top: 10, bottom: 10 }
        },
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
         grid: {
            drawBorder: false
          }
      }
    },
  };

   public SeedRequirementAvailabilityYearWiseChartData:any={};
   public SeedRequirementAvailabilityYearWiseData:any=[];
 getSeedRequirementAvailabilityYearWiseData(data:any) {
  const payload={
    season:(data?.length)?data?.map((item)=>item.season_code):null,
  }
  this.seeddivisionService
    .postRequestCreator('seed-dashboard/get-seed-availability-year-wise',payload)
    .subscribe((res: any) => {
      this.SeedRequirementAvailabilityYearWiseData= res?.EncryptedResponse?.data || [];
      this.SeedRequirementAvailabilityYearWiseChartData = {
        labels: this.SeedRequirementAvailabilityYearWiseData.map((item: any) => item.year_name),
        datasets: [
          {
            label: 'Requirement',
            data:  this.SeedRequirementAvailabilityYearWiseData.map((item: any) => Number(item.req_value)),
            backgroundColor: '#7cb5ec',
            maxBarThickness: 20
          },
          {
            label: 'Availability',
            data: this.SeedRequirementAvailabilityYearWiseData.map((item: any) => Number(item.aval_value)),
            backgroundColor: '#434348',
            maxBarThickness: 20
          }
        ]
      };
    });
}

//============================================== Section II End =======================================================//




//============================================== Section III Start ======================================================//
 public SeedRequirementAvailabilityStateWiseOption:ChartConfiguration<'bar'>['options']={
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 30 
      }
    },
    plugins: {
     datalabels: {
        display: true,
        anchor: 'end',  
        align: 'top',   
        color: '#000',   
        font: {
          weight: 'bold'
        },
        rotation: -90,
        padding: 5
      },
    legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true, 
          pointStyle: 'circle', 
          boxWidth: 14, 
          boxHeight: 14,
          padding: 25,
          font: {
            size: 12
          },
          color: '#000'
        }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      displayColors: false,
      backgroundColor: '#fff',
      titleColor: '#000',
      bodyColor: '#000',
      borderColor: '#ccc',
      borderWidth: 2,
      callbacks: {
        label: (context) => {
          return `${context.dataset.label|| context.dataset.label}: ${context.parsed.y}`;
        },
        labelTextColor: (context) => {
          return context.dataset.backgroundColor as string;
        } 
      },
      padding: 15,
      bodyFont: {
        size: 15
      },
      titleFont: {
          size: 15,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
         grid: {
          drawOnChartArea: false
        },
          ticks: {
            font: { size: 12 },
            color: '#000'
          }
        } as any,
      y: {
        title: {
          display: true,
          text: 'Qty. in Lakh Qtls.',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: { top: 10, bottom: 10 }
        },
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
         grid: {
            drawBorder: false
          }
      }
    },
  };
  public SeedRequirementAvailabilityStateWiseChartData:any={};
  public SeedRequirementAvailabilityStateWiseData:any=[];
  getSeedRequirementAvailabilityStateWiseData(seasonData:any,yearData:any){
     const payload={
      season:(seasonData?.length)?seasonData?.map((item)=>item?.season_code):null,
      year:(yearData?.length)?yearData?.map((item)=>item?.year):null
    }
    this.seeddivisionService.postRequestCreator('seed-dashboard/get-seed-availability-state-wise',payload).subscribe((res:any)=>{
      this.SeedRequirementAvailabilityStateWiseData = res?.EncryptedResponse?.data || [];
      this.SeedRequirementAvailabilityStateWiseChartData = {
        labels: this.SeedRequirementAvailabilityStateWiseData?.map((item: any) => item.state_name),
        datasets: [
          {
            label: 'Requirement', 
            data: this.SeedRequirementAvailabilityStateWiseData?.map((item: any) => Number(item.req_value)),
            backgroundColor: '#7cb5ec',
            maxBarThickness: 20
          },
          {
            label: 'Availability',
            data: this.SeedRequirementAvailabilityStateWiseData?.map((item: any) => Number(item.aval_value)),
            backgroundColor: '#434348',
            maxBarThickness: 20
          }
        ]
      };

    });
  }


//============================================== Section III End! ======================================================//


//============================================== Section IV Start ======================================================//
 public SeedRequirementAvailabilityCropWiseOption:ChartConfiguration<'bar'>['options']={
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 30 
      }
    },
    plugins: {
     datalabels: {
        display: true,
        anchor: 'end',  
        align: 'top',   
        color: '#000',   
        font: {
          weight: 'bold'
        },
        rotation: -90,
        padding: 5
      },
    legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true, 
          pointStyle: 'circle', 
          boxWidth: 14, 
          boxHeight: 14,
          padding: 25,
          font: {
            size: 12
          },
          color: '#000'
        }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      displayColors: false,
      backgroundColor: '#fff',
      titleColor: '#000',
      bodyColor: '#000',
      borderColor: '#ccc',
      borderWidth: 2,
      callbacks: {
        label: (context) => {
          const quarterNames: any = {
            Q1: 'Quarter 1',
            Q2: 'Quarter 2',
            Q3: 'Quarter 3',
            Q4: 'Quarter 4'
          };

          return `${context.dataset.label|| context.dataset.label}: ${context.parsed.y}`;
        },
        labelTextColor: (context) => {
          return context.dataset.backgroundColor as string;
        }
      },
      padding: 15,
      bodyFont: {
        size: 15
      },
      titleFont: {
          size: 15,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
         grid: {
          drawOnChartArea: false
        },
          ticks: {
            font: { size: 12 },
            color: '#000'
          }
        } as any,
      y: {
        title: {
          display: true,
          text: 'Qty. in Lakh Qtls.',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: { top: 10, bottom: 10 }
        },
        ticks: {
          font: {
            size: 12 
          },
          color: '#000'
        },
         grid: {
            drawBorder: false
          }
      }
    },
  };

  public SeedRequirementAvailabilityCropWiseChartData: any={};
   public SeedRequirementAvailabilityCropWiseData: any=[];
  getSeedRequirementAvailabilityCropWiseData(seasonData:any,yearData:any){
    const payload={
      season:(seasonData?.length)?seasonData?.map((item)=>item?.season_code):null,
      year:(yearData?.length)?yearData?.map((item)=>item?.year):null
    }
    this.seeddivisionService.postRequestCreator('seed-dashboard/get-seed-availability-crop-wise',payload).subscribe((res:any)=>{
      this.SeedRequirementAvailabilityCropWiseData = res?.EncryptedResponse?.data || [];
      this.SeedRequirementAvailabilityCropWiseChartData = {
        labels: this.SeedRequirementAvailabilityCropWiseData?.map((item: any) => item.crop_name),
        datasets: [
          {
            label: 'Requirement',
            data: this.SeedRequirementAvailabilityCropWiseData?.map((item: any) => Number(item.req_value)),
            backgroundColor: '#7cb5ec',
            maxBarThickness: 20
          },
          {
            label: 'Availability',
            data: this.SeedRequirementAvailabilityCropWiseData?.map((item: any) => Number(item.aval_value)),
            backgroundColor: '#434348',
            maxBarThickness: 20
          }
        ]
      };
    });
  }

  

//============================================== Section IV End! ======================================================//
toggleFullscreen(type:any,id:any) {
    const chartContainer = document.getElementById(id);
    if(type=='year-wise'){
      if (document.fullscreenElement) {
        this.yearWiseFullScreen = false
        document.exitFullscreen();
      } else {
        this.yearWiseFullScreen = true
        chartContainer?.requestFullscreen();
      }
    }else if(type=='quarterly'){
      if (document.fullscreenElement) {
        this.quaterlyWiseFullScreen = false
        document.exitFullscreen();
      } else {
        this.quaterlyWiseFullScreen = true
        chartContainer?.requestFullscreen();
      }
    }else if(type=="availabilityYearWise"){
      if (document.fullscreenElement) {
         this.availabilityYearWiseFullScreen = false
        document.exitFullscreen();
      } else {
       this.availabilityYearWiseFullScreen = true
        chartContainer?.requestFullscreen();
      }
    }else if(type=="availabilityStateWise"){
      if (document.fullscreenElement) {
         this.availabilityStateWiseFullScreen = false
        document.exitFullscreen();
      } else {
       this.availabilityStateWiseFullScreen = true
        chartContainer?.requestFullscreen();
      }
    }else if(type=="availabilityCropWise"){
      if (document.fullscreenElement) {
         this.availabilityCropWiseFullScreen = false
        document.exitFullscreen();
      } else {
       this.availabilityCropWiseFullScreen = true
        chartContainer?.requestFullscreen();
      }
    }
  }

  getSeedNetChartCanvasHeightFullScreen(data:any): number {
    const records = data?.labels?.length || 0;
    const barGroupHeight = 125;
    return records <= 5 ? 900 : records * barGroupHeight;
  }
  getSeedNetChartCanvasHeight(data:any): number {
    const records = data?.labels?.length || 0;
    const barGroupHeight = 100;
    return records <= 5 ? 300 : records * barGroupHeight;
  }


//=============================== Download Png Start==========================================//
  downloadCropWisePng(type: string, id: string): void {
    const settings = this.config[type];
    if (!settings) {
      console.error(`Invalid type: ${type}`);
      return;
    }
    this[settings.dropdown] = false;
    if (settings.menu) {
      this[settings.menu] = true;
    }
    setTimeout(async () => {
      try {
        const element = document.getElementById(id);
        if (!element) {
          throw new Error(`Element '${id}' not found.`);
        }
        const canvas = await html2canvas(element);
        const link = document.createElement('a');
        link.download =`${settings?.fileName}-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (error) {
        console.error('Download failed:', error);
      } finally {
        this[settings.dropdown] = true;

        if (settings.menu) {
          this[settings.menu] = false;
        }
      }
    }, 100);
  }
  //=============================== Download Png End======================================//

  //========================== Download Excle Start=======================================//
  downloadCropWiseExcle(type:any){
    const wb = XLSX.utils.book_new();
    let ws: XLSX.WorkSheet;
    if(type=='year-wise'){
      let data=this.YearWiseData;
        const sheetData = [
          ["Year Wise Chart"],
          [],
          ["Year", "Value"],
          ...data.map((item: any) => [
            item.year_name || '',
            item.total || 0,
          ])
        ];
        ws = XLSX.utils.aoa_to_sheet(sheetData);

    }else if(type=="quarterly"){
      let data=this.QuarterlyWiseData;
        const sheetData = [
          ["Quarterly Released"],
          [],
          ["Year", "Quarterly1","Quarterly2","Quarterly3","Quarterly4"],
          ...data.map((item: any) => [
            item.year_name || '',
            item.quater_1 || 0,
            item.quater_2 || 0,
            item.quater_3 || 0,
            item.quater_4 || 0,
          ])
        ];
        ws = XLSX.utils.aoa_to_sheet(sheetData);
    }else if(type=='availabilityYearWise'){
        let data=this.SeedRequirementAvailabilityYearWiseData;
        const sheetData = [
          ["Seed Requirement & Availability Year Wise"],
          [],
          ["Year", "Requirement","Availability"],
          ...data.map((item: any) => [
            item.year_name || '',
            item.req_value || 0,
            item.aval_value || 0
          ])
        ];
        ws = XLSX.utils.aoa_to_sheet(sheetData);
    }else if(type=="availabilityStateWise"){
        let data=this.SeedRequirementAvailabilityStateWiseData;
        const sheetData = [
          ["Seed Requirement & Availability Year Wise"],
          [],
          ["State Name", "Requirement","Availability"],
          ...data.map((item: any) => [
            item.state_name || '',
            item.req_value || 0,
            item.aval_value || 0
          ])
        ];
        ws = XLSX.utils.aoa_to_sheet(sheetData);
    }else if(type=="availabilityCropWise"){
        let data=this.SeedRequirementAvailabilityCropWiseData;
        const sheetData = [
          ["Seed Requirement & Availability Crop Wise"],
          [],
          ["Crop Name", "Requirement","Availability"],
          ...data.map((item: any) => [
            item.crop_name || '',
            item.req_value || 0,
            item.aval_value || 0
          ])
        ];
        ws = XLSX.utils.aoa_to_sheet(sheetData);
    }
    XLSX.utils.book_append_sheet(wb, ws, "Indenter Data");
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    FileSaver.saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), `${this.config[type]['fileName']}-${Date.now()}.xlsx`);
  }
   //========================== Download Excle End!=======================================//
}
