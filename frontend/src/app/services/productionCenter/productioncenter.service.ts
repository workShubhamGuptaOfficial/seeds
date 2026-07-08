import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class ProductioncenterService {
  endpoint: string = environment.ms_nb_06_production_center.apiUrl;
  baseUrl: string = environment.ms_nb_06_production_center.baseUrl;
  apiBaseUrl: string = environment.ms_nb_06_production_center.apiBaseUrl;
  data: any;
  liftingData:any;
  generateSampleData:any;
  constructor(private http: HttpClient) { }
  private cropnameData = new BehaviorSubject('')
  private vareitynameData = new BehaviorSubject('')
  private expected_harvest_to_dat = new BehaviorSubject('');
  private expectedInspection = new BehaviorSubject('');
  

  getRequestCreatorNew(route: string): Observable<{}> {

    const currentUser = JSON.parse(localStorage.getItem('BHTCurrentUser'));
    const token = currentUser? currentUser.token:'';
    const header = new HttpHeaders();
    const otherHeader = header.append('Authorization', 'Bearer ' + token);

    return this.http.get<{}>(this.endpoint + route, { headers: otherHeader });
  }


  postRequestCreator<T>(route: string, DataRow: any = {},token: any = ''): Observable<any> {
    const currentUser = JSON.parse(localStorage.getItem('BHTCurrentUser'));
    token = currentUser? currentUser.token:'';
    const header = new HttpHeaders();
    const otherHeader = header.append('Authorization', 'Bearer ' + token);
    return this.http.post<T>(this.endpoint + route, DataRow, { headers: otherHeader });
    // return this.http.post<T>(this.endpoint + route, DataRow);
  }
  getData(){
    return this.cropnameData.asObservable();
  }
  putData(data:any){
    this.cropnameData.next(data)

  }
  getVarietData(){
    return this.vareitynameData.asObservable();
  }
  putVarietyData(data:any){
    this.cropnameData.next(data)
  }
  expected_harvest_to(data:any){    
    this.expected_harvest_to_dat.next(data)

  }
  getexpected_harvest_to(){
    return this.expected_harvest_to_dat.asObservable();
  }
  expected_investion_to(data:any){    
    this.expectedInspection.next(data)

  }
  getexpected_investion_to(){
    return this.expectedInspection.asObservable();
  }

  // /////////////////////////////////////////////////////////////////////////////////////////////
  getUsersIndentDetails(filters: any): Observable<any> {
  const route = "get-users-indent-details";
  const param = {
    "search": filters 
  }

  return this.postRequestCreator(route, param);
}

  getFilteredUsers(filters?: any): Observable<any> {
 const payload = {
    search: {
      year: filters.year,
      season: filters.season,
      cropType: filters.cropType,
      search_filter: filters.search_filter || '',
      year_from: filters.year_from || '',
      year_to: filters.year_to || ''
    }
  };
  
  const route = "get-BSPC-wise-report-complete-data";
  return this.postRequestCreator(route, payload);
}

getCropWiseIndenterData(filters: any): Observable<any> {
  const payload = {
    year: filters.year,
    season: filters.season,
    cropType: filters.cropType,
    user_id: filters.user_id 
  };

const route = "get-BSPC-wise-report-crop-code-data";
 return this.postRequestCreator(route, payload);
}

getCropCodesWithVarieties(filters?: any): Observable<any> {
  const payload = {
    search: {
      ...filters,
      search_filter: '',
      year_from: '',
      year_to: ''
    }
  };
  
  const route = "get-BSPC-wise-report-crop-code-data";
  return this.postRequestCreator(route, payload);
}
getCropCodesWithVarieties2(filters?: any): Observable<any> {
  const payload = {
    search: {
      ...filters,
      search_filter: '',
      year_from: '',
      year_to: ''
    }
  };
  
  const route = "get-BSPC-wise-report-varieties-data";
  return this.postRequestCreator(route, payload);
}
getIndentBreederDataSQL(filters: any): Observable<any> {
  const route = "get-indent-breeder-data-sql";
  const param = {
    "search": filters 
  }

  return this.postRequestCreator(route, param);
}

getIndentBreederData(filters: any): Observable<any> {
  const route = "get-indenter-wise-report-complete-data";
  const param = {
    "search": filters
  }  
  return this.postRequestCreator(route, param);
}

getStateWiseBreederData(filters: any): Observable<any> {
  const route = "get-spa-wise-crop-data";
  const param = {
    "search": {
      year: filters.year,
      season: filters.season,
      cropType: filters.cropType,
      state_id: filters.user_id 
    }
  }
  return this.postRequestCreator(route, param);
}


getCropWiseBreederData(filters: any): Observable<any> {
  const route = "get-state-wise-crop-data";
  const param = {
    "search": {
      ...filters,
      user_id: filters.user_id || null,
      user_name: filters.user_name || null
    }
  }
  return this.postRequestCreator(route, param);
}

getVarietyWiseBreederData(filters: any): Observable<any> {
  const route = "get-indenter-wise-variety-data";
  const param = {
    "search": filters
  }
  return this.postRequestCreator(route, param);
}

getCropGroupStatistics1(filters?: any): Observable<any> {
  const payload = {
    search: {
      ...filters,
      search_filter: '',
      year_from: '',
      year_to: ''
    }
  };
  
  const route = "get-crop-wise-report-complete-data";
  return this.postRequestCreator(route, payload);
}

getCropGroupStatistics(filters?: any): Observable<any> {
  const payload = {
    search: {
      ...filters,
      search_filter: '',
      year_from: '',
      year_to: ''
    }
  };
  

  
 
  const route = "get-data-group-code-wise-report-one1";
  return this.postRequestCreator(route, payload);
}


getCropGroupStatisticsWithTarget(filters?: any): Observable<any> {
  const payload = {
    search: {
      search_filter: filters?.search_filter || '',
      year_from: filters?.year_from || '',
      year_to: filters?.year_to || '',
      season: filters?.season || '',
      crop_type: filters?.cropType || 'NORMAL' 
    }
  };
  

  return this.postRequestCreator('get-data-group-code-wise-report-one-with-target', null, payload);
}


  getAllocationLiftingData(searchData: any): Observable<any> {
    
  const route = "get-allocation-lifting-data";
  const param = {
    "search": searchData
  }

  return this.postRequestCreator(route, param);
  
}
  getAllocationLiftingData1() {
    return this.allocationLiftingDataSource.value;
  }

  private selectedFiltersSource = new BehaviorSubject<any>(null);
selectedFilters$ = this.selectedFiltersSource.asObservable();

setSelectedFilters(filters: any) {

  this.selectedFiltersSource.next(filters);
}
  private totalIndentQuantitySource = new BehaviorSubject<number | null>(null);


getSelectedFilters(): any {
  return this.selectedFiltersSource.value;
}

  private allocationLiftingDataSource = new BehaviorSubject<any>(null);
  allocationLiftingData$ = this.allocationLiftingDataSource.asObservable();
  
  private finalAvailableQuantitySource = new BehaviorSubject<number | null>(null);
  finalAvailableQuantity$ = this.finalAvailableQuantitySource.asObservable();

  private totalTargetQuantitySource = new BehaviorSubject<number | null>(null);
  private totalProducedQuantitySource = new BehaviorSubject<number | null>(null);
  private totalLiftingQuantitySource = new BehaviorSubject<number | null>(null);

  private totalAllocatedQuantitySource = new BehaviorSubject<number | null>(null);
  private totalLiftingAllocationSource = new BehaviorSubject<number | null>(null);

  totalAllocatedQuantity$ = this.totalAllocatedQuantitySource.asObservable();
  totalLiftingAllocation$ = this.totalLiftingAllocationSource.asObservable();

  totalTargetQuantity$ = this.totalTargetQuantitySource.asObservable();

  totalProducedQuantity$ = this.totalProducedQuantitySource.asObservable();
  totalLiftingQuantity$ = this.totalLiftingQuantitySource.asObservable();

    totalIndentQuantity$ = this.totalIndentQuantitySource.asObservable();

     setTotalIndentQuantity(value: number) {
    this.totalIndentQuantitySource.next(value);
  }

    setTotalTargetQuantity(value: number) {
    this.totalTargetQuantitySource.next(value);
    
  }

  setTotalProducedQuantity(value: number) {
    this.totalProducedQuantitySource.next(value);
  }

  setTotalLiftingQuantity(value: number) {
    this.totalLiftingQuantitySource.next(value);
  }
    
    getReportYears(): Observable<any> {
    const route = "get-report-years";
    const param = {
        "search": {}
    }

    return this.postRequestCreator(route, param);
  }

    getPdpcBspcSppMappingReportYears(): Observable<any> {
    const route = "get-pdpc-bspc-spp-mapping-report-years";
    const param = {
        "search": {}
    }

    return this.postRequestCreator(route, param);
  }

     getPdpcBspcSppMappingReportCropGroup(crop_tyoe: any): Observable<any> {
    const route = "get-pdpc-bspc-spp-mapping-report-crop-groups";

     const param = {
        "search": {},
        crop_code: crop_tyoe
    };

   

    return this.postRequestCreator(route, param);
  }
    getPdpcBspcSppMappingReportCropName(): Observable<any> {
    const route = "get-pdpc-bspc-spp-mapping-report-crop-name";
    const param = {
        "search": {}
    }

    return this.postRequestCreator(route, param);
  }

   getProductionDetailReport(searchData: any): Observable<any> {
    const route = "report-total-count";
    const param = {
        "search": searchData
    }

    return this.postRequestCreator(route, param);
  }

  getReportSeasons(year: string): Observable<any> {
    const route = "get-report-seasons";
    const param = {
        "search": {
            year: year
        }
    }

    return this.postRequestCreator(route, param);
  }
   getPdpcBspcSppMappingReportSeasons(year: string): Observable<any> {
    const route = "get-pdpc-bspc-spp-mapping-report-seasons";
    const param = {
        "search": {
            year: year
        }
    }

    return this.postRequestCreator(route, param);
  }

  getReportCrops(year: string, season: string): Observable<any> {
    const route = "get-report-crops";
    const param = {
        "search": {
            year: year,
            season: season
        }
    }
 
    return this.postRequestCreator(route, param);
  }

     getPdpcBspcSppMappingReportCrops(year: string, season: string): Observable<any> {
    const route = "get-pdpc-bspc-spp-mapping-report-crops";
    const param = {
        "search": {
            year: year,
            season: season
        }
    }

    return this.postRequestCreator(route, param);
  }


  setAllocationLiftingData(data: any) {
  this.allocationLiftingDataSource.next(data);
  if (data) {
    this.totalAllocatedQuantitySource.next(data.total_allocated_quantity || 0);
    this.totalLiftingAllocationSource.next(data.total_lifting_quantity || 0);
    this.finalAvailableQuantitySource.next(data.final_available_quantity || 0);
  } else {
    this.totalAllocatedQuantitySource.next(null);
    this.totalLiftingAllocationSource.next(null);
    this.finalAvailableQuantitySource.next(null);
  }
}

setAllProductionData(data: any) {
  if (data) {
    const target = data.total_target_quantity || 0;
    const lifting = data.total_lifting_quantity || 0;
    const surplusDeficit = target - lifting;    
    this.setTotalIndentQuantity(data.total_indent_quantity || 0);
    this.setTotalTargetQuantity(target);
    this.setTotalProducedQuantity(data.total_produced_quantity || 0);
    this.setTotalLiftingQuantity(lifting);
    this.finalAvailableQuantitySource.next(surplusDeficit); // ← Direct calculation
    
  } else {
    // Reset all values
    this.setTotalIndentQuantity(null);
    this.setTotalTargetQuantity(null);
    this.setTotalProducedQuantity(null);
    this.setTotalLiftingQuantity(null);
    this.finalAvailableQuantitySource.next(null);
  }
}

}
