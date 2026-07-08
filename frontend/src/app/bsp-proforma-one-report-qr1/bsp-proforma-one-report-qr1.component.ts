import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as CryptoJS from 'crypto-js';
import { ProductioncenterService } from 'src/app/services/productionCenter/productioncenter.service';
import { MasterService } from 'src/app/services/master/master.service';

@Component({
  selector: 'app-bsp-proforma-one-report-qr1',
  templateUrl: './bsp-proforma-one-report-qr1.component.html',
  styleUrls: ['./bsp-proforma-one-report-qr1.component.css']
})
export class BspProformaOneReportQr1Component implements OnInit {
  decryptedPayload: any = null;
  reportData: any[] = [];
  today: Date = new Date();
  isLoading = true;
  errorMessage = '';

  // Sub-header fields
  year = '';
  season = '';
  crop = '';
  variety = '';
  referenceNumber = '';
  todayDate: Date = new Date();

  secretKey = 'a-343%^5ds67fg%__%add'; // same key as PDF encryption
  profileData: any;
  userName: any;
  pdpcAdrress: any;
  pdpcImageUrl: any;
  pdpcDesignation: any;
  stateName: any;
  districtName: any;
  userId: any;
  designationName: any;
  personName: any;
  formattedSeason: string;
  formattedYear: string;
  cropName: any;

  constructor(
    private route: ActivatedRoute,
    private _productionService: ProductioncenterService,
    private _masterService: MasterService
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(async params => {
      if (params['data']) {
        try {

          const encryptedData = decodeURIComponent(params['data']);
          const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
          const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
          this.decryptedPayload = JSON.parse(decryptedText);

          console.log('Decrypted Payload:', this.decryptedPayload);


          this.year = this.decryptedPayload.year;
          if (this.year) {
            const yearNum = Number(this.year); // Convert string → number

            if (!isNaN(yearNum) && this.year.toString().length === 4) {
              const nextYear = (yearNum + 1).toString().slice(-2);
              this.formattedYear = `${yearNum}-${nextYear}`;
            }
          }
          console.log("this.decryptedPayload.year3", this.formattedYear);

          this.season = this.decryptedPayload.season;
          this.formattedSeason = this.formatSeason(this.season);
          this.crop = this.decryptedPayload.crop;
          this.variety = this.decryptedPayload.variety;
          this.referenceNumber = this.decryptedPayload.referenceNumber;
          this.todayDate = new Date(this.decryptedPayload.date);
          this.userId = this.decryptedPayload.user_id
          this.getAgencyData(this.userId);

          await this.fetchReportData(this.decryptedPayload);

        } catch (err) {
          console.error('Decryption failed:', err);
          this.isLoading = false;
          this.errorMessage = 'Invalid QR data.';
        }
      } else {
        this.isLoading = false;
        this.errorMessage = 'No QR data found.';
      }
    });
  }
  formatYearRange(year: number): string {
    if (!year || year.toString().length !== 4) return "";

    const nextYear = year + 1;
    return `${year}-${nextYear.toString().slice(-2)}`;
  }


  formatSeason(season: string): string {
    if (!season) return '';
    return season === 'K' ? 'Kharif' : season === 'R' ? 'Rabi' : season;
  }

  getAgencyData(id) {

    this._masterService.postRequestCreator('getAgencyUserDataByIdReport1/' + id).subscribe(data => {

      console.log("data===", data);

      let apiResponse = data && data.EncryptedResponse && data.EncryptedResponse.data ? data.EncryptedResponse.data : ''

      this.profileData = apiResponse ? apiResponse : '';

      if (apiResponse && apiResponse.agency_name) {
        this.userName = apiResponse.agency_name.charAt(0).toUpperCase() + apiResponse.agency_name.slice(1);
      }
      if (apiResponse && apiResponse.address) {
        this.pdpcAdrress = apiResponse.address.charAt(0).toUpperCase() + apiResponse.address.slice(1);
      }
      if (apiResponse && apiResponse.image_url2) {
        this.pdpcImageUrl = apiResponse.image_url2.charAt(0).toUpperCase() + apiResponse.image_url2.slice(1);
      }
      if (apiResponse && apiResponse['m_designation'] && apiResponse['m_designation.name']) {
        this.pdpcDesignation = apiResponse['m_designation.name'].charAt(0).toUpperCase() + apiResponse['m_designation.name'].slice(1);
      }
      if (apiResponse && apiResponse.state_name) {
        this.stateName = apiResponse.state_name.charAt(0).toUpperCase() + apiResponse.state_name.slice(1);
      }
      if (apiResponse && apiResponse.district_name) {
        this.districtName = apiResponse.district_name.charAt(0).toUpperCase() + apiResponse.district_name.slice(1);
      }
      if (apiResponse && apiResponse.contact_person_name) {
        this.personName = apiResponse.contact_person_name.charAt(0).toUpperCase() + apiResponse.contact_person_name.slice(1);
      }
      if (apiResponse && apiResponse["m_designation.name"]) {
        this.designationName =
          apiResponse["m_designation.name"].charAt(0).toUpperCase() +
          apiResponse["m_designation.name"].slice(1);
      }

    })
  }

  async fetchReportData(payload: any) {
    try {
      const route = 'public-get-stl-report-status-data';

      const param = {
        search: {
          year: payload.year,
          season: payload.season,
          crop_code: payload.crop,
          variety_code: payload.variety,
          referenceNumber: payload.referenceNumber,
          user_id: payload.user_id
        }
      };

      this._productionService.postRequestCreator(route, param, null).subscribe({
        next: (res) => {

          console.log("123", res);

          if (res.EncryptedResponse?.status_code === 200) {

            this.reportData = res.EncryptedResponse.data || [];
            const firstRow = this.reportData[0];

            if (firstRow) {
              this.cropName = firstRow.m_crop?.crop_name || '';
              console.log("1212", firstRow.m_crop.crop_name);
              console.log("121", firstRow);
            }

            if (this.reportData.length === 0) {
              this.errorMessage = 'No data available for this reference.';
            }

          } else {
            this.reportData = [];
            this.errorMessage = 'No data available for this reference.';
          }

          this.isLoading = false;
        },
        error: (err) => {
          console.error('API error:', err);
          this.isLoading = false;
          this.errorMessage = 'Error fetching report data.';
        }
      });

    } catch (error) {
      console.error(error);
      this.isLoading = false;
      this.errorMessage = 'Unexpected error occurred.';
    }
  }
}
