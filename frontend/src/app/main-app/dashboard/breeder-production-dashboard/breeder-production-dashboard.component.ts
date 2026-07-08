import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { FormControl } from '@angular/forms';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { Router } from '@angular/router';
import { IndenterService } from "../../../services/indenter/indenter.service"
import { BreederService } from 'src/app/services/breeder/breeder.service';

@Component({
  selector: 'app-breeder-production-dashboard',
  templateUrl: './breeder-production-dashboard.component.html',
  styleUrls: ['./breeder-production-dashboard.component.css']
})

export class BreederProductionDashboardComponent implements OnInit {

  //=============================================== Global Variable Start! ============================//
  filteredCropGroupOptions: { group_code: string, group_name: string }[] = [];
  selectedCropName: string = '';
  selectedIndenterName: string = '';
  selectedCropGroupName: string = ''
  UserType: boolean = false;
  UserType1: boolean = false;
  email: any;
  user_type: any;
  oilseed: boolean;
  group_code: string;
  pulsesseed: boolean;
  apiResponseData: any;
  bspcDataList: any[];
  stats: any[] = [];
  indenterSearchInput = new FormControl('');
  cropSearchInput = new FormControl('');
  cropGroupSearchInput = new FormControl('');
  cropFilter = new FormControl('');
  bspcFilter=new FormControl('');
  indenterFilter = new FormControl('');
  
  filteredCropWiseOptions: { crop_name: string, crop_code: string }[] = [];
  filteredBspcOptions: { bspc_name: string, bspc_id: number }[] = [];
  filteredIndenterOptions: { indentor_name: string, indentor_id: any }[] = [];
  CropWiseFullNames: any[];
  BspcWiseFullNames: any[];
  IndenterFullNames: any[];
  isCropFullScreen: boolean = false;
   isBspcFullScreen: boolean = false;
  isIndenterFullScreen: boolean = false;
  isStateFullScreen: boolean = false;
  showDropdown = false;
  showCropDropdown: boolean = false;
  showCropGroupDropdown: boolean = false;
  showStateDropdown: boolean = false;
  showIndenterDropdown = false;
  cropOptions: string[] = [];
  bspcOptions: string[] = [];
  indenterOptions: string[] = [];
  selectedBspcCode: any;
  allCropChartData: any = {
    labels: [],
    datasets: []
  };
  allBspcChartData: any = {
    labels: [],
    datasets: []
  };
  bspc_code: any
  stateChartData: any;
  cropChartData: any = {};
  indenterChartData: any;
  allIndenterChartData: any;
  seasonButtons: string[] = [];
  activeSeasonData: string = '';
  activeSeason = 'K';
  activeYear = new Date().getFullYear().toString();
  rightCards: any;
  pieData: any[] = [];
  StateDataList: any[];
  cropDataList: any[];
  BspcDataList: any[]
  IndentorDataList: any[]
  croupGroupList: any = [];
  selectedStateId: number | null = null;
  selected_group: any;
  croupGroupListsecond: any;
  activeCropGroup: any;
  activeCropGroupName: any;
  graphType: any;
  crop_type = 'A';
  clickedData: { [key: string]: string } = {};
  cd: any;
  showCropWiseDownloadMenu = false;
  showBspcWiseDownloadMenu = false;
  showIndenterDownloadMenu = false;
  selectedCropCode: any
  selectedIndenterId: any;
  chartMetaData: any = [];
  chart2MetaData: any = [];
  selectedYearRange: any = {};
  indenterWiseMetaData: any = [];
  selectedBspcName: any;
  bspcSearchInput: any;
  bspcChartData: any;
  showbspcDropdown: boolean
  allbspcChartData: boolean
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    // If click is outside the dropdown container, close it
    if (!target.closest('.crop-group-dropdown-container')) {
      this.showCropGroupDropdown = false;
    }
    if (!target.closest('.crop-dropdown-container')) {
      this.showCropDropdown = false;
    }
    if (!target.closest('.bspc-dropdown-container')) {
      this.showDropdown = false;
    }
    if (!target.closest('.indent-dropdown-container')) {
      this.showIndenterDropdown = false;
    }
    if (!target.closest('.state-dropdown-container')) {
      this.showStateDropdown = false;
    }
  }
  //============================================================= Global Variable End! ==================================//
  constructor(
    private router: Router,
    private breederService: BreederService
  ) { }


  ngOnInit(): void {
    document.addEventListener('fullscreenchange', () => {
      this.isCropFullScreen = !!document.fullscreenElement;
    });
    document.addEventListener('fullscreenchange', () => {
      this.isIndenterFullScreen = !!document.fullscreenElement;
    });
    document.addEventListener('fullscreenchange', () => {
      this.isStateFullScreen = !!document.fullscreenElement;
    });
        document.addEventListener('fullscreenchange', () => {
      this.isBspcFullScreen = !!document.fullscreenElement;
    });
    const currentUser = JSON.parse(localStorage.getItem('BHTCurrentUser'));
    switch (currentUser.user_type) {
      case 'BR':
        this.graphType = 'PDPC';
        break;
      default:
        this.graphType = '';
    }
    this.crop_type = currentUser.user_type == 'HICAR' ? 'H' : 'A';
    this.cropGroupSearchInput = new FormControl('');
    this.cropGroupSearchInput.valueChanges.subscribe(value => {
      this.filterCropGroupOptions(value);
    });
    this.cropSearchInput = new FormControl('');
    this.bspcSearchInput = new FormControl('');
    this.cropSearchInput.valueChanges.subscribe(value => {
      console.log(value,"value")
      this.filterCropOptions(value);
    });
    // this.indenterSearchInput = new FormControl('');
    this.getIndenterWiseTotalIndentsChartData(this.activeSeason, this.activeYear);
    this.getSeasonButtonsFromBackend();
    this.getCropWiseChartData(this.activeSeason, this.activeYear);
    this.getBspcWiseChartData(this.activeSeason, this.activeYear);
    this.getRightCards(this.activeSeason, this.activeYear);
    this.getCropDataList(this.activeSeason, this.activeYear);
    this.getBspcDataList(this.activeSeason, this.activeYear)
    //============================================ Crop Filter Chart Update start =============================================//
    this.cropFilter.valueChanges.subscribe(selectedCrop => {
      if (selectedCrop) {
        const index = this.allCropChartData.labels.indexOf(selectedCrop);
        if (index > -1) {
          this.cropChartData = {
            labels: [this.allCropChartData.labels[index]],
            datasets: this.allCropChartData.datasets.map(ds => ({
              ...ds,
              data: [ds.data[index]]
            }))
          };
        }
      } else {
        this.cropChartData = { ...this.allCropChartData };
      }
    });

      this.bspcFilter.valueChanges.subscribe(selectedBspc => {
      if (selectedBspc) {
        const index = this.allCropChartData.labels.indexOf(selectedBspc);
        if (index > -1) {
          this.bspcChartData = {
            labels: [this.allBspcChartData.labels[index]],
            datasets: this.allBspcChartData.datasets.map(ds => ({
              ...ds,
              data: [ds.data[index]]
            }))
          };
        }
      } else {
        this.bspcChartData = { ...this.allBspcChartData };
      }
    });
    //============================================ Crop Filter Chart Update end =============================================//
    //============================================ Indenter Filter Chart Update start =======================================//
    this.indenterFilter.valueChanges.subscribe(selectedIndentor => {
      if (selectedIndentor) {
        const index = this.allIndenterChartData.labels.indexOf(selectedIndentor);
        if (index > -1) {
          this.indenterChartData = {
            labels: [this.allIndenterChartData.labels[index]],
            datasets: this.allIndenterChartData.datasets.map(ds => ({
              ...ds,
              data: [ds.data[index]]
            }))
          };
        }
      } else {
        this.indenterChartData = { ...this.allIndenterChartData };
      }
    });
  }
  //============================================ Indenter Filter Chart Update start =======================================//
  setActiveSeason(season: string) {
    console.log(season, "season")
    this.activeSeasonData = season;
    const [seasonName, yearRange] = this.activeSeasonData.split(' ');
    this.activeSeason = seasonName?.charAt(0) || '';
    this.activeYear = yearRange?.split('-')[0] || '';
    this.getCropDataList(this.activeSeason, this.activeYear);
    this.getCropWiseChartData(this.activeSeason, this.activeYear);
    this.getBspcWiseChartData(this.activeSeason, this.activeYear);
    this.getBspcDataList(this.activeSeason, this.activeYear)
    this.getRightCards(this.activeSeason, this.activeYear)
    this.selectedCropName = ''
    this.selectedBspcName = ''

  }
  // ========================================== Code for Crop Group start! =============================================//
  selectAllCropGroupOption() {
    this.selectedCropGroupName = 'All';
    this.cropGroupSearchInput.setValue('All');
    this.activeCropGroup = null;
    this.filteredCropGroupOptions = [...this.croupGroupList];
    this.getCropDataList(this.activeSeason, this.activeYear)
    this.showCropGroupDropdown = false;
    this.activeCropGroup = null
    this.selectedCropName = ''

  }
  toggleCropGroupDropdown() {
    this.showCropGroupDropdown = !this.showCropGroupDropdown;
    if (this.showCropGroupDropdown) {
      this.cropGroupSearchInput.setValue('');
      this.filteredCropGroupOptions = [...this.croupGroupList];
      
    }
  }
  toggleCropDropdown() {
    this.showCropDropdown = !this.showCropDropdown;
  if (this.showCropDropdown) {
    this.cropSearchInput.setValue('');   // ✅ clear search on open
    this.filteredCropWiseOptions = [...this.cropDataList] 
    // Array.isArray(this.cropDataList) 
    //   ? [...this.cropDataList] 
    //   : [];
  }
  }
  toggleBspcDropdown() {
    this.showbspcDropdown = !this.showbspcDropdown;

    if (this.showbspcDropdown) {
      // When dropdown opens, clear search input to show full list
      this.bspcSearchInput.setValue('');
      // this.filteredCropOptions = [...this.cropDataList];
      this.filteredBspcOptions = Array.isArray(this.bspcDataList) ? [...this.bspcDataList] : [];
    }
  }
  selectAllCropOption() {
    this.selectedCropName = 'All'; // ✅ update selected name
    this.cropSearchInput.setValue('All');
    
    this.filteredCropWiseOptions = [...this.cropDataList]; // reset filter to all crops
    this.cropChartData = { ...this.allCropChartData }; // reset chart to all data
    this.showCropDropdown = false;
    this.getCropWiseChartData(this.activeSeason, this.activeYear, null);
  }
  selectAllBspcOption() {
    this.selectedBspcName = 'All';
    this.bspcSearchInput.setValue('All');
    this.filteredBspcOptions = [...this.bspcDataList];
    // this.bspcChartData = { ...this.allbspcChartData }; // reset chart to all data
    this.showbspcDropdown = false;
    this.getBspcWiseChartData(this.activeSeason, this.activeYear, null);
  }
  getCropGroupData() {
    const payload = {
      year: this.activeYear,
      season: this.activeSeason
    };

    this.cropGroupSearchInput.setValue(null);
    this.activeCropGroup = null;
    this.selectedCropGroupName = null;

    const route = "get-crop-group-name";

    this.breederService.postRequestCreator(route, null, payload).subscribe(data => {
      this.croupGroupList = data?.EncryptedResponse?.data || [];

      this.filteredCropGroupOptions = this.croupGroupList;
    });

  }
  getCropDataList(activeSeason: any, activeYear: any) {
    const payload = {
      search: {
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
      }
    };
   
this.selectedCropName=null
// this.cropSearchInput.setValue(null);
    this.breederService.postRequestCreator('get-crop-code-and-crop-name', null, payload)
      .subscribe(
        (res: any) => {
          const data = res?.EncryptedResponse?.data;

          if (res?.EncryptedResponse?.status_code === 200) {
            this.cropDataList = data;
            this.filteredCropWiseOptions=this.cropDataList;
          } else {
            this.cropDataList = [];
            console.warn('Crop List Data not found.');
          }
        },
        (err) => {
          console.error('Error fetching Crop List data:', err);
        }
      );
  }
  group_select(data: any): void {
    this.selected_group = data.group_name;
    this.selectedCropGroupName = data.group_name;
    this.showCropGroupDropdown = false;
    // Safely set form values
    console.log(data.group_name)
    // this.ngForm.controls['group_code'].setValue(data.group_code);
    this.cropGroupSearchInput.setValue(data.group_name);
    this.activeCropGroup = data.group_code
    this.activeCropGroupName = data.group_name
    setTimeout(() => {
      this.setActiveSeason(this.activeSeasonData);
    }, 1000);

    this.selectedCropName = ''



  }

  getBspcDataList(activeSeason: any, activeYear: any) {
    const payload = {
      search: {
        season: activeSeason,
        year: activeYear,
      }
    };

    this.breederService.postRequestCreator('get-bspc-name', null, payload)
      .subscribe(
        (res: any) => {
          const data = res?.EncryptedResponse?.data;
          if (res?.EncryptedResponse?.status_code === 200) {
            this.bspcDataList = data;
            this.bspc_code = this.bspcDataList?.map((item: any) => item.bspc_id);
          } else {
            this.bspcDataList = [];
            console.warn('Crop List Data not found.');
          }
        },
        (err) => {
          console.error('Error fetching Crop List data:', err);
        }
      );
  }
 
  selectCropOption(crop: { crop_name: string, crop_code: string }): void {
    this.selectedCropName = crop.crop_name;
    this.cropSearchInput.setValue(crop.crop_name);
 
    this.showCropDropdown = false;
    const crop_code = crop.crop_code;
    this.selectedCropCode = crop.crop_code
    const crop_name = crop.crop_name;
    this.getCropWiseChartData(this.activeSeason, this.activeYear, crop_code, crop_name);

  }

  //======================================= Code for Crop Group End! ===================================================//

  selectBspcOption(bspc: { bspc_name: string, bspc_id: number }): void {
    console.log(bspc, "bspc..............................")
    this.selectedBspcName = bspc.bspc_name;
    this.bspcSearchInput.setValue(bspc.bspc_name);
    this.showCropDropdown = false;
    const bspc_id = bspc.bspc_id;
    this.selectedBspcCode = bspc.bspc_id
    const bspc_name = bspc.bspc_name;
    
    console.log(this.activeSeason, this.activeYear, bspc_id, bspc_name, "this.activeSeason, this.activeYear, bspc_user_id, bspc_name")
    this.getBspcWiseChartData(this.activeSeason, this.activeYear, bspc_id, bspc_name);
  }
  //======================== chart Fullscreen Toggle Function start! ===============================================//
  toggleFullscreen() {
    const chartContainer = document.getElementById('chartContainer');
    if (document.fullscreenElement) {
      this.isCropFullScreen = false
      document.exitFullscreen();
    } else {
      this.isCropFullScreen = true
      chartContainer?.requestFullscreen();

    }
  }

    toggleBspcFullscreen() {
    const chartContainer = document.getElementById('chartBspcContainer');
    if (document.fullscreenElement) {
      this.isBspcFullScreen = false
      document.exitFullscreen();
    } else {
      this.isBspcFullScreen = true
      chartContainer?.requestFullscreen();

    }
  }
  toggleIndenterFullscreen() {
    const chartContainer = document.getElementById('chartIndenterContainer');
    if (document.fullscreenElement) {
      this.isIndenterFullScreen = false
      document.exitFullscreen();
    } else {
      this.isIndenterFullScreen = true
      chartContainer?.requestFullscreen();

    }
  }
  //======================== chart Fullscreen Toggle Function end! ===============================================//

  //============================ Chart configuation start!===========================================================//
  chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      datalabels: {
        display: false
      },
      legend: {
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
        titleFont: {
          size: 14
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          title: (tooltipItems: any) => {
            const index = tooltipItems[0].dataIndex;
            return this.CropWiseFullNames[index] || '';
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12 //  cropOptions (X-axis labels)
          },
          color: '#000'
        }
      },
      y: {
        ticks: {
          font: {
            size: 12 //  Y-axis numbers
          },
          color: '#000'
        }
      }
    },
    datasets: { bar: { barThickness: 8 } }
  };
  chart2Options: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      datalabels: {
        display: false
      },
      legend: {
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
        titleFont: {
          size: 14
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          title: (tooltipItems: any) => {
            const index = tooltipItems[0].dataIndex;
            return this.BspcWiseFullNames[index] || '';
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12 //  cropOptions (X-axis labels)
          },
          color: '#000'
        }
      },
      y: {
        ticks: {
          font: {
            size: 12 //  Y-axis numbers
          },
          color: '#000'
        }
      }
    },
    datasets: { bar: { barThickness: 8 } }
  };
  horizontalOptions: ChartConfiguration<'bar'>['options'] = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    datasets: {
      bar: {
        barThickness: 15, // Increased thickness
        maxBarThickness: 25,
        categoryPercentage: 0.5,
        barPercentage: 0.9
      }
    },
    plugins: {
      datalabels: {
        display: false
      },
      legend: {
        position: 'top',
        align: 'start',
        labels: {
          boxWidth: 14,
          boxHeight: 14,
          font: { size: 10 },
          color: '#000'
        }
      },
      tooltip: {
        // callbacks: {
        //   label: function(context) {
        //     return context.dataset.label + ': ' + context.parsed.x;
        //   }
        callbacks: {
          title: (tooltipItems: any) => {
            const index = tooltipItems[0].dataIndex;
            return this.IndenterFullNames[index] || '';
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: { size: 12 },
          color: '#000'
        }
      },
      y: {
        ticks: {
          autoSkip: false,
          font: { size: 12 },
          color: '#000'
        }
      }
    }
  };

  //=============================== Click event start For Crop wise and variety Wise data start!============================//
  onChartClick(event: any): void {
    if (event.active && event.active.length > 0) {

      const chartElement = event.active[0];
      const dataIndex = chartElement.index;
      const selected = this.chartMetaData[dataIndex]
      console.log(selected, "sedddddd")
      this.getCropWiseChartData(this.activeSeason, this.activeYear, selected.crop_code, selected.crop_name);
    }
  }
  onBspcChartClick(event: any): void {
    if (event.active && event.active.length > 0) {

      const chartElement = event.active[0];
      const dataIndex = chartElement.index;
      const selected = this.chart2MetaData[dataIndex];
          this.selectedBspcName = selected.agency_name;
    this.bspcSearchInput.setValue(selected.agency_name);
    
 
      this.getBspcWiseChartData(this.activeSeason, this.activeYear, selected.bspc_id, selected.agency_name,selected.crop_code,selected.crop_name,selected.variety_code);
    }
  }
  //=============================== Click event start For Crop wise and variety Wise data end!============================//

  //=============================== Click event start For Indenter Crop wise and variety Wise data start!============================//
  onChartIndenterWiseClick(event: any): void {
    if (event.active && event.active.length > 0) {
      const chartElement = event.active[0];
      const dataIndex = chartElement.index;
      const selected = this.indenterWiseMetaData[dataIndex];
      if (selected?.indenter_name) {
        this.getIndenterWiseTotalIndentsChartData(this.activeSeason, this.activeYear, selected.user_id, selected.indenter_name);

      } else {
        this.getIndenterWiseTotalIndentsChartData(this.activeSeason, this.activeYear);
      }
    }
  }
  //=============================== Click event start For Indenter Crop wise and variety Wise data end!============================//
  @ViewChild('CropWisemenu') menuCropRef!: ElementRef;
  @ViewChild('Indentermenu') menuIndenterRef!: ElementRef;
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    // Close CropWise menu if clicked outside
    if (
      this.showCropWiseDownloadMenu &&
      this.menuCropRef &&
      !this.menuCropRef.nativeElement.contains(target)
    ) {
      this.showCropWiseDownloadMenu = false;
    }
    // Close Inderter menu if clicked outside
    if (
      this.showBspcWiseDownloadMenu &&
      this.menuIndenterRef &&
      !this.menuIndenterRef.nativeElement.contains(target)
    ) {
      this.showBspcWiseDownloadMenu = false;
    }
  }
  toggleCropDownloadMenu() {
    this.showCropWiseDownloadMenu = !this.showCropWiseDownloadMenu;
  }
  toggleBspcDownloadMenu() {
    this.showBspcWiseDownloadMenu = !this.showBspcWiseDownloadMenu;
  }
  toggleIndenterDownloadMenu() {
    this.showIndenterDownloadMenu = !this.showIndenterDownloadMenu;
  }

  //=================================================== DownLoad Code ===================================================//
  @ViewChild('cropWiseAres') captureCropWiseArea!: ElementRef;
  @ViewChild('IndenterAres') captureIndenterArea!: ElementRef;
  @ViewChild('bspcWiseAres') captureBspcWiseArea!: ElementRef;
  getStateChartCanvasWidth(): number {
    const records = this.stateChartData?.labels?.length || 0;
    const barGroupWidth = 120;
    return records <= 5 ? 600 : records * barGroupWidth;
  }
  getStateChartCanvasWidthFullScreen(): number {
    const records = this.stateChartData?.labels?.length || 0;
    const barGroupWidth = 125;
    return records <= 5 ? 2100 : records * barGroupWidth;
  }
  navigate(card: any, fullResponse: any) {
    console.log(card,fullResponse,"full..................")
    if (!card.route) return;
    sessionStorage.setItem('freezeIndentData', JSON.stringify(fullResponse));
   
  let flag: string;
  if (card.labelSecond === 'Crop') {
    flag = 'crop';
  } else if (card.labelSecond === 'BSPC') {
    flag = 'bspc';
  } else {
    flag = 'variety';
  }
  
  const queryParams: any = {
    type: flag
  };

  if (this.activeSeason) {
    queryParams.season = this.activeSeason;
  }

  if (this.activeYear) {
    queryParams.year = this.activeYear;
  }

  if (this.activeCropGroup) {
    queryParams.group_code = this.activeCropGroup;
  }
   let routePath: string;
  if (card.labelSecond === 'BSPC') {
    routePath = '/get-dashboard-bspc-count';   
  } else {
    routePath = '/production-center-wise-crop-and-variety-satistics';           
  }

  
  const url = this.router.serializeUrl(
    this.router.createUrlTree([routePath], { queryParams })
  );
  console.log(url,"ur;ljkh")
  
    window.open(url, '_blank');
  }
  getFilteredChart(allData: any, selected: string): any {
    if (!selected) return { ...allData };
    const index = allData.labels.indexOf(selected);
    if (index === -1) return { ...allData };
    return {
      labels: [allData.labels[index]],
      datasets: allData.datasets.map((ds: any) => ({
        ...ds,
        data: [ds.data[index]]
      }))
    };
  }
  getTextColor(bgColor: string): string {
    if (bgColor.length === 9) {
      return bgColor.slice(0, 7);
    }
    return bgColor;
  }
  getBottomColor(gradient: string): string {
    const match = gradient.match(/#([A-Fa-f0-9]{6})\s*100%/);
    return match ? `#${match[1]}` : '#FFFFFF';
  }
  openLink(link: string | undefined, disabled: boolean) {
    if (!disabled && link) {
      window.open(link, '_blank');
    }
  }
  getUserTypeByEmail(email: string): string {
    switch (email) {
      case 'seed@gmail.com': return 'SD';
      case 'breeder@gmail.com': return 'OS';
      case 'breeder12@gmail.com': return 'PS';
      default: return '';
    }
  }

  //====================================== Season year list start =======================================//
  getSeasonButtonsFromBackend() {
    this.breederService.getRequestCreatorNew('get-breeder-season').subscribe((data: any) => {
      if (data.EncryptedResponse.status_code == 200) {
        this.seasonButtons = data.EncryptedResponse.data;
        console.log(this.seasonButtons, "seasonButtons....................................")
        this.activeSeasonData = data.EncryptedResponse.data[0];
        const [yearRange] = this.activeSeasonData.split(' ');
        this.selectedYearRange = this.activeSeasonData.split(' ');
        this.getCropGroupData();
      }
    });
  }

  //==================================================== Season year list End! =================================================================//

  //========================================== Legend on chart start! ===========================================================================//
  onLegendClick(type: string, pie: any) {
    pie.selectedType = type;
    if (type === 'Pending') {
      pie.data = [pie.pending, 0];
    } else if (type === 'Completed') {
      pie.data = [0, pie.completed];
    } else {
      pie.data = [pie.pending, pie.completed];
    }
    this.cd.detectChanges();
  }
  //========================================== Legend on chart End! =============================================================================//


  //======================================================== Card count start ==============================================================//
  getRightCards(activeSeason: any, activeYear: any) {
    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        crop_code: null,
        crop_group: this.activeCropGroup,
      }
    };

    this.breederService.postRequestCreator('get-data-dashborad-breeder-seed', null, payload).subscribe(
      (res: any) => {
        const d = res?.EncryptedResponse?.data;
        
        if (res?.EncryptedResponse?.status_code === 200 && d) {
          this.apiResponseData = d;
          this.rightCards = [
            {
              label: 'Total',
              labelSecond: 'BSPC',
              value: parseInt(d.indented_bspc, 10),
              gradient: 'linear-gradient(180deg, #3D4E61 0%, #5A7CA4 100%)',
              route: '/list-of-breeder-seed-production-center-report'
            },
            {
              label: 'Total',
              labelSecond: 'Crop',
              value: parseInt(d.indented_crop, 10),
              gradient: 'linear-gradient(180deg, #4B3C8B 0%, #7866CC 100%)',
              route: '/add-crop-report'
            },
            {
              label: 'Total',
              labelSecond: 'Variety',
              value: parseInt(d.indented_variety, 10),
              gradient: 'linear-gradient(180deg, #BE3838 0%, #EE5253 100%)',
              route: '/add-crop-character-list'
            },
            {
              label: 'Indent ',
              labelSecond: 'Quantity (Qt)',
              value: Number(d.indented_quantity) % 1 === 0
                ? Number(d.indented_quantity)
                : Number(d.indented_quantity).toFixed(2),
              gradient: 'linear-gradient(180deg, #045D5D 0%, #079A9A 100%)',
              //  route: '/'
            },

            {
              label: 'Target',
              labelSecond: 'Quantity (Qt)',
              value: Number(d.target_quantity) % 1 === 0
                ? Number(d.target_quantity)
                : Number(d.target_quantity).toFixed(2),
              gradient: 'linear-gradient(180deg, #22107D 0%, #3820A8 100%)',
              //  route: '/'
            }, {
              label: 'Produced',
              labelSecond: 'Quantity(Qt)',
              value: Number(d.produced_quantity) % 1 === 0
                ? Number(d.produced_quantity)
                : Number(d.produced_quantity).toFixed(2),
              gradient: 'linear-gradient(180deg, #A93B90 0%, #EAA0E0 100%)',
              //  route: '/'
            },
          ];
        } else {
          this.rightCards = [];
          console.warn(' Right Cards data not found.');
        }
      },
      (err) => {
        console.error(' Error loading right cards:', err);
      }
    );
  }
  //======================================================== Card count start ==============================================================//


  //==================================== Code for Crop wise total indents and liftings Start ================================================//
  getCropWiseChartCanvasWidth(): number {
    const records = this.cropChartData?.labels?.length || 0;
    const barGroupWidth = 100;
    return records <= 5 ? 600 : records * barGroupWidth;
  }

  getBspcWiseChartCanvasWidth(): number {
    const records = this.bspcChartData?.labels?.length || 0;
    const barGroupWidth = 100;
    return records <= 5 ? 900 : records * barGroupWidth;
  }
  getCropWiseChartCanvasWidthFullScreen(): number {
    const records = this.cropChartData?.labels?.length || 0;
    const barGroupWidth = 125;
    return records <= 5 ? 1900 : records * barGroupWidth;
  }
    getBspcWiseChartCanvasWidthFullScreen(): number {
    const records = this.bspcChartData?.labels?.length || 0;
    const barGroupWidth = 125;
    return records <= 5 ? 1900 : records * barGroupWidth;
  }
  getCropWiseChartData(activeSeason: any, activeYear: any, crop_code: any | null = null, crop_name: any | null = null): void {
    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
        ...(crop_code !== null && { crop_code: crop_code })
      }
    };

    const apiEndpoint = crop_code !== null
      ? 'get-variety-wise-data'
      : 'get-crop-wise-data';

    this.breederService.postRequestCreator(apiEndpoint, null, payload)
      .subscribe(
        (res: any) => {
          const data = res?.EncryptedResponse?.data;

          if (res?.EncryptedResponse?.status_code === 200 && Array.isArray(data)) {
            if (crop_code !== null && data.length === 1 && data[0].variety_code === null && data[0].variety_name === null) {
              this.cropChartData = {
                labels: [],
                datasets: []
              };
              this.cropOptions = [];
              this.cropSearchInput.setValue('');
              console.warn('No variety data found, blank chart shown');
              return;
            }
            const Names = data.map((item: any) => {
              const fullName = crop_code ? (item.variety_name || '') : (item.crop_name || '');
              return fullName.length > 8 ? fullName.substring(0, 8) + '...' : fullName;
            });
            this.chartMetaData = data;
            this.CropWiseFullNames = data.map((item: any) => crop_code ? (item.variety_name || '') : (item.crop_name || ''));
            this.cropSearchInput.setValue(crop_name);
            this.cropOptions = data.map((item: any) => {
              const fullName = crop_code ? (item.variety_name || '') : (item.crop_name || '');
              return fullName.length > 8 ? fullName.substring(0, 8) + '...' : fullName;
            });;
            this.allCropChartData = {
              labels: this.cropOptions,
              datasets: [
                {
                  data: data.map((item: any) => item.total_indent_qty || 0),
                  label: 'Indent',
                  backgroundColor: '#FF6384'
                },
                {
                  data: data.map((item: any) => item.total_target_qty || 0),
                  label: 'Target',
                  backgroundColor: '#8E44AD'
                },
                {
                  data: data.map((item: any) => item.total_produced_qty || 0),
                  label: 'Produced',
                  backgroundColor: '#36A2EB'
                },

              ]
            };
            this.cropChartData = { ...this.allCropChartData };
         
          } else {
            this.cropChartData = { labels: [], datasets: [] };
            console.warn('Crop chart data not found, blank chart shown');
          }
        },
        err => {
          console.error('Crop-wise chart API Error:', err);
          this.cropChartData = { labels: [], datasets: [] };
        }
      );
  }

  getBspcWiseChartData(
  activeSeason: any,
  activeYear: any,
  bspc_id: any | null = null,
  bspc_name: any | null = null,
  crop_code: any | null = null,
  crop_name: any | null = null,
  variety_code: any | null = null,   // ← new
 
): void {
  if(variety_code){
    crop_code=null;
    bspc_id=null;
  }

  const payload = {
    search: {
      graphType: this.graphType,
      season: activeSeason,
      year: activeYear,
      ...(bspc_id    !== null && { bspc_id }),
      ...(crop_code  !== null && { crop_code }),
     
    }
  };


  const apiEndpoint =
    bspc_id === null    ? 'get-data-by-bspc'         :
    crop_code === null  ? 'get-crop-data-by-bspc'    :
    variety_code===null?'get-variety-data-by-bspc':'get-data-by-bspc';

  this.breederService.postRequestCreator(apiEndpoint, null, payload)
    .subscribe(
      (res: any) => {
        const data = res?.EncryptedResponse?.data;

        if (res?.EncryptedResponse?.status_code === 200 && Array.isArray(data)) {

          // Guard: empty variety row returned
          if (
            crop_code !== null &&
            data.length === 1 &&
            data[0].variety_code === null &&
            data[0].variety_name === null
          ) {
            this.bspcChartData  = { labels: [], datasets: [] };
            this.bspcOptions    = [];
            this.bspcSearchInput.setValue('');
            console.warn('No variety data found, blank chart shown');
            return;
          }

          // Resolve label per drill-down level
          const getFullName = (item: any): string => {
            if (crop_code !== null) return item.variety_name || '';  
            if (bspc_id   !== null) return item.crop_name   || '';  
            return item.agency_name || '';                           
          };

          const truncate = (name: string): string =>
            name.length > 8 ? name.substring(0, 8) + '...' : name;

          // Set search input label based on current level
          const currentLabel =
            crop_code !== null ? (crop_name  ?? '') :
            bspc_id   !== null ? (bspc_name  ?? '') : '';
          this.bspcSearchInput.setValue(currentLabel);

          this.chart2MetaData    = data;
          this.BspcWiseFullNames = data.map(getFullName);
          this.bspcOptions       = data.map((item: any) => truncate(getFullName(item)));

          this.allBspcChartData = {
            labels: this.bspcOptions,
            datasets: [
              {
                data: data.map((item: any) => item.target_quantity    || 0),
                label: 'Target',
                backgroundColor: '#8E44AD'
              },
              {
                data: data.map((item: any) => item.total_produced   || 0),
                label: 'Produced',
                backgroundColor: '#36A2EB'
              },
              {
                data: data.map((item: any) => item.total_lifting || 0),
                label: 'Lifting',
                backgroundColor: '#FF6384'
              },
              
            ]
          };

          this.bspcChartData = { ...this.allBspcChartData };

        } else {
          this.bspcChartData = { labels: [], datasets: [] };
          console.warn('Chart data not found, blank chart shown');
        }
      },
      err => {
        console.error('Chart API Error:', err);
        this.bspcChartData = { labels: [], datasets: [] };
      }
    );
}
  downloadCropWisePng() {
    this.showCropWiseDownloadMenu = false;
    setTimeout(() => {
      const element = this.captureCropWiseArea.nativeElement;
      html2canvas(element).then(canvas => {
        const link = document.createElement('a');
        link.download = 'Crop_wise_total_indents_and_liftings.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        this.showCropWiseDownloadMenu = true;
      });
    }, 1000)
  }

  downloadBspcWisePng() {
    this.showBspcWiseDownloadMenu = false;
    setTimeout(() => {
      const element = this.captureBspcWiseArea.nativeElement;
      html2canvas(element).then(canvas => {
        const link = document.createElement('a');
        link.download = 'Crop_wise_total_indents_and_liftings.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        this.showBspcWiseDownloadMenu = true;
      });
    }, 1000)
  }

  downloadCropWiseExcle(): void {
    const crop_code = this.selectedCropName === "All" ? null : this.selectedCropCode ?? null;
    const activeSeason = this.activeSeason;
    const activeYear = this.activeYear;
    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
        ...(crop_code !== null && { crop_code: crop_code })
      }
    };

    const apiEndpoint = crop_code !== null
      ? 'get-indenter-chart-crop-to-variety-wise'
      : 'get-indenter-chart-crop-wise';

    this.breederService.postRequestCreator(apiEndpoint, null, payload)
      .subscribe((res: any) => {
        const data = res?.EncryptedResponse?.data || [];
        if (!Array.isArray(data) || data.length === 0) {
          console.warn("No data found to export.");
          return;
        }

        const wb = XLSX.utils.book_new();
        let ws: XLSX.WorkSheet;

        if (crop_code === null) {
          const sheetData = [
            ["Crop wise total indents vs Availability"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Crop", "Indent", "Produced", "Allocated", "Lifted"],
            ...data.map((item: any) => [
              item.crop_name,
              item.total_indent_quantity || 0,
              item.total_produced_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);

        } else {
          const cropLabel = data[0]?.crop_name || this.selectedCropName;
          const sheetData = [
            ["Crop wise total indents vs Availability"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Crop"],
            [cropLabel],
            [],
            ["Variety Name", "Indent", "Produced", "Allocated", "Lifted"],
            ...data.map((item: any) => [
              item.variety_name,
              item.total_indent_quantity || 0,
              item.total_produced_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);
        }

        XLSX.utils.book_append_sheet(wb, ws, "Crop Data");
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        FileSaver.saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), `Crop_wise_total_indents_and_availability-${Date.now()}.xlsx`);
      });
  }
  downloadBspcWiseExcle(): void {
    const crop_code = this.selectedCropName === "All" ? null : this.selectedCropCode ?? null;
    const crop_name = this.selectedCropName ?? null;
    const activeSeason = this.activeSeason;
    const activeYear = this.activeYear;
    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
        ...(crop_code !== null && { crop_code: crop_code })
      }
    };

    const apiEndpoint = crop_code !== null
      ? 'get-indenter-chart-crop-to-variety-wise'
      : 'get-indenter-chart-crop-wise';

    this.breederService.postRequestCreator(apiEndpoint, null, payload)
      .subscribe((res: any) => {
        const data = res?.EncryptedResponse?.data || [];
        if (!Array.isArray(data) || data.length === 0) {
          console.warn("No data found to export.");
          return;
        }

        const wb = XLSX.utils.book_new();
        let ws: XLSX.WorkSheet;

        if (crop_code === null) {
          const sheetData = [
            ["Crop wise total indents vs Availability"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Crop", "Indent", "Produced", "Allocated", "Lifted"],
            ...data.map((item: any) => [
              item.crop_name,
              item.total_indent_quantity || 0,
              item.total_produced_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);

        } else {
          const cropLabel = data[0]?.crop_name || this.selectedCropName;
          const sheetData = [
            ["Crop wise total indents vs Availability"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Crop"],
            [cropLabel],
            [],
            ["Variety Name", "Indent", "Produced", "Allocated", "Lifted"],
            ...data.map((item: any) => [
              item.variety_name,
              item.total_indent_quantity || 0,
              item.total_produced_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);
        }

        XLSX.utils.book_append_sheet(wb, ws, "Crop Data");
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        FileSaver.saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), `Crop_wise_total_indents_and_availability-${Date.now()}.xlsx`);
      });
  }

  filterCropOptions(searchTerm: any) {
   
    if (!searchTerm) {
      
      this.filteredCropWiseOptions =  [...this.cropDataList];
      this.cropChartData = { ...this.cropChartData };
      return;
    }

    const lowerSearch = searchTerm.toLowerCase();
    
   this.cropDataList.filter(crop => {
  return crop.crop_name?.toLowerCase()?.includes(lowerSearch);
});
   

    
    // const filteredIndexes = this.cropDataList
    //   .map((indentor, index) =>
    //     indentor?.crop_name?.toLowerCase()?.includes(lowerSearch) ? index : -1
    //   )
    //   .filter(index => index !== -1);

    // this.cropChartData = {
    //   labels: filteredIndexes.map(i => this.cropDataList[i].crop_name),
    //   datasets: this.cropChartData.datasets.map(ds => ({
    //     ...ds,
    //     data: filteredIndexes.map(i => ds.data[i])
    //   }))
    // };
  }
  filterCropGroupOptions(searchTerm: string) {
    if (!searchTerm) {
      this.filteredCropGroupOptions = [...this.croupGroupList];
      this.cropChartData = { ...this.allCropChartData };
      return;
    }
    const lowerSearch = searchTerm.toLowerCase();
    this.filteredCropGroupOptions = this.croupGroupList.filter(cropGroup =>
      cropGroup.group_name.toLowerCase()?.includes(lowerSearch)
    );
  }
  //======================================================= Indenter wise total indents and lifting End! ==========================================// 


  //================================  Indenter wise  crop and variety chart ============================================================//
  totalNumberoFSpaCount: any = 0;
  getIndenterWiseTotalIndentsChartData(activeSeason: any, activeYear: any, indentor_id: any | null = null, indentor_name: any | null = null): void {
    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
        ...(indentor_id !== null && { indentor_id: indentor_id })
      }
    };
    const apiEndpoint = indentor_id !== null
      ? 'get-chart-data-indenter-wise-indenter-list'
      : 'get-chart-data-indenter-wise';
    this.breederService.postRequestCreator(apiEndpoint, null, payload)
      .subscribe(
        (res: any) => {
          const data = res?.EncryptedResponse?.data;
          if (!indentor_id) {
            this.totalNumberoFSpaCount = data.length;
          }
          if (res?.EncryptedResponse?.status_code === 200 && Array.isArray(data)) {
            if (indentor_id !== null && data.length === 1 && data[0].crop_code === null && data[0].crop_name === null) {
              const blankChart = { labels: [], datasets: [] };
              this.indenterChartData = blankChart;
              this.allIndenterChartData = blankChart;
              this.indenterOptions = [];
              return;
            }
            this.indenterWiseMetaData = data;
            const Names = data.map((item: any) => {
              const fullName = indentor_id ? (item.crop_name || '') : (item.indenter_name || '');
              return fullName.length > 8 ? fullName.substring(0, 8) + '...' : fullName;
            });
            this.IndenterFullNames = data.map((item: any) => indentor_id ? (item.crop_name || '') : (item.indenter_name || ''));


            this.indenterSearchInput.setValue(indentor_name);
            this.indenterOptions = [...Names];
            this.allIndenterChartData = {
              labels: Names,
              datasets: [
                {
                  data: data.map(item => item.total_indent_quantity || 0),
                  label: 'Indent Quantity',
                  backgroundColor: '#FF6384',
                  barThickness: 10
                },
                {
                  data: data.map(item => item.total_allocate_quantity || 0),
                  label: 'Allocated Quantity',
                  backgroundColor: '#8E44AD',
                  barThickness: 10
                },
                {
                  data: data.map(item => item.total_lifted_quantity || 0),
                  label: 'Lifted Quantity',
                  backgroundColor: '#4BC0C0',
                  barThickness: 10
                }
              ]
            };
            this.indenterChartData = { ...this.allIndenterChartData };
          } else {
            this.indenterChartData = { labels: [], datasets: [] };

            console.warn('Indenter-wise chart data not found');
          }
        },
        err => {
          console.error('Indenter-wise chart API Error:', err);
        }
      );
  }
  downloadIndenterPng() {
    this.showIndenterDownloadMenu = false;
    setTimeout(() => {
      const element = this.captureIndenterArea.nativeElement;
      html2canvas(element).then(canvas => {
        const link = document.createElement('a');
        link.download = 'Indenter-wise-total-indents-and-lifting.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        this.showIndenterDownloadMenu = true;
      });
    }, 100)
  }
  downloadIndenterExcel(): void {
    const indentor_id = this.selectedIndenterName === "All" ? null : this.selectedIndenterId ?? null;
    const indentor_name = this.selectedIndenterName ?? null;
    const activeSeason = this.activeSeason;
    const activeYear = this.activeYear;

    const payload = {
      search: {
        graphType: this.graphType,
        crop_type: this.crop_type,
        season: activeSeason,
        year: activeYear,
        group_code: this.activeCropGroup,
        ...(indentor_id !== null && { indentor_id })
      }
    };

    const apiEndpoint = indentor_id !== null
      ? 'get-chart-data-indenter-wise-indenter-list'
      : 'get-chart-data-indenter-wise';

    this.breederService.postRequestCreator(apiEndpoint, null, payload)
      .subscribe((res: any) => {
        const data = res?.EncryptedResponse?.data || [];
        if (!Array.isArray(data) || data.length === 0) {
          console.warn("No data found to export.");
          return;
        }

        const wb = XLSX.utils.book_new();
        let ws: XLSX.WorkSheet;

        if (indentor_id === null) {
          const sheetData = [
            ["Indenter wise total indents and lifting (Qt)"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Indenter"],
            ["All"],
            [],
            ["Indenter", "Indent quantity", "Allocated quantity", "Lifted quantity"],
            ...data.map((item: any) => [
              item.indenter_name || '',
              item.total_indent_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);
        } else {
          // Crop-wise data under selected Indenter
          const indenterLabel = data[0]?.indenter_name || indentor_name;
          const sheetData = [
            ["Indenter wise total indents and lifting (Qt)"],
            [],
            ["Crop group", "Year", "Season"],
            [this.activeCropGroupName ? this.activeCropGroupName : "All", activeYear, activeSeason],
            [],
            ["Indenter"],
            [indenterLabel],
            [],
            ["Crop", "Indent quantity", "Allocated quantity", "Lifted quantity"],
            ...data.map((item: any) => [
              item.crop_name || '',
              item.total_indent_quantity || 0,
              item.total_allocate_quantity || 0,
              item.total_lifted_quantity || 0
            ])
          ];
          ws = XLSX.utils.aoa_to_sheet(sheetData);
        }

        XLSX.utils.book_append_sheet(wb, ws, "Indenter Data");
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        FileSaver.saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), `Indenter-wise-total-indents-and-lifting-${Date.now()}.xlsx`);
      });
  }


}


