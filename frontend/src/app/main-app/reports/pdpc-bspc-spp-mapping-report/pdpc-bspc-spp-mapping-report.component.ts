

  import { Component, OnInit, ViewChild } from '@angular/core';
  import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';
  import { Router } from '@angular/router';
  import { FilterPaginateSearch } from 'src/app/common/data/data-among-components/filter-paginate-search';
  import { PaginationUiComponent } from 'src/app/common/pagination-ui/pagination-ui.component';
  import { BreederService } from 'src/app/services/breeder/breeder.service';
  
  import { RestService } from 'src/app/services/rest.service';
  import { SeedServiceService } from 'src/app/services/seed-service.service';
  // import * as XLSX from 'xlsx';
  import * as XLSX from 'xlsx-js-style';
  import * as html2PDF from 'html2pdf.js';
  import Swal from 'sweetalert2';
  import { BrowserModule } from '@angular/platform-browser';
  import { MaximumLotSizeSearchComponent } from 'src/app/common/maximum-lot-size-search/maximum-lot-size-search.component';
  import { MasterService } from 'src/app/services/master/master.service';
  import pdfMake from 'pdfmake/build/pdfmake';
  import pdfFonts from 'pdfmake/build/vfs_fonts';
  import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
  import { ngbDropdownEvents } from 'src/app/_helpers/ngbDropdownEvents';
@Component({
  selector: 'app-pdpc-bspc-spp-mapping-report',
  templateUrl: './pdpc-bspc-spp-mapping-report.component.html',
  styleUrls: ['./pdpc-bspc-spp-mapping-report.component.css']
})
export class PdpcBspcSppMappingReportComponent extends ngbDropdownEvents implements OnInit {
      @ViewChild(MaximumLotSizeSearchComponent) indentBreederSeedAllocationSearchComponent: MaximumLotSizeSearchComponent | undefined = undefined;
      @ViewChild(PaginationUiComponent) paginationUiComponent!: PaginationUiComponent;
    
      filterPaginateSearch: FilterPaginateSearch = new FilterPaginateSearch();

    
      cropGroupData;
      statename = [];
      identor = [];
      ngForm!: FormGroup;
      seasonList: any = [];
      response_crop_group: any = [];
      selectedAgencyType: number | null = null;
  
      data: any;
      data1: any;
    
      searchText: string = '';
      allData: any[] = [];
      user_type: any;
      custom_array: any[];
      finalData: any[];
      fileName = 'list-of-indentors-report.xlsx';
    
      yearOfIndent: any = [
        { name: "2020 - 2021", "value": "2020" }
      ];
    
      year: any;
      season: any;
      crop: any;
    
      isSearch: boolean = false;
      todayData = new Date();
      tableId: any[];
      exportdata: any;
      showFilter: boolean = false;
      isSearchData: boolean = false;
      countData: any;
      masterData: any[] = [];
      dummyData!: any;
      completePDPCData: any[];
      masterPDPCData: any[] = [];
      formSubmitted: boolean = false;
      years: any = [];
      seasons: string[] = []; 
      rawSeasons: string[] = [];
      isLoading: boolean = false;
      validationErrors = {
      year: 'Year is required',
      season: 'Season is required',
      cropType: 'Crop Type is required'
      };
      private seasonMapping: { [key: string]: string } = {
      'K': 'Kharif',
      'R': 'Rabi'
      };
      selectedYear:any;
      selectedSeason:any
      Crop: any = [];   
      
        selectCrop: any;
          selectCrop_code: any;
          response_crop_group_second: any;
        crop_name_list_second: any;
  crop_name_list: any;

   selectCrop_group_code: any;
        crop_name_data: any;
          selectCrop_group: any;
            crop_text_check = 'crop_group';
              crop_name_check = 'cropName';
  isCropName: boolean = false;

      constructor(
          private breederService: BreederService,
          private fb: FormBuilder,
          private service: SeedServiceService,
          private router: Router,
          private masterService: MasterService,
          private productioncenter: ProductioncenterService
          
        ) {
        super();
          this.createEnrollForm();
        }
  
      createEnrollForm() {
      this.ngForm = this.fb.group({
        season: ['',],
        cropType: ['',],
        year: ['',],
         crop_group: ['',],
        crop_name: ['',],
        crop_text: ['',],
         name_text: ['',],
                
      });

this.ngForm = this.fb.group({
    season: [''],
    cropType: [''],
    year: [''],
    crop_group: [''],
    crop_name: [''],
    crop_text: [''],
    name_text: ['']
});


    // Year change
    this.ngForm.get('year')?.valueChanges.subscribe((year) => {

        this.ngForm.patchValue({
            season: '',
            cropType: '',
            crop_group: '',
            crop_name: '',
            crop_text: '',
            name_text: ''
        });

        this.selectCrop = '';
        this.selectCrop_group = '';

        if (year) {

            this.selectedYear = year;

            this.loadSeasons(year);

        }

    });


    // Season change
    this.ngForm.get('season')?.valueChanges.subscribe((season) => {

        this.ngForm.patchValue({
            cropType: '',
            crop_group: '',
            crop_name: '',
            crop_text: '',
            name_text: ''
        });

        this.selectCrop = '';
        this.selectCrop_group = '';

        if (season) {

            this.selectedSeason = season;

            this.loadCrops(
                this.selectedYear,
                season
            );

        }

    });


    // Crop Type change
    this.ngForm.get('cropType')?.valueChanges.subscribe((cropType) => {

        this.ngForm.patchValue({
            crop_group: '',
            crop_name: '',
            crop_text: '',
            name_text: ''
        });

        this.selectCrop = '';
        this.selectCrop_group = '';

    });
          

      //For Crop Group and Crop Name

         this.ngForm.controls["crop_group"].valueChanges.subscribe(newValue => {
      if (newValue) {
        this.selectCrop_code = "";
        this.ngForm.controls["crop_name"].setValue("");
      }
    })
    this.ngForm.controls['crop_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log(newValue)
        this.response_crop_group = this.response_crop_group_second
        let response = this.response_crop_group.filter(x => x.group_name.toLowerCase().includes(newValue.toLowerCase()))
        this.response_crop_group = response
      }
      else {
        this.getCroupCroupList()
      }
    });
    this.ngForm.controls['name_text'].valueChanges.subscribe(newValue => {
      if (newValue) {
        console.log(newValue)
        this.crop_name_list = this.crop_name_list_second
        let response = this.crop_name_list.filter(x => x.crop_name.toLowerCase().includes(newValue.toLowerCase()))

        this.crop_name_list = response
        // this.croupGroupListsecond=this.croupGroupList
        // console.log('this.cropNameDataSecond',this.category_agency_data,this.cropNameData)

      }
      else {
        this.getCroupNameList(this.ngForm.controls['crop_group'].value)
      }
    });

  }
  
    ngOnInit(): void {
      this.loadInitialData();
      this.getCroupCroupList();
      this.getPageData();
      this.runExcelApi();  
      this.ngForm.controls['variety_search_filter'].valueChanges.subscribe((value: string) => {
        if (value && value.trim() !== '') {
          this.applyFilter;
        } else {
          this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, this.countData, true);
          this.initSearchAndPagination();
        }
      });
      this.applyFilter(this.allData);
    }
  
    onSearchClick() {
        if (!this.ngForm.get('year')?.value) {
            this.showWarning(
                'Validation',
                'Please select Year of Indent'
            );
            return;
        }
        if (!this.ngForm.get('season')?.value) {
            this.showWarning(
                'Validation',
                'Please select Season'
            );
            return;
        }
        if (!this.ngForm.get('cropType')?.value) {
            this.showWarning(
                'Validation',
                'Please select Crop Type'
            );
            return;
        }
        // Call API
        this.getPageData();
    }
    showWarning(title: string,text: string) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: title,
                text: text,
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#3085d6'
            });
        }
        else {
        }
    }
    // clearForm(){
    // this.ngForm.reset();
    // this.ngForm.patchValue({
    // year:'',
    // season:'',
    // cropType:''
    // });
    // this.allData=[];
    // }
    
    clearForm() {

    this.ngForm.reset();

    this.ngForm.patchValue({
        year: '',
        season: '',
        cropType: '',
        crop_group: '',
        crop_name: '',
        crop_text: '',
        name_text: ''
    });

    // reset local variables if used
    this.selectCrop = '';
    this.selectCrop_group = '';
    this.searchText = '';

    // clear dropdown data
    this.seasons = [];
    this.Crop = [];
    this.crop_name_list = [];
    this.response_crop_group = [];

    // clear table data
    this.allData = [];
    this.masterPDPCData = [];
    this.completePDPCData = [];
    this.countData = 0;

    // load default data again
    this.getPageData(1);

}

    getPageData(loadPageNumberData: number = 1, searchData: any | undefined = undefined) {
      let route = "get-crop-wise-bspc-spp-data";
        const rawYear = this.ngForm.controls['year'].value;    
        const rawSeason = this.ngForm.controls['season'].value;  
        const rawCropType = this.ngForm.controls['cropType'].value; 
        const cropCode = this.ngForm.controls['crop_name'].value;
        const cropGroupCode = this.ngForm.controls['crop_group'].value;

      let data = {
        page: loadPageNumberData,
        pageSize: this.filterPaginateSearch.itemListPageSize || 50,
        year: rawYear ? rawYear.split('-')[0] : '',
        season: rawSeason ? rawSeason.charAt(0).toUpperCase() : '',
        crop_type: rawCropType ? rawCropType.toLowerCase() : '',
        crop_code: cropCode || '',
        crop_group_code: cropGroupCode || ''
      }
      this.productioncenter.postRequestCreator(route, data).subscribe(data => {
        this.filterPaginateSearch.itemListPageSize = 50;
        this.allData = data.EncryptedResponse.data.rows;
        console.log("ALll Data-------------------------------------")
        console.log("ALll Data-------------------------------------")
        console.log("ALll Data-------------------------------------")

        console.log("ALll Data", this.allData)
        // this.allData = this.dummyData.EncryptedResponse.data.rows; 
        this.masterPDPCData = JSON.parse(JSON.stringify(this.allData));
        this.completePDPCData = JSON.parse(JSON.stringify(this.masterPDPCData));
        this.countData = data.EncryptedResponse.data.count;
        this.onSearch(); 
        this.filterPaginateSearch.Init(this.allData, this, "getPageData", undefined, data.EncryptedResponse.data.count, true);
        this.initSearchAndPagination();
        this.runExcelApi()
      });
    }
    
    search(){
      this.isSearchData=true
      this.getPageData()
    }
    initSearchAndPagination() {
      this.paginationUiComponent.Init(this.filterPaginateSearch);
  
      if (this.indentBreederSeedAllocationSearchComponent === undefined || this.paginationUiComponent === undefined) {
        setTimeout(() => {
          this.initSearchAndPagination();
        }, 300);
        return;
      }
  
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
    runExcelApi() {
      let route = "getAllIndentorsList";
  
      let data = {
        search: { state_code: this.ngForm.controls['state_id'].value, }
      }
      this.service.postRequestCreator(route, null, data).subscribe(data => {
        this.exportdata = data.EncryptedResponse.data.rows;
        this.countData = data.EncryptedResponse.data.count;
        this.allData = this.exportdata;
   
      });
    }
    exportexcel() {
      let fullData = this.completePDPCData;

      if (!fullData || fullData.length === 0) {
        alert('No data available to export.');
        return;
      }
      const outputRows: any[] = [
        ['PD/PC-BSPC-SPP Mapping Report'], 
        [
          `Year of Indent: ${this.ngForm.controls['year_of_indent']?.value || '2026-27'} | ` +
          `Season: ${this.ngForm.controls['season']?.value || 'Kharif'} | ` +
          `Crop Type: ${this.ngForm.controls['crop_type']?.value || 'Agriculture'}`
        ], 
        ['S. No.', 'Crop Group', 'Crop Name', 'Variety Name', 'PD/PC Name', 'BSPC Name', 'SPP Name'] // Row 2: Headers
      ];

      const merges: XLSX.Range[] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } } 
      ];

      let currentExcelRow = 3; 

      fullData.forEach((group, groupIdx) => {
        const groupStartRow = currentExcelRow;

        group.crop_Data.forEach((crop: any) => {
          const cropStartRow = currentExcelRow;

          crop.variety_data.forEach((variety: any) => {
            const varietyStartRow = currentExcelRow;

            variety.pdpc_data.bspc_spp_data.forEach((leaf: any) => {
              
              outputRows.push([
                groupIdx + 1,
                group['Crop Group'] || 'NA',
                crop.crop_name || 'NA',
                variety.variety_name || 'NA',
                variety.pdpc_data.pdpc_name || 'NA',
                leaf.bspc_name || 'NA',
                leaf.spp_name || 'NA'
              ]);

              currentExcelRow++;
            });

            const varietyEndRow = currentExcelRow - 1;
            if (varietyStartRow < varietyEndRow) {
              merges.push({ s: { r: varietyStartRow, c: 3 }, e: { r: varietyEndRow, c: 3 } }); // Col D
              merges.push({ s: { r: varietyStartRow, c: 4 }, e: { r: varietyEndRow, c: 4 } }); // Col E
            }
          });

          const cropEndRow = currentExcelRow - 1;
          if (cropStartRow < cropEndRow) {
            merges.push({ s: { r: cropStartRow, c: 2 }, e: { r: cropEndRow, c: 2 } }); // Col C
          }
        });
        const groupEndRow = currentExcelRow - 1;
        if (groupStartRow < groupEndRow) {
          merges.push({ s: { r: groupStartRow, c: 0 }, e: { r: groupEndRow, c: 0 } }); // Col A
          merges.push({ s: { r: groupStartRow, c: 1 }, e: { r: groupEndRow, c: 1 } }); // Col B
        }
      });

      const ws = XLSX.utils.aoa_to_sheet(outputRows);
      const wb = XLSX.utils.book_new();
      ws['!merges'] = merges;

      ws['!cols'] = [
        { wch: 8 },  // S. No.
        { wch: 18 }, // Crop Group
        { wch: 20 }, // Crop Name
        { wch: 25 }, // Variety Name
        { wch: 25 }, // PD/PC Name
        { wch: 35 }, // BSPC Name
        { wch: 30 }  // SPP Name
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Mapping Report');
      const yoi = this.ngForm.controls['year_of_indent']?.value || '2026-27';
      const fileName = `PDPC_BSPC_SPP_Mapping_Report_${yoi}.xlsx`;
      
      XLSX.writeFile(wb, fileName);
    }  
      download() {
      let fullData = this.completePDPCData; 

      if (!fullData || fullData.length === 0) {
        Swal.fire('Error', 'No data available to export.', 'error');
        return;
      }

      let reportDataHeader = [
        { text: 'S/N', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Crop Group', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Crop Name', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Variety Name', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'PD/PC Name', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'BSPC Name', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'SPP Name', bold: true, fillColor: '#e67e22', color: '#ffffff', alignment: 'center', margin: [0, 5, 0, 5] },
      ];

      let reportRows: any[] = [reportDataHeader];
      fullData.forEach((group, groupIdx) => {
        group.crop_Data.forEach((crop: any, isFirstCropIdx: number) => {
          crop.variety_data.forEach((variety: any, isFirstVarietyIdx: number) => {
            variety.pdpc_data.bspc_spp_data.forEach((leaf: any, isFirstLeafIdx: number) => {
              
              let tableRow: any[] = [];
              const isFirstCrop = isFirstCropIdx === 0;
              const isFirstVariety = isFirstVarietyIdx === 0;
              const isFirstLeaf = isFirstLeafIdx === 0;

              if (isFirstCrop && isFirstVariety && isFirstLeaf) {
                tableRow.push({ text: (groupIdx + 1).toString(), rowSpan: group.row_span, alignment: 'center' });
              } else {
                tableRow.push({ text: '' });
              }
              if (isFirstCrop && isFirstVariety && isFirstLeaf) {
                tableRow.push({ text: group['Crop Group'] || 'NA', rowSpan: group.row_span, alignment: 'center' });
              } else {
                tableRow.push({ text: '' });
              }
              if (isFirstVariety && isFirstLeaf) {
                tableRow.push({ text: crop.crop_name || 'NA', rowSpan: crop.row_span, alignment: 'center' });
              } else {
                tableRow.push({ text: '' });
              }
              if (isFirstLeaf) {
                tableRow.push({ text: variety.variety_name || 'NA', rowSpan: variety.row_span, alignment: 'center' });
              } else {
                tableRow.push({ text: '' });
              }
              if (isFirstLeaf) {
                tableRow.push({ text: variety.pdpc_data.pdpc_name || 'NA', rowSpan: variety.pdpc_data.row_span, alignment: 'center' });
              } else {
                tableRow.push({ text: '' });
              }
              tableRow.push({ text: leaf.bspc_name || 'NA', alignment: 'left' });
              tableRow.push({ text: leaf.spp_name || 'NA', alignment: 'left' });
              reportRows.push(tableRow);
            });
          });
        });
      });

      const docDefinition: any = {
        pageOrientation: 'landscape',
        pageSize: 'A4',
        content: [
          { text: 'PD/PC-BSPC-SPP Mapping Report', style: 'header' },
          { 
            text: `Year of Indent: ${this.ngForm.controls['year_of_indent']?.value || '2026-27'}  |  Season: ${this.ngForm.controls['season']?.value || 'Kharif'}  |  Crop Type: ${this.ngForm.controls['crop_type']?.value || 'Agriculture'}`,
            style: 'subheader'
          },
          {
            style: 'reportTable',
            table: {
              widths: ['5%', '12%', '13%', '15%', '15%', '22%', '18%'],
              headerRows: 1,
              body: reportRows,
              keepWithHeaderRows: true
            },
            layout: {
              hLineWidth: (i: number, node: any) => 1,
              vLineWidth: (i: number, node: any) => 1,
              hLineColor: (i: number, node: any) => '#444444',
              vLineColor: (i: number, node: any) => '#444444',
              paddingLeft: (i: number, node: any) => 6,
              paddingRight: (i: number, node: any) => 6,
              paddingTop: (i: number, node: any) => 6,
              paddingBottom: (i: number, node: any) => 6,
            }
          },
        ],
        styles: {
          header: { fontSize: 16, bold: true, margin: [0, 0, 0, 2], alignment: 'center', color: '#a04000' },
          subheader: { fontSize: 10, italic: true, margin: [0, 0, 0, 15], alignment: 'center', color: '#555555' },
          reportTable: { fontSize: 9, margin: [0, 5, 0, 15] },
        },
        defaultStyle: {
          alignment: 'center',
          valign: 'middle'
        }
      };
      pdfMake.createPdf(docDefinition).download('PDPC_BSPC_SPP_Mapping_Report.pdf');
    }
    cnClick() {
      document.getElementById('state').click();
    }
  
  onSearch() {
    // Reset back to complete master data layout copy if filter input bar is cleared
    if (!this.searchText || this.searchText.trim() === '') {
      this.completePDPCData = JSON.parse(JSON.stringify(this.masterPDPCData));
      return;
    }

    const lower = this.searchText.toLowerCase().trim();

    // Deep Filter and Span Recalibration Logic Loop
    this.completePDPCData = this.masterPDPCData
      .map(group => {
        // Create isolated deep clones to prevent mutating the baseline lookup source properties
        const groupClone = JSON.parse(JSON.stringify(group));

        // Filter Tier 1: Crop Data Matrix
        groupClone.crop_Data = groupClone.crop_Data.map((crop: any) => {
          
          // Filter Tier 2: Variety Data Matrix
          crop.variety_data = crop.variety_data.map((variety: any) => {
            
            // Filter Tier 3: Leaf Row Matrix (BSPC & SPP)
            const filteredLeaves = variety.pdpc_data.bspc_spp_data.filter((leaf: any) => {
              return (
                groupClone['Crop Group']?.toLowerCase().includes(lower) ||
                crop.crop_name?.toLowerCase().includes(lower) ||
                variety.variety_name?.toLowerCase().includes(lower) ||
                variety.pdpc_data.pdpc_name?.toLowerCase().includes(lower) ||
                leaf.bspc_name?.toLowerCase().includes(lower) ||
                leaf.spp_name?.toLowerCase().includes(lower)
              );
            });

            variety.pdpc_data.bspc_spp_data = filteredLeaves;
            // Recalibrate current PD/PC leaf-count context span bounds
            variety.pdpc_data.row_span = filteredLeaves.length;
            variety.row_span = filteredLeaves.length;
            return variety;
          }).filter((variety: any) => variety.pdpc_data.bspc_spp_data.length > 0);

          // Recalibrate parent crop layer height using leaf cumulative summary weights
          crop.row_span = crop.variety_data.reduce((acc: number, curr: any) => acc + curr.row_span, 0);
          return crop;
        }).filter((crop: any) => crop.variety_data.length > 0);

        // Recalibrate outermost Master Group layout bounding box height metrics
        groupClone.row_span = groupClone.crop_Data.reduce((acc: number, curr: any) => acc + curr.row_span, 0);
        return groupClone;
      }).filter(group => group.crop_Data.length > 0);

    // Re-index displayed row item labels dynamically so numbers stay linear (e.g., 1, 2, 3...)
    this.completePDPCData.forEach((group, idx) => {
      group['S. No.'] = (idx + 1).toString();
    });
  }
  toggleFilter() {
    this.showFilter = !this.showFilter;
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
    this.filterPaginateSearch.itemListCurrentPage = 1;
  }
  shouldShowError(controlName: string): boolean {
        const control = this.ngForm.get(controlName);
        return (control?.invalid && (control?.dirty || control?.touched || this.formSubmitted)) || false;
    }
    selectYear(y: any) {
    this.ngForm.get('year')?.setValue(y);
    }
     testAPIs() {
        this.productioncenter.getReportYears().subscribe({
            error: (err) => console.error('Years API Error:', err)
        });
    }
     loadInitialData() {
        this.isLoading = true;
        
        this.productioncenter.getPdpcBspcSppMappingReportYears().subscribe({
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
     selectSeason(y: any) 
    {
        this.ngForm.get('season')?.setValue(y);

        console.log("--this.ngForm.get('season')---",this.ngForm.get('season').value)
    }

    loadSeasons(year: string) {
    this.isLoading = true;
    // store old season
    const oldSeason =
    this.ngForm.get('season')?.value;
    this.productioncenter
        .getPdpcBspcSppMappingReportSeasons(year)
        .subscribe({

        next: (res: any) => {

            this.isLoading = false;

            if (
                res &&
                res.EncryptedResponse
            ) {

                if (
                    res.EncryptedResponse
                    .status_code === 200
                ) {

                    this.rawSeasons =
                    res.EncryptedResponse.data;

                    this.seasons =
                    this.mapSeasons(
                        this.rawSeasons
                    );

                    console.log(
                        "SEASONS",
                        this.seasons
                    );

                    // restore season
                    if (
                        oldSeason &&
                        this.seasons.includes(
                            oldSeason
                        )
                    ) {

                        this.ngForm
                        .patchValue({
                            season:
                            oldSeason
                        });

                    }
                    else {

                        // clear only if invalid
                        this.ngForm
                        .patchValue({
                            season:''
                        });

                    }

                }
                else {

                    this.seasons=[];

                    this.ngForm
                    .patchValue({
                        season:''
                    });

                }

            }

        },

        error:(err)=>{

            this.isLoading=false;

            this.seasons=[];

            this.ngForm
            .patchValue({
                season:''
            });

        }

    });

    }
    private mapSeasons(seasons: string[]): string[] {
        return seasons.map(season => this.seasonMapping[season] || season);
    }
      selectcropType(y: any) 
    {
        this.ngForm.get('cropType')?.setValue(y);
    }
    loadCrops(year: string, season: string) {
        this.isLoading = true;
        
        this.productioncenter.getPdpcBspcSppMappingReportCrops(year, season).subscribe({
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

    
  cropGroup(item: any) {
    this.selectCrop = item.group_name;
    this.ngForm.controls["crop_text"].setValue("");
    this.ngForm.controls['crop_group'].setValue(item.group_code);
    this.selectCrop_group_code = item.group_code;
    this.crop_name_data = item.group_name;
    this.selectCrop_group = "";
    this.ngForm.controls['crop_name'].setValue('');
    this.crop_text_check = 'crop_group';
    this.getCroupNameList(item.group_code);
    // call API
    this.getPageData();

}

  cropdatatext() {

    this.crop_text_check = '';

  }
  cropnametext() {

    this.crop_name_check = '';

  }
    cgClick() {
    document.getElementById('crop_group').click();
  }
  cnclick() {
    document.getElementById('crop_name').click();
  }

    getCroupCroupList1() {
    const route = "crop-group";
    const result = this.service.getPlansInfo(route).then((data: any) => {
      this.response_crop_group = data['EncryptedResponse'].data;
      this.response_crop_group_second = this.response_crop_group
      console.log(data['EncryptedResponse'].data, 'ddddddddd', this.response_crop_group)
    })
  }

getCroupCroupList() {
    this.isLoading = true;
    const cropCode = this.ngForm.get('cropType')?.value;
  
    // Using the new Observable Service Method pattern with a postRequest payload
    this.productioncenter.getPdpcBspcSppMappingReportCropGroup(cropCode).subscribe({
        next: (res: any) => {
            this.isLoading = false;
            
            if (res && res.EncryptedResponse) {
                if (res.EncryptedResponse.status_code === 200) {
                    // Assign payload arrays to your reactive dropdown variables
                    this.response_crop_group = res.EncryptedResponse.data || [];
                    this.response_crop_group_second = this.response_crop_group;
                } else if (res.EncryptedResponse.status_code === 201) {
                    this.response_crop_group = [];
                    this.response_crop_group_second = [];
                } else {
                    this.response_crop_group = [];
                    this.response_crop_group_second = [];
                }
            } else {
                this.response_crop_group = [];
                this.response_crop_group_second = [];
            }
                    },
        error: (error) => {
            // Clean failure fallback state handler logic
            this.isLoading = false;
            this.response_crop_group = [];
            this.response_crop_group_second = [];
            console.error("Error fetching crop group data:", error);
        }
    });
}

  //   getCroupNameList(newValue: any) {

  //   const route = "distinctCropNamegrid";
  //   const search = {
  //     'search': {
  //       'group_code': newValue
  //     }
  //   }
  //   this.service
  //     .postRequestCreator(route, null, search)
  //     .subscribe((apiResponse: any) => {
  //       console.log(apiResponse);

  //       if (apiResponse && apiResponse.EncryptedResponse && apiResponse.EncryptedResponse.status_code
  //         && apiResponse.EncryptedResponse.status_code == 200) {
  //         this.isCropName = true;
  //         this.crop_name_list = apiResponse.EncryptedResponse.data;
  //         this.crop_name_list_second = this.crop_name_list
  //         this.crop_name_list = this.crop_name_list.sort((a, b) =>
  //           a.crop_name.localeCompare(b.crop_name)
  //         );
  //       }
  //     });
  //   // const result = this.service.getPlansInfo(route).then((data: any) => {
  //   //   this.crop_name_list = data && data['EncryptedResponse'] && data['EncryptedResponse'].data && data['EncryptedResponse'].data ? data['EncryptedResponse'].data : '';
  //   // })
  // }
  getCroupNameList(newValue: any) {

    const route =
    "get-pdpc-bspc-spp-mapping-report-crop-name";

    const search = {
        search: {
            group_code: newValue
        }
    };

    this.productioncenter
        .postRequestCreator(
            route,
            search
        )
        .subscribe({

            next: (res: any) => {

                if (
                    res &&
                    res.EncryptedResponse &&
                    res.EncryptedResponse.status_code === 200
                ) {

                    this.isCropName = true;

                    this.crop_name_list =
                        res.EncryptedResponse.data;

                    this.crop_name_list_second =
                        this.crop_name_list;

                    this.crop_name_list =
                        this.crop_name_list.sort(
                            (a, b) =>
                            a.crop_name.localeCompare(
                                b.crop_name
                            )
                        );

                }
                else {

                    this.isCropName = false;

                    this.crop_name_list = [];

                    this.crop_name_list_second = [];

                }

            },

            error: () => {

                this.isCropName = false;

                this.crop_name_list = [];

                this.crop_name_list_second = [];

            }

        });

}
    crop_name(item: any) {
    this.selectCrop_group = item.crop_name;
    this.selectCrop_code = item.crop_code;
    this.crop_name_check = ''
    this.ngForm.controls["name_text"].setValue("");
    this.ngForm.controls['crop_name'].setValue(item.crop_code)
      // call API
    this.getPageData();
  }

  }
  